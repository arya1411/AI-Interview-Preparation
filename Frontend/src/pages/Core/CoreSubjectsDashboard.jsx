import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import moment from 'moment'
import {
  FiPlus, FiArrowRight, FiLoader, FiTrash2,
  FiBookOpen, FiZap,
} from 'react-icons/fi'
import AppShell from '../../components/layout/AppShell'
import axiosInstance from '../../utils/axiosInstance'
import { API_PATH } from '../../utils/apiPath'
import { getErrorMessage } from '../../utils/helper'
import { notifyError, notifySuccess } from '../../utils/toast'

// ── constants ─────────────────────────────────────────────────────────────────

const NUMBER_OF_QUESTIONS = 10

// The 4 fixed CS core subjects always shown
const CORE_SUBJECTS = ['OS', 'DBMS', 'CN', 'OOPs']

const SUBJECT_COLORS = {
  OS:   'border-sky-800    bg-sky-900/20    text-sky-400',
  DBMS: 'border-violet-800 bg-violet-900/20 text-violet-400',
  CN:   'border-emerald-800 bg-emerald-900/20 text-emerald-400',
  OOPs: 'border-amber-800  bg-amber-900/20  text-amber-400',
}
const DOMAIN_COLOR = 'border-rose-800 bg-rose-900/20 text-rose-400'

// ── helpers ──────────────────────────────────────────────────────────────────

// Count questions by subject in a session
const subjectBreakdown = (questions = []) => {
  const counts = {}
  questions.forEach((q) => {
    if (q.subject) counts[q.subject] = (counts[q.subject] || 0) + 1
  })
  return counts
}

// ─────────────────────────────────────────────────────────────────────────────

export default function CoreSubjectsDashboard() {
  const navigate = useNavigate()

  const [sessions, setSessions]         = useState([])
  const [loading, setLoading]           = useState(true)
  const [busy, setBusy]                 = useState(false)

  // ── fetch ──────────────────────────────────────────────────────────────────
  const fetchSessions = async () => {
    setLoading(true)
    try {
      const { data } = await axiosInstance.get(`${API_PATH.SESSION.GET_ALL}?type=core`)
      setSessions(data.sessions || [])
    } catch (err) {
      notifyError(getErrorMessage(err, 'Unable to fetch sessions'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSessions() }, [])

  // ── create ─────────────────────────────────────────────────────────────────
  const onCreateSession = async () => {
    setBusy(true)
    try {
      await axiosInstance.get(API_PATH.SESSION.CHECK_CAPACITY)
      // 1. Generate questions via AI
      const { data: aiData } = await axiosInstance.post(API_PATH.AI.GENERATE_CORE_SUBJECTS, {
        numberOfQuestions: NUMBER_OF_QUESTIONS,
      })

      const generated = Array.isArray(aiData) ? aiData : []
      if (!generated.length) throw new Error('No questions returned from AI')

      // 2. Save the same descriptive questions for preparation and test mode.
      const { data: sessionData } = await axiosInstance.post(API_PATH.SESSION.CREATE, {
        type: 'core',
        questionFormat: 'descriptive', // always descriptive — core is theory-based
        questions: generated.map((q) => ({
          question:   q.question,
          answer:     q.answer,
          difficulty: q.difficulty || 'medium',
          subject:    q.subject || null,
        })),
      })

      const createdId = sessionData?.session?._id ?? sessionData?.session?.id
      notifySuccess('Core session created!')
      if (createdId) {
        navigate(`/session/${createdId}`)
      } else {
        fetchSessions()
      }
    } catch (err) {
      notifyError(getErrorMessage(err, 'Failed to create session'))
    } finally {
      setBusy(false)
    }
  }

  // ── delete ─────────────────────────────────────────────────────────────────
  const onDelete = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.SESSION.DELETE(id))
      notifySuccess('Session deleted')
      setSessions((prev) => prev.filter((s) => (s._id ?? s.id) !== id))
    } catch (err) {
      notifyError(getErrorMessage(err, 'Could not delete session'))
    }
  }

  // ── stats ──────────────────────────────────────────────────────────────────
  const totalQuestions = sessions.reduce((s, sess) => s + (sess.questions?.length || 0), 0)

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <AppShell title="Core Subjects" compactHeader>

      {/* ── Stats row ── */}
      <div className="mb-12 grid grid-cols-1 gap-px border border-neutral-800 bg-neutral-800 sm:grid-cols-3">
        {[
          { label: 'CORE_SESSIONS',   value: sessions.length },
          { label: 'TOTAL_QUESTIONS', value: totalQuestions  },
          { label: 'LAST_ACTIVITY',   value: sessions.length ? moment(sessions[0]?.updatedAt).format('MMM D, HH:mm') : '—' },
        ].map((s) => (
          <div key={s.label} className="bg-neutral-950 p-8">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-400">{s.label}</p>
            <p className="mt-2 text-3xl font-extrabold tracking-tighter text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Subject pills legend ── */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <span className="text-[9px] font-bold uppercase tracking-widest text-neutral-500 mr-2">Subjects:</span>
        {CORE_SUBJECTS.map((s) => (
          <span key={s} className={`rounded border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${SUBJECT_COLORS[s]}`}>
            {s}
          </span>
        ))}
      </div>

      {/* ── Header actions ── */}
      <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">Session Registry</h2>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400">
            {NUMBER_OF_QUESTIONS} questions per new session
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateSession}
          disabled={busy}
          className="flex min-h-11 items-center gap-3 bg-white px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-black transition hover:bg-neutral-200 disabled:opacity-50"
        >
          {busy ? <FiLoader className="animate-spin" size={14} /> : <FiPlus size={14} />}
          {busy ? 'Generating questions...' : 'Generate Core Questions'}
        </button>
      </div>

      {/* ── Session list ── */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <FiLoader className="animate-spin text-neutral-600" size={22} />
        </div>
      ) : sessions.length === 0 ? (
        <div className="border border-dashed border-neutral-800 py-20 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">
            No core sessions yet. Create one to begin.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => {
            const sid      = session._id ?? session.id
            const qcount   = session.questions?.length || 0
            const breakdown = subjectBreakdown(session.questions || [])
            const domain   = Object.keys(breakdown).find((k) => !CORE_SUBJECTS.includes(k))

            return (
              <div
                key={sid}
                className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950"
              >
                <div className="flex flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between">

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-extrabold uppercase tracking-tight text-white">
                      {session.topicsToFocus || session.topicToFocus || 'Core Subjects'}
                    </h3>

                    {/* Subject breakdown pills */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {CORE_SUBJECTS.map((subj) => (
                        <span
                          key={subj}
                          className={`rounded border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${SUBJECT_COLORS[subj]}`}
                        >
                          {subj} {breakdown[subj] ? `· ${breakdown[subj]}Q` : ''}
                        </span>
                      ))}
                      {domain && (
                        <span className={`rounded border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${DOMAIN_COLOR}`}>
                          {domain} · {breakdown[domain]}Q
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      <span><span className="text-neutral-600">Total Q: </span><span className="text-neutral-300">{qcount}</span></span>
                      <span><span className="text-neutral-600">Created: </span><span className="text-neutral-300">{moment(session.createdAt).format('MMM D, YYYY')}</span></span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <button
                      onClick={() => onDelete(sid)}
                      className="grid h-9 w-9 place-items-center border border-neutral-800 text-neutral-600 transition hover:border-red-800 hover:text-red-400"
                    >
                      <FiTrash2 size={13} />
                    </button>

                    {/* Preparation — go to session detail */}
                    <button
                      onClick={() => navigate(`/session/${sid}`)}
                      className="flex items-center gap-2 border border-neutral-700 px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-neutral-300 transition hover:border-white hover:text-white"
                    >
                      <FiBookOpen size={12} /> Prepare
                    </button>

                    {/* Test — go to test mode */}
                    <button
                      onClick={() => navigate(`/session/${sid}/test`)}
                      className="flex items-center gap-2 bg-white px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-black transition hover:bg-neutral-200"
                    >
                      <FiZap size={12} /> Test
                      <FiArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </AppShell>
  )
}
