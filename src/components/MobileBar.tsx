import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Phone } from 'lucide-react'
import { openIntake } from './FormModal'
import { PHONE_TEL } from '../lib/phone'

/** Phones only: a bar pinned to the bottom with Call and Get my offer, shown once the hero is scrolled past. */
export function MobileBar() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.75)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          exit={{ y: 100 }}
          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
          className="fixed inset-x-0 bottom-0 z-[60] border-t border-white/10 bg-ink/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden"
        >
          <div className="mx-auto flex max-w-md gap-3">
            <a href={PHONE_TEL} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 py-3.5 font-display text-[16px] font-semibold text-white active:bg-white/10">
              <Phone size={18} /> Call us
            </a>
            <button type="button" onClick={openIntake} className="flex-[1.4] rounded-xl bg-white py-3.5 font-display text-[16px] font-semibold text-navy active:bg-cream">
              Get my cash offer
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
