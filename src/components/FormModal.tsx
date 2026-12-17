import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { IntakeForm } from './IntakeForm'

export const openIntake = () => window.dispatchEvent(new Event('jw:open-intake'))

/** Pop-up version of the intake form, opened from the "Get my cash offer" buttons. */
export function FormModal() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener('jw:open-intake', on)
    return () => window.removeEventListener('jw:open-intake', on)
  }, [])
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', key)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-ink/75 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Respond to your letter"
        >
          <div className="flex min-h-full items-start justify-center px-3 py-6 sm:items-center sm:px-6 sm:py-12" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
            <motion.div
              className="relative w-full max-w-2xl"
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <div className="mb-4 flex items-end justify-between px-1">
                <div>
                  <div className="font-serif text-lg text-sage italic">Received our letter?</div>
                  <div className="font-display text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">Let's get you an offer.</div>
                </div>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
                  <X size={20} />
                </button>
              </div>
              <IntakeForm variant="modal" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
