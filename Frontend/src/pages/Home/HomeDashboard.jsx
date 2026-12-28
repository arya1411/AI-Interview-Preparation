import moment from 'moment'
import { useEffect, useState } from 'react'
import {
    FiArrowRight,
    FiPlus,
    FiTrash2
} from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import AppShell from '../../components/layout/AppShell'
import SessionSetup from './SessionSetup'
import { API_PATH } from '../../utils/apiPath'
import axiosInstance from '../../utils/axiosInstance'
import { getErrorMessage, normalizeQuestions, parseQuestionsResponse } from '../../utils/helper'
import { roles } from '../../utils/roles'
import { notifyError, notifySuccess } from '../../utils/toast'
import PracticeActivity from './PracticeActivity'
import PreparationWelcome from './PreparationWelcome'
import { useUser } from '../../context/useUser'

const HomeDashboard = () => {
  const navigate = useNavigate()
  const { user } = useUser()
  const accountId = user._id ?? user.id ?? user.email
  const [form, setForm] = useState({
    role: 'Frontend Developer',
    experience: 'Fresher',
    topicToFocus: roles[0]?.topics.join(', ') || '',
    description: '',
  })

  const NUMBER_OF_QUESTIONS = 10

  const [busy, setBusy] = useState(false)
  const [creationError, setCreationError] = useState('')

  function openSetup() {
    setCreationError('')
    setShowCreateModal(true)
  }
  const [sessions, setSessions] = useState([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [activityRevision, setActivityRevision] = useState(0)

  const fetchSessions = async () => {
    try {
      const { data } = await axiosInstance.get(`${API_PATH.SESSION.GET_ALL}?type=preparation`)
      setSessions(data.sessions || [])
    } catch (error) {
      notifyError(getErrorMessage(error, 'Unable to fetch sessions'))
    }
  }

  useEffect(() => {
    fetchSessions()
  }, [])

  const onCreateSession = async (e) => {
    e.preventDefault()
    setCreationError('')
    setBusy(true)

    try {
      await axiosInstance.get(API_PATH.SESSION.CHECK_CAPACITY)
      const questionPayload = {
        role: form.role,
        experience: form.experience,
        topicToFocus: form.topicToFocus,
        numberOfQuestions: NUMBER_OF_QUESTIONS,
      }

      const { data } = await axiosInstance.post(API_PATH.AI.GENERATE_QUESTIONS, questionPayload)
      const generated = normalizeQuestions(parseQuestionsResponse(data))

      const { data: sessionData } = await axiosInstance.post(API_PATH.SESSION.CREATE, {
        role: form.role,
        experience: form.experience,
        topicToFocus: form.topicToFocus,
        description: form.description,
        type: 'preparation',
        questions: generated,
      })

      const createdId = sessionData?.session?._id ?? sessionData?.session?.id
      notifySuccess('New session created')
      setShowCreateModal(false)
      fetchSessions()

      if (createdId) {
        navigate(`/session/${createdId}`)
      } else {
        setActivityRevision((revision) => revision + 1)
      }
    } catch (error) {
      setCreationError(getErrorMessage(error, 'Failed to create session'))
    } finally {
      setBusy(false)
    }
  }

  const onDeleteSession = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.SESSION.DELETE(id))
      notifySuccess('Session deleted')
      setSessions((prev) => prev.filter((session) => (session?._id ?? session?.id) !== id))
      setActivityRevision((revision) => revision + 1)
    } catch (error) {
      notifyError(getErrorMessage(error, 'Could not delete session'))
    }
  }

  const totalQuestions = sessions.reduce((sum, s) => sum + (s.questions?.length || 0), 0)

  return (
    <AppShell title="Workspace" compactHeader>
      <PreparationWelcome key={accountId} accountId={accountId} onInterview={openSetup} />
      {/* ── Stats Summary ── */}
      <div className="mb-6 grid grid-cols-3 gap-px border border-neutral-200 bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800 sm:mb-12">
        {[
          { label: 'ACTIVE_SESSIONS', mobileLabel: 'Sessions', value: sessions.length },
          { label: 'TOTAL_QUERIES', mobileLabel: 'Questions', value: totalQuestions },
          { label: 'LAST_SYNCHRONIZED', mobileLabel: 'Last sync', value: sessions.length ? moment(sessions[0]?.updatedAt).format('HH:mm') : '—' },
        ].map((stat) => (
          <div key={stat.label} className="min-w-0 bg-white px-2 py-3 text-center dark:bg-neutral-950 sm:p-8 sm:text-left">
            <p className="text-[10px] font-bold uppercase tracking-wide text-neutral-500 dark:text-neutral-400 sm:tracking-[0.2em]">
              <span className="sm:hidden">{stat.mobileLabel}</span>
              <span className="hidden sm:inline">{stat.label}</span>
            </p>
            <p className="mt-1 text-xl font-bold tracking-tighter text-black dark:text-white sm:mt-2 sm:text-3xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <PracticeActivity revision={activityRevision} />

      {/* ── Header Actions ── */}
      <div className="mb-4 flex flex-col items-start justify-between gap-4 sm:mb-10 sm:flex-row sm:items-center sm:gap-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-black dark:text-white">Session Registry</h2>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400">
            Current active interview preparation protocols.
          </p>
        </div>
        <button
          onClick={openSetup}
          className="flex min-h-11 w-full items-center justify-center gap-3 bg-black px-4 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 sm:min-h-0 sm:w-auto sm:px-6 sm:text-[10px]"
        >
          <FiPlus size={14} />
          New practice session
        </button>
      </div>

      {/* ── Registry Grid ── */}
      <div className="grid grid-cols-1 gap-3 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        {sessions.map((session) => {
          const totalQA = session?.questions?.length || 0
          const topics = session.topicsToFocus || session.topicToFocus || '—'
          const experience = session.experince || session.experience || '—'
          const sessionId = session?._id ?? session?.id

          return (
            <article
              key={sessionId}
              className="group min-w-0 border border-neutral-200 bg-white p-4 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-900 sm:border-neutral-100 sm:p-8 sm:dark:border-neutral-900"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">
                    ROLE_SPECIFICATION
                  </p>
                  <h3 className="mt-1 wrap-anywhere text-lg font-bold tracking-tight text-black dark:text-white sm:mt-2 sm:truncate">
                    {session.role}
                  </h3>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    aria-label={`Delete ${session.role} session`}
                    onClick={() => onDeleteSession(sessionId)}
                    className="grid size-11 place-items-center border border-neutral-200 text-neutral-400 transition hover:border-black hover:text-black dark:border-neutral-800 dark:hover:border-white dark:hover:text-white sm:size-8"
                  >
                    <FiTrash2 size={12} />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2 sm:mt-8 sm:space-y-3">
                <div className="flex items-start justify-between gap-3 text-[11px] font-bold uppercase tracking-wide sm:items-center sm:text-[10px] sm:tracking-widest">
                  <span className="text-neutral-400">FOCUS</span>
                  <span className="min-w-0 wrap-anywhere text-right text-black dark:text-white sm:truncate">{topics}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-wide sm:text-[10px] sm:tracking-widest">
                  <span className="text-neutral-400">EXPERIENCE</span>
                  <span className="min-w-0 wrap-anywhere text-right text-black dark:text-white">{experience}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-wide sm:text-[10px] sm:tracking-widest">
                  <span className="text-neutral-400">QUERIES</span>
                  <span className="text-black dark:text-white">{totalQA} UNITS</span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/session/${sessionId}`)}
                className="mt-5 flex min-h-11 w-full items-center justify-between border border-black px-4 py-3 text-xs font-bold uppercase tracking-widest text-black transition hover:bg-black hover:text-white dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-black sm:mt-10 sm:min-h-0 sm:px-6 sm:text-[10px]"
              >
                Launch Session
                <FiArrowRight size={14} />
              </button>
            </article>
          )
        })}

        {sessions.length === 0 && (
          <div className="col-span-full border border-dashed border-neutral-200 bg-white px-4 py-12 text-center dark:border-neutral-800 dark:bg-neutral-950 sm:py-20">
            <p className="text-[10px] font-bold tracking-[0.2em] text-neutral-400 uppercase">
              No active protocols detected.
            </p>
          </div>
        )}
      </div>

      {/* ── Create Modal ── */}
      {showCreateModal && (
        <SessionSetup form={form} setForm={setForm} questionCount={NUMBER_OF_QUESTIONS}
          busy={busy} error={creationError} onSubmit={onCreateSession} onClose={() => setShowCreateModal(false)} />
      )}
    </AppShell>
  )
}

export default HomeDashboard
