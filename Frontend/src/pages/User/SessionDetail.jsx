import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import {
  FiChevronDown,
  FiChevronUp,
  FiBookmark,
  FiCopy,
  FiCheck,
  FiCode,
  FiEdit3,
  FiRefreshCw,
  FiDownload,
  FiZap,
} from 'react-icons/fi'
import jsPDF from 'jspdf'
import axiosInstance from '../../utils/axiosInstance'
import { API_PATH } from '../../utils/apiPath'
import AppShell from '../../components/layout/AppShell'
import Modal from '../../components/Modal'
import { getErrorMessage, normalizeQuestions, parseQuestionsResponse } from '../../utils/helper'
import { notifyError, notifySuccess } from '../../utils/toast'

const answerParts = (text) => {
  const fence = /```([a-zA-Z0-9_+-]*)[ \t]*\r?\n([\s\S]*?)```/g
  const parts = []
  let cursor = 0
  for (const match of text.matchAll(fence)) {
    parts.push({ text: text.slice(cursor, match.index).trim() })
    parts.push({ language: match[1] || 'text', code: match[2] })
    cursor = match.index + match[0].length
  }
  parts.push({ text: text.slice(cursor).trim() })
  return parts.filter((part) => part.text || part.code)
}

const followUpAngles = [
  ['code', 'Code snippet'],
  ['example', 'Example'],
  ['edge', 'Edge case'],
  ['interview', 'Interview follow-up'],
  ['regenerate', 'Regenerate'],
]

const SessionDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [openQuestions, setOpenQuestions] = useState({})
  const [explanations, setExplanations] = useState({})
  const [loadingExplain, setLoadingExplain] = useState({})
  const explanationRequests = useRef(new Set())
  const [generatingMore, setGeneratingMore] = useState(false)
  const [copiedBlockId, setCopiedBlockId] = useState(null)
  const [noteDialog, setNoteDialog] = useState({ open: false, questionId: null, text: '' })
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const isCoreSession = session?.type === 'core'
  const sessionTitle = isCoreSession ? 'Core Subjects' : session?.role

  const fetchSession = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(API_PATH.SESSION.GET_ONE(id))
      const payload = data.session || {}
      setSession({ ...payload, questions: normalizeQuestions(payload.questions || []) })
    } catch (error) {
      notifyError(getErrorMessage(error, 'Failed to load session'))
    }
  }, [id])

  useEffect(() => {
    fetchSession()
  }, [fetchSession])

  const saveExplanation = async (questionId, text) => {
    setLoadingExplain((prev) => ({ ...prev, [questionId]: 'Saving…' }))
    let saveFailed = false
    try {
      await axiosInstance.post(API_PATH.QUESTION.EXPLANATION(questionId), { explanation: text })
    } catch {
      saveFailed = true
    }
    setExplanations((prev) => ({ ...prev, [questionId]: { text, saveFailed } }))
  }

  const onExplain = async (question, angle) => {
    const questionId = question._id
    if (explanationRequests.current.has(questionId)) return
    explanationRequests.current.add(questionId)
    try {
      const currentExplanation = explanations[questionId]?.text || question.explanation
      if (angle === 'retry-save') {
        await saveExplanation(questionId, currentExplanation)
        return
      }

      setLoadingExplain((prev) => ({ ...prev, [questionId]: 'Generating…' }))
      const { data } = await axiosInstance.post(API_PATH.AI.GENERATE_EXPLANATION, {
        topic: question.question,
        shortAnswer: question.answer,
        currentExplanation: currentExplanation.slice(-12000),
        angle,
      })
      const newText = data.explanation.trim()
      const text = angle === 'regenerate' || !currentExplanation
        ? newText
        : `${currentExplanation}\n\n${newText}`
      setExplanations((prev) => ({ ...prev, [questionId]: { text, saveFailed: false } }))
      await saveExplanation(questionId, text)
    } catch (error) {
      const retryAfter = Number(error.response?.headers?.['retry-after'])
      notifyError(error.response?.status === 429 && retryAfter > 0
        ? `AI request limit reached. Try again in ${Math.ceil(retryAfter)} seconds.`
        : getErrorMessage(error, 'Could not generate explanation'))
    } finally {
      explanationRequests.current.delete(questionId)
      setLoadingExplain((prev) => ({ ...prev, [questionId]: null }))
    }
  }

  const exportToPDF = () => {
    if (!session) return
    
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 20
    const maxWidth = pageWidth - (margin * 2)
    let yPosition = 20

    // Title
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text(sessionTitle.toUpperCase(), margin, yPosition)
    yPosition += 15

    // Session info
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    if (!isCoreSession) {
      doc.text(`Experience: ${session.experince || session.experience} years`, margin, yPosition)
      yPosition += 7
    }
    doc.text(`Topics: ${session.topicsToFocus || session.topicToFocus}`, margin, yPosition)
    yPosition += 7
    doc.text(`Total Questions: ${session.questions?.length || 0}`, margin, yPosition)
    yPosition += 15

    // Questions
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('Questions & Answers', margin, yPosition)
    yPosition += 10

    session.questions?.forEach((q, index) => {
      if (yPosition > 270) {
        doc.addPage()
        yPosition = 20
      }

      // Question number and difficulty
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      const questionNum = `${index + 1}. [${q.difficulty?.toUpperCase() || 'MEDIUM'}]`
      doc.text(questionNum, margin, yPosition)
      yPosition += 7

      // Question text
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      const questionLines = doc.splitTextToSize(q.question, maxWidth)
      doc.text(questionLines, margin, yPosition)
      yPosition += questionLines.length * 6 + 5

      // Answer
      doc.setFontSize(9)
      doc.setFont('helvetica', 'italic')
      doc.text('Answer:', margin, yPosition)
      yPosition += 5
      doc.setFont('helvetica', 'normal')
      const answerText = answerParts(q.answer).map((part) => part.text ?? part.code.trimEnd()).join('\n\n')
      const answerLines = doc.splitTextToSize(answerText || 'No answer provided', maxWidth)
      doc.text(answerLines, margin, yPosition)
      yPosition += answerLines.length * 5 + 15
    })

    // Save
    const fileName = `${sessionTitle.replace(/\s+/g, '_')}_session_${id?.slice(-6)}.pdf`
    doc.save(fileName)
    notifySuccess('PDF exported successfully')
  }

  const onPinQuestion = async (questionId) => {
    try {
      await axiosInstance.post(API_PATH.QUESTION.PIN(questionId))
      fetchSession()
      notifySuccess('Pin updated')
    } catch (error) {
      notifyError(getErrorMessage(error, 'Could not update pin'))
    }
  }

  const onSaveNote = async (questionId, note) => {
    try {
      await axiosInstance.post(API_PATH.QUESTION.NOTE(questionId), { note })
      fetchSession()
      notifySuccess('Note saved')
    } catch (error) {
      notifyError(getErrorMessage(error, 'Could not save note'))
    }
  }

  const onGenerateMore = async () => {
    if (!session) return
    setGeneratingMore(true)
    try {
      const endpoint = isCoreSession ? API_PATH.AI.GENERATE_CORE_SUBJECTS : API_PATH.AI.GENERATE_QUESTIONS
      const { data: aiData } = await axiosInstance.post(endpoint, {
        ...(!isCoreSession && {
          role: session.role,
          experience: session.experince || session.experience || 0,
        }),
        topicToFocus: session.topicsToFocus || session.topicToFocus || '',
        numberOfQuestions: 10,
        previousQuestions: session.questions.slice(-30).map((question) => question.question),
      })
      const questions = parseQuestionsResponse(aiData)
      const generated = isCoreSession ? questions : normalizeQuestions(questions)
      await axiosInstance.post(API_PATH.QUESTION.ADD_TO_SESSION, {
        sessionId: id,
        questions: generated,
      })
      await fetchSession()
      notifySuccess(`${generated.length} more ${generated.length === 1 ? 'question' : 'questions'} added!`)
    } catch (error) {
      notifyError(getErrorMessage(error, 'Could not generate more questions'))
    } finally {
      setGeneratingMore(false)
    }
  }

  const onCopyCode = async (code, blockId) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedBlockId(blockId)
      setTimeout(() => setCopiedBlockId(null), 1400)
    } catch {
      notifyError('Unable to copy code')
    }
  }

  const renderAnswer = (answer, sectionId) => answerParts(answer).map((part, index) => {
    if (part.text) {
      return <p key={index} className="whitespace-pre-line text-sm leading-relaxed text-neutral-200">{part.text}</p>
    }

    const blockId = `${sectionId}-${index}`
    return (
      <div key={index} className="overflow-hidden rounded-lg border border-neutral-800">
        <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-900 px-4 py-2">
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-widest text-neutral-300 uppercase">
            <FiCode size={13} /> {part.language}
          </div>
          <button type="button" onClick={() => onCopyCode(part.code, blockId)} className="text-neutral-400 transition hover:text-white" aria-label="Copy code">
            {copiedBlockId === blockId ? <FiCheck size={14} /> : <FiCopy size={14} />}
          </button>
        </div>
        <SyntaxHighlighter language={part.language} style={oneDark} wrapLongLines customStyle={{ borderRadius: 0, margin: 0, background: '#0f1117', padding: '16px', fontSize: '12px', lineHeight: 1.6, border: 'none' }} codeTagProps={{ style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace' } }}>
          {part.code}
        </SyntaxHighlighter>
      </div>
    )
  })

  const openNoteDialog = (question) => {
    setNoteDialog({ open: true, questionId: question._id, text: question.note || '' })
  }

  const closeNoteDialog = () => {
    setNoteDialog({ open: false, questionId: null, text: '' })
  }

  const saveNoteFromDialog = async () => {
    if (!noteDialog.questionId) return
    await onSaveNote(noteDialog.questionId, noteDialog.text)
    closeNoteDialog()
  }

  const topics = session?.topicsToFocus || session?.topicToFocus || (isCoreSession ? 'OS, DBMS, CN, OOPs' : '—')
  const experience = session?.experince || session?.experience || '—'
  const questionCount = session?.questions?.length || 0

  const filteredQuestions = session?.questions?.filter(q => {
    if (difficultyFilter === 'all') return true
    return q.difficulty === difficultyFilter
  }) || []

  return (
    <AppShell title="Session Logs" subtitle={`ID: ${id?.slice(-8).toUpperCase()}`}>
      <div className="mb-10 rounded-2xl border border-neutral-800 bg-neutral-950/70 p-3">
        <div className="flex flex-col items-start gap-6 rounded-xl border border-neutral-800 bg-neutral-950 px-6 py-7 md:flex-row md:items-stretch md:justify-between">
          <div>
            {!isCoreSession && (
              <p className="text-[10px] font-bold tracking-[0.2em] text-neutral-400 uppercase">OPERATIONAL_ROLE</p>
            )}
            <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-white uppercase">{sessionTitle || '...'}</h2>
          </div>
          <div className={`grid w-full gap-3 md:w-auto ${isCoreSession
            ? 'md:grid-cols-[minmax(260px,1fr)_minmax(130px,0.4fr)]'
            : 'md:grid-cols-[minmax(260px,1fr)_minmax(130px,0.4fr)_minmax(130px,0.4fr)]'}`}>
            <div className="rounded-lg border border-neutral-800 bg-neutral-950 px-5 py-3">
              <p className="text-[9px] font-bold tracking-widest text-neutral-400 uppercase">Focus</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {String(topics).split(',').map((t) => t.trim()).filter(Boolean).map((t) => (
                  <span key={t} className="rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-[9px] font-bold tracking-wide text-neutral-200 uppercase">{t}</span>
                ))}
              </div>
            </div>
            {!isCoreSession && (
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 px-5 py-3">
                <p className="text-[9px] font-bold tracking-widest text-neutral-400 uppercase">Exp</p>
                <p className="mt-1 text-xl font-extrabold text-white uppercase">{experience}</p>
              </div>
            )}
            <div className="rounded-lg border border-neutral-800 bg-neutral-950 px-5 py-3">
              <p className="text-[9px] font-bold tracking-widest text-neutral-400 uppercase">Units</p>
              <p className="mt-1 text-xl font-extrabold text-white uppercase">{questionCount} Q&A</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setDifficultyFilter('all')} className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded border transition ${difficultyFilter === 'all' ? 'border-white bg-white text-black' : 'border-neutral-700 text-neutral-300 hover:border-white hover:text-white'}`}>
            All
          </button>
          <button onClick={() => setDifficultyFilter('easy')} className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded border transition ${difficultyFilter === 'easy' ? 'border-green-400 bg-green-900/30 text-green-400' : 'border-neutral-700 text-neutral-300 hover:border-green-400 hover:text-green-400'}`}>
            Easy
          </button>
          <button onClick={() => setDifficultyFilter('medium')} className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded border transition ${difficultyFilter === 'medium' ? 'border-yellow-400 bg-yellow-900/30 text-yellow-400' : 'border-neutral-700 text-neutral-300 hover:border-yellow-400 hover:text-yellow-400'}`}>
            Medium
          </button>
          <button onClick={() => setDifficultyFilter('hard')} className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded border transition ${difficultyFilter === 'hard' ? 'border-red-400 bg-red-900/30 text-red-400' : 'border-neutral-700 text-neutral-300 hover:border-red-400 hover:text-red-400'}`}>
            Hard
          </button>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={exportToPDF} className="flex items-center gap-2 border border-neutral-700 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-neutral-300 transition hover:border-white hover:text-white">
            <FiDownload size={12} /> Export PDF
          </button>
          <button
            onClick={() => navigate(`/session/${id}/test`)}
            className="flex items-center gap-2 bg-white px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-black transition hover:bg-neutral-200"
          >
            <FiZap size={12} /> Start Test
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
        {filteredQuestions.map((q, index) => {
          const isOpen = Boolean(openQuestions[q._id])
          const localExplanation = explanations[q._id]
          const explanation = localExplanation?.text || q.explanation
          const explanationStatus = loadingExplain[q._id]
          const shortAnswer = isOpen && answerParts(q.answer).map((part) => part.text).filter(Boolean).join('\n\n')

          return (
            <article key={q._id || `${q.question}-${index}`} className="border-b border-neutral-800 last:border-b-0">
              <div className="group px-5 py-5 transition-colors hover:bg-neutral-900/60">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpenQuestions((prev) => ({ ...prev, [q._id]: !prev[q._id] }))} className="flex w-full items-center gap-4 text-left">
                  <span className="text-[11px] font-bold tracking-widest text-neutral-500">{String(index + 1).padStart(2, '0')}</span>
                  <span className="flex-1 whitespace-pre-line text-[15px] font-extrabold leading-tight tracking-tight text-white">{q.question}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded ${
                      q.difficulty === 'easy' ? 'bg-green-900/30 text-green-400 border border-green-800' :
                      q.difficulty === 'hard' ? 'bg-red-900/30 text-red-400 border border-red-800' :
                      'bg-yellow-900/30 text-yellow-400 border border-yellow-800'
                    }`}>
                      {q.difficulty || 'medium'}
                    </span>
                    {q.isPinned && <FiBookmark size={14} className="text-neutral-100" />}
                    <span className="text-neutral-500 transition group-hover:text-neutral-300">
                      {isOpen ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                    </span>
                  </div>
                </button>
              </div>

              <AnimatePresence mode="wait">
                {isOpen && (
                  <Motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.15 }} className="overflow-hidden">
                    <div className="border-t border-neutral-800 px-6 pb-8 pt-6 space-y-6">
                      <div className="flex flex-wrap gap-3">
                        <button onClick={() => onPinQuestion(q._id)} className={`border px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition ${q.isPinned ? 'border-white bg-white text-black' : 'border-neutral-700 text-neutral-300 hover:border-white hover:text-white'}`}>
                          {q.isPinned ? 'Pinned' : 'Pin'}
                        </button>
                        <button type="button" onClick={() => openNoteDialog(q)} className="flex items-center gap-2 border border-neutral-700 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-neutral-300 transition hover:border-white hover:text-white">
                          <FiEdit3 size={12} /> Note
                        </button>
                      </div>

                      {shortAnswer && (
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Model Answer</h4>
                          <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-200">{shortAnswer}</p>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => onExplain(q, 'deeper')} disabled={Boolean(explanationStatus)} className="bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-black disabled:cursor-not-allowed disabled:opacity-40">
                          Go Deeper
                        </button>
                        {followUpAngles.filter(([angle]) => explanation || angle === 'code').map(([angle, label]) => (
                          <button key={angle} type="button" onClick={() => onExplain(q, angle)} disabled={Boolean(explanationStatus)} className="border border-neutral-700 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-neutral-300 hover:border-white hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
                            {label}
                          </button>
                        ))}
                        {explanationStatus && (
                          <span role="status" className="flex items-center gap-2 text-xs text-neutral-400">
                            <FiRefreshCw size={12} className="animate-spin" /> {explanationStatus}
                          </span>
                        )}
                      </div>

                      {localExplanation?.saveFailed && (
                        <div className="flex flex-wrap items-center gap-3 text-sm text-amber-300" role="status">
                          <span>Explanation could not be saved.</span>
                          <button type="button" onClick={() => onExplain(q, 'retry-save')} disabled={Boolean(explanationStatus)} className="underline disabled:opacity-40">
                            Retry save
                          </button>
                        </div>
                      )}

                      {explanation && (
                        <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 border border-neutral-800 bg-neutral-900/30 p-6">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Detailed Explanation</h4>
                          {renderAnswer(explanation, `detailed-${q._id}`)}
                        </Motion.div>
                      )}
                    </div>
                  </Motion.div>
                )}
              </AnimatePresence>
            </article>
          )
        })}
      </div>

      <div className="mt-8 flex justify-end">
        <button onClick={onGenerateMore} disabled={generatingMore} className="flex items-center gap-3 border border-neutral-700 px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-neutral-100 transition hover:border-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-40">
          {generatingMore ? 'Generating...' : 'Generate More'}
        </button>
      </div>

      <Modal open={noteDialog.open} title="Add Note" onClose={closeNoteDialog}>
        <div className="space-y-6">
          <textarea rows={6} className="input-minimal resize-none" placeholder="Write your note..." value={noteDialog.text} onChange={(e) => setNoteDialog((prev) => ({ ...prev, text: e.target.value }))} />
          <div className="flex justify-end gap-3">
            <button type="button" onClick={closeNoteDialog} className="border border-neutral-200 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-neutral-600 transition hover:border-black hover:text-black dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white">Cancel</button>
            <button type="button" onClick={saveNoteFromDialog} className="bg-black px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200">Save Note</button>
          </div>
        </div>
      </Modal>
    </AppShell>
  )
}

export default SessionDetail
