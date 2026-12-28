import { useEffect, useRef, useState } from 'react'
import { FiArrowRight, FiBookOpen, FiBriefcase, FiClock } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'

const goals = [
  { title: 'A job interview', detail: 'Practice questions for your role and experience.', icon: FiBriefcase },
  { title: 'A mock test', detail: 'Test your answers in an interview simulation.', icon: FiClock, path: '/test' },
  { title: 'Core CS subjects', detail: 'Review operating systems, databases, networks, and OOP.', icon: FiBookOpen, path: '/core' },
]

export default function PreparationWelcome({ accountId, onInterview }) {
  const navigate = useNavigate()
  const dialog = useRef(null)
  const storageKey = `prep-welcome-seen:${accountId}`
  const [open, setOpen] = useState(() => {
    try {
      return !localStorage.getItem(storageKey)
    } catch {
      return true
    }
  })

  useEffect(() => {
    if (!open) return
    const panel = dialog.current
    panel.showModal()
    return () => panel.close()
  }, [open])

  function dismiss() {
    setOpen(false)
    try {
      localStorage.setItem(storageKey, '1')
    } catch {
      // The dialog still dismisses when browser storage is unavailable.
    }
  }

  if (!open) return null

  return (
    <dialog ref={dialog} aria-labelledby="prep-welcome-heading" onCancel={dismiss}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto border border-neutral-200 bg-white p-5 text-neutral-950 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm dark:border-neutral-700 dark:bg-neutral-950 dark:text-white sm:p-8">
      <h2 id="prep-welcome-heading" className="text-2xl font-bold tracking-tight">What are you preparing for?</h2>
      <div className="mt-5 grid gap-2">
        {goals.map((goal) => (
          <button key={goal.title} type="button" onClick={() => {
            dismiss()
            if (goal.path) navigate(goal.path)
            else onInterview()
          }} className="group flex items-center gap-4 border border-neutral-200 p-4 text-left transition-colors hover:border-current focus-visible:outline-2 dark:border-neutral-700 dark:hover:border-white">
            <goal.icon aria-hidden="true" className="shrink-0" size={20} />
            <span className="flex-1">
              <span className="block font-semibold">{goal.title}</span>
              <span className="mt-1 block text-sm text-neutral-600 dark:text-neutral-400">{goal.detail}</span>
            </span>
            <FiArrowRight aria-hidden="true" className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </button>
        ))}
      </div>
      <button type="button" onClick={dismiss} className="mt-3 min-h-11 text-sm underline underline-offset-4">
        Explore the dashboard
      </button>
    </dialog>
  )
}
