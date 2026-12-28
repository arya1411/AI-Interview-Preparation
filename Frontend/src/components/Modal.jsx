import { motion as Motion, AnimatePresence } from 'framer-motion'
import { FiX } from 'react-icons/fi'

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const panelVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
  exit: { opacity: 0, y: 10, transition: { duration: 0.15 } },
}

const Modal = ({ open, title, children, onClose }) => {
  return (
    <AnimatePresence>
      {open && (
        <Motion.div
          className="fixed inset-x-0 top-0 z-50 grid h-dvh grid-rows-[minmax(0,1fr)] place-items-center p-3 sm:p-4"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          {/* Backdrop */}
          <Motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px] dark:bg-black/60"
            onClick={onClose}
          />

          {/* Panel */}
          <Motion.div
            role="dialog"
            aria-label={title}
            className="relative flex max-h-full w-full max-w-2xl flex-col border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-950"
            variants={panelVariants}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-100 px-4 py-2 dark:border-neutral-900 sm:px-8 sm:py-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-black dark:text-white">
                {title}
              </h3>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="grid size-11 shrink-0 place-items-center border border-neutral-200 text-neutral-400 transition hover:border-black hover:text-black dark:border-neutral-800 dark:hover:border-white dark:hover:text-white sm:size-8"
              >
                <FiX size={16} />
              </button>
            </div>

            <div className="min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-8 sm:py-8">{children}</div>
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>
  )
}

export default Modal
