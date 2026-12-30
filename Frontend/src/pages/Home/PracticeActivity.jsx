import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js'
import { useEffect, useState } from 'react'
import { Bar } from 'react-chartjs-2'
import { API_PATH } from '../../utils/apiPath'
import axiosInstance from '../../utils/axiosInstance'

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip)

const PERIODS = [7, 30]
const SERIES = [
  { key: 'sessionsCreated', label: 'Sessions created', color: '#60a5fa' },
  { key: 'testsCompleted', label: 'Tests completed', color: '#34d399' },
]
const dateLabel = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  interaction: { mode: 'index', intersect: false },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#a3a3a3', autoSkip: true, maxTicksLimit: 7, maxRotation: 0 },
    },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(115, 115, 115, 0.25)' },
      ticks: { color: '#a3a3a3', precision: 0, maxTicksLimit: 5 },
    },
  },
}

export default function PracticeActivity({ revision }) {
  const [period, setPeriod] = useState(7)
  const [retry, setRetry] = useState(0)
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    const loadActivity = async () => {
      try {
        const { data } = await axiosInstance.get(API_PATH.ANALYTICS.GET_ACTIVITY, { signal: controller.signal })
        setResult({ revision, retry, activity: data.activity })
      } catch {
        if (!controller.signal.aborted) setResult({ revision, retry, activity: null })
      }
    }

    loadActivity()
    return () => controller.abort()
  }, [revision, retry])

  const loading = result?.revision !== revision || result?.retry !== retry
  const days = result?.activity?.slice(-period) ?? []
  const totals = SERIES.map(({ key }) => days.reduce((sum, day) => sum + day[key], 0))
  const hasActivity = totals.some((count) => count > 0)
  const labels = days.map(({ date }) => dateLabel.format(new Date(date)))
  const chartData = {
    labels,
    datasets: SERIES.map(({ key, label, color }) => ({
      label,
      data: days.map((day) => day[key]),
      backgroundColor: color,
      borderRadius: 3,
      maxBarThickness: 24,
    })),
  }

  return (
    <section aria-labelledby="practice-activity-title" className="mb-8 border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950 sm:mb-10 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="practice-activity-title" tabIndex={-1} className="scroll-mt-24 text-sm font-bold uppercase tracking-widest text-black dark:text-white">
            Practice Activity
          </h2>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">Daily activity in UTC</p>
        </div>
        <div role="group" aria-label="Activity date range" className="flex border border-neutral-200 dark:border-neutral-800">
          {PERIODS.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={period === days}
              onClick={() => setPeriod(days)}
              className="min-h-11 px-3 text-xs font-semibold text-neutral-600 hover:text-black aria-pressed:bg-neutral-900 aria-pressed:text-white dark:text-neutral-400 dark:hover:text-white dark:aria-pressed:bg-neutral-200 dark:aria-pressed:text-black"
            >
              {days} days
            </button>
          ))}
        </div>
      </div>

      {loading && <p role="status" className="mt-6 py-8 text-sm text-neutral-600 dark:text-neutral-400">Loading practice activity…</p>}

      {!loading && !result.activity && (
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
          <p role="status">Practice activity could not be loaded.</p>
          <button type="button" className="min-h-11 px-2 font-semibold underline" onClick={() => setRetry((count) => count + 1)}>
            Try again
          </button>
        </div>
      )}

      {!loading && result.activity && (
        <>
          <ul aria-label="Activity totals" className="mb-4 mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {SERIES.map(({ key, label, color }, index) => (
              <li key={key} className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ backgroundColor: color }} />
                {label}
                <strong className="tabular-nums text-neutral-900 dark:text-white">{totals[index]}</strong>
              </li>
            ))}
          </ul>

          {hasActivity ? (
            <>
              <div className="relative h-44 sm:h-52">
                <Bar data={chartData} options={chartOptions} role="img" aria-label={`Sessions created and tests completed by day over the last ${period} days`} />
              </div>
              <details className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
                <summary className="w-fit cursor-pointer py-2 font-semibold">View daily counts</summary>
                <table className="mt-2 w-full text-left tabular-nums">
                  <thead className="text-neutral-900 dark:text-white">
                    <tr>
                      <th scope="col" className="py-2 pr-2">Date (UTC)</th>
                      {SERIES.map(({ key, label }) => <th key={key} scope="col" className="py-2 text-right">{label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {days.map((day, index) => (
                      <tr key={day.date} className="border-t border-neutral-200 dark:border-neutral-800">
                        <th scope="row" className="py-2 pr-2 font-normal">{labels[index]}</th>
                        {SERIES.map(({ key }) => <td key={key} className="py-2 text-right">{day[key]}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          ) : (
            <p className="border border-dashed border-neutral-200 px-4 py-8 text-center text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
              No sessions created or tests completed in the last {period} days.
            </p>
          )}
        </>
      )}
    </section>
  )
}
