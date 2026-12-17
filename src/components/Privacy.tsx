import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { PHONE_DISPLAY } from '../lib/phone'

/** Plain-language privacy policy, opened from the footer and the form. Draft: have counsel review before launch. */
export function Privacy() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener('jw:open-privacy', on)
    return () => window.removeEventListener('jw:open-privacy', on)
  }, [])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-ink/80 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && setOpen(false)} role="dialog" aria-modal="true" aria-label="Privacy policy">
          <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} className="relative mx-auto my-10 w-[calc(100%-2rem)] max-w-2xl rounded-3xl bg-white p-7 text-[15px] leading-relaxed text-slate-600 sm:p-10">
            <button onClick={() => setOpen(false)} aria-label="Close" className="absolute top-5 right-5 grid h-10 w-10 place-items-center rounded-full bg-paper text-navy"><X size={18} /></button>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-navy">Privacy policy</h2>
            <p className="mt-2 text-[13px] text-slate-500">Last updated December 2026</p>
            <div className="mt-6 space-y-5 [&_h3]:font-semibold [&_h3]:text-navy">
              <div><h3>What we collect</h3><p>When you fill out our form we collect your name, phone number, email address if you give it, and the reference code or address of your property. We also collect basic site usage data, such as pages visited.</p></div>
              <div><h3>How we use it</h3><p>Only to talk with you about your property, prepare an offer, and complete a purchase if you choose to sell.</p></div>
              <div><h3>Calls and texts</h3><p>If you send the form, we may call or text you about your property, including by automated means. Consent isn't a condition of any purchase. Message and data rates may apply. Reply STOP to opt out at any time, or HELP for help.</p></div>
              <div><h3>Sharing</h3><p>We never sell your information. We share it only with companies that help us complete a purchase, such as a title company, or when the law requires it. Text messaging opt-in data and consent are never shared with third parties for their marketing.</p></div>
              <div><h3>Your choices</h3><p>You can ask us to update or delete your information at any time by calling {PHONE_DISPLAY}.</p></div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
