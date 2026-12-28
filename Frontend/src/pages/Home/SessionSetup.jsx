import { useEffect, useRef } from 'react'
import { FiChevronDown, FiLoader, FiX } from 'react-icons/fi'
import { roles } from '../../utils/roles'

const experienceLevels = ['Fresher', '1 year', '2 years', '3 years', '4 years', '5+ years']
const labelStyle = 'mb-2 block text-sm font-semibold'

export default function SessionSetup({ form, setForm, questionCount, busy, error, onSubmit, onClose }) {
  const dialog = useRef(null)
  useEffect(() => {
    const panel = dialog.current
    panel.showModal()
    return () => panel.close()
  }, [])

  function update(patch) {
    setForm(previous => ({ ...previous, ...patch }))
  }

  return (
    <dialog ref={dialog} aria-labelledby="session-heading"
      onCancel={event => { event.preventDefault(); if (!busy) onClose() }}
      onClick={event => { if (!busy && event.target === dialog.current) onClose() }}
      className="fixed inset-0 m-auto w-[calc(100%-1.5rem)] max-w-xl border border-neutral-200 bg-white p-0 text-neutral-950 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm dark:border-neutral-700 dark:bg-neutral-950 dark:text-white">
      <form onSubmit={onSubmit} className="flex max-h-[92dvh] flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-neutral-200 px-5 py-4 dark:border-neutral-800 sm:px-7 sm:py-6">
          <div>
            <h2 id="session-heading" className="font-heading text-2xl font-bold tracking-tight">New practice session</h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Build a set of {questionCount} interview questions for your role.</p>
          </div>
          <button type="button" disabled={busy} aria-label="Close session setup" onClick={onClose}
            className="grid size-11 shrink-0 place-items-center border border-neutral-200 hover:border-current dark:border-neutral-700">
            <FiX aria-hidden="true" />
          </button>
        </header>
        <fieldset disabled={busy} className="min-h-0 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
          <div>
            <label htmlFor="session-role" className={labelStyle}>Target role</label>
            <div className="relative">
              <select id="session-role" className="input-minimal min-h-11 appearance-none pr-10 text-base" value={form.role}
                onChange={event => {
                  const selected = roles.find(item => item.role === event.target.value)
                  update({ role: selected.role, topicToFocus: selected.topics.join(', ') })
                }}>
                {roles.map(item => <option key={item.role}>{item.role}</option>)}
              </select>
              <FiChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
          <fieldset>
            <legend className={labelStyle}>Experience</legend>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {experienceLevels.map(level => (
                <label key={level} className="relative cursor-pointer">
                  <input type="radio" name="experience" className="peer sr-only" value={level}
                    checked={form.experience === level} onChange={() => update({ experience: level })} />
                  <span className="grid min-h-11 place-items-center border border-neutral-200 text-sm font-medium peer-checked:border-black peer-checked:bg-black peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 dark:border-neutral-700 dark:peer-checked:border-white dark:peer-checked:bg-white dark:peer-checked:text-black">{level}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="session-topics" className={labelStyle}>Topics to practice</label>
            <textarea id="session-topics" required rows={3} aria-describedby="topic-help" className="input-minimal block resize-y text-base"
              value={form.topicToFocus} onChange={event => update({ topicToFocus: event.target.value })} />
            <p id="topic-help" className="mt-1.5 text-xs text-neutral-600 dark:text-neutral-400">Suggested for your role. Edit the list using commas between topics.</p>
          </div>
          <details className="group border-t border-neutral-200 dark:border-neutral-800">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold">
              <span>Session notes <span className="ml-1 font-normal text-neutral-500">(optional)</span></span>
              <FiChevronDown aria-hidden="true" className="group-open:rotate-180" />
            </summary>
            <textarea aria-label="Session notes" rows={2} className="input-minimal block resize-y text-base" placeholder="What would you like to remember about this session?"
              value={form.description} onChange={event => update({ description: event.target.value })} />
          </details>
        </fieldset>
        <footer className="border-t border-neutral-200 bg-neutral-50 px-5 py-3 dark:border-neutral-800 dark:bg-neutral-900 sm:px-7">
          {error && <p role="alert" className="mb-2 text-sm font-semibold">{error}</p>}
          <button type="submit" disabled={busy || !form.topicToFocus.trim()} className="btn-primary min-h-11 w-full">
            <span aria-live="polite">{busy ? 'Generating questions…' : 'Generate practice questions'}</span>
            {busy && <FiLoader aria-hidden="true" className="motion-safe:animate-spin" />}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
