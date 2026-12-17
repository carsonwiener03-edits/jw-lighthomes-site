import { useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { cn } from '../lib/utils'
import { Logo } from './Logo'
import { openIntake } from './FormModal'

const links = [
  { href: '#how', label: 'How it works' },
  { href: '#founders', label: 'About us' },
  { href: '#projects', label: 'Our homes' },
  { href: '#faq', label: 'Questions' },
]
export { PHONE_DISPLAY as PHONE } from '../lib/phone'
import { PHONE_DISPLAY as PHONE, PHONE_TEL } from '../lib/phone'

export function Nav() {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4"
    >
      <nav
        className={cn(
          'mx-auto flex max-w-7xl items-center justify-between rounded-xl px-4 py-2.5 transition-all duration-500 sm:px-5',
          scrolled ? 'border border-white/10 bg-ink/92 shadow-[0_10px_40px_-20px_rgba(0,0,0,.8)] backdrop-blur-xl' : 'border border-transparent',
        )}
      >
        <Logo />
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="px-3.5 py-2 text-[15px] text-white/75 transition hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-2 lg:flex">
          <a href={PHONE_TEL} className="px-3 py-2 font-display text-[15px] font-semibold text-white">
            {PHONE}
          </a>
          <button type="button" onClick={openIntake} className="rounded-[10px] bg-white px-5 py-2.5 text-[14px] font-semibold text-navy transition hover:bg-cream">
            Get my cash offer
          </button>
        </div>
        <button className="rounded-xl p-2 text-white lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/10 bg-ink/95 p-3 backdrop-blur-xl lg:hidden"
          >
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-white/90 hover:bg-white/5">
                {l.label}
              </a>
            ))}
            <a href={PHONE_TEL} className="mt-2 block rounded-xl border border-white/15 px-4 py-3 text-center font-semibold text-white">Call {PHONE}</a>
            <button type="button" onClick={() => { setOpen(false); openIntake() }} className="mt-2 block w-full rounded-xl bg-white px-4 py-3 text-center font-semibold text-navy">
              Get my cash offer
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
