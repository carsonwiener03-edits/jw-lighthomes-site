import { useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { ArrowRight, Check } from 'lucide-react'

/* Each step is shown as the real document a seller actually holds at that moment. */

const steps = [
  {
    n: '01',
    title: 'You get our letter.',
    body: 'It has a reference code tied to your property. Enter it online or call us. That is the whole first step.',
    art: <Letter />,
  },
  {
    n: '02',
    title: 'We send a written cash offer.',
    body: 'One clear number, in writing. No appraisals, no showings, and no obligation to accept.',
    art: <Offer />,
  },
  {
    n: '03',
    title: 'A title company handles closing.',
    body: 'We open escrow with a licensed title company and pay the closing costs. You sign, mostly from home.',
    art: <Closing />,
  },
  {
    n: '04',
    title: 'You get paid.',
    body: 'Funds go out by wire or check on the date you picked. Nothing comes out of your side for closing costs.',
    art: <Paid />,
  },
]

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0.05, 0.95], ['0vw', `-${(steps.length - 1) * 100}vw`])
  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(steps.length - 1, Math.max(0, Math.round(((v - 0.05) / 0.9) * (steps.length - 1))))))

  return (
    <section id="how" ref={ref} className="relative bg-cream text-navy md:h-[420vh]">
      {/* desktop: pinned horizontal track */}
      <div className="sticky top-0 hidden h-[100svh] overflow-hidden md:block">
        <div className="absolute inset-x-0 top-32 z-10 mx-auto flex max-w-7xl items-end justify-between px-8">
          <div className="font-display text-[13px] font-semibold tracking-[0.2em] text-navy/50 uppercase">How it works</div>
          <div className="flex items-center gap-3 font-display text-[13px] font-semibold text-navy/50 tabular-nums">
            {steps.map((s, i) => (
              <span key={s.n} className={i === active ? 'text-navy' : ''}>{s.n}</span>
            ))}
          </div>
        </div>
        <div className="absolute inset-x-0 top-[9.5rem] z-10 mx-auto max-w-7xl px-8">
          <div className="h-px w-full bg-navy/10">
            <motion.div className="h-px origin-left bg-navy" style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
        <motion.div style={{ x }} className="flex h-full">
          {steps.map((s, i) => (
            <Panel key={s.n} step={s} isActive={active === i} />
          ))}
        </motion.div>
      </div>

      {/* mobile: simple stack */}
      <div className="px-5 py-24 md:hidden">
        <div className="font-display text-[13px] font-semibold tracking-[0.2em] text-navy/50 uppercase">How it works</div>
        <div className="mt-10 space-y-20">
          {steps.map((s) => (
            <motion.div key={s.n} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 0.7 }}>
              <div className="font-serif text-[88px] leading-none text-navy/15 italic">{s.n}</div>
              <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">{s.title}</h3>
              <p className="mt-3 text-[17px] leading-relaxed text-navy/70">{s.body}</p>
              <div className="mt-8">{s.art}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Panel({ step, isActive }: { step: (typeof steps)[number]; isActive: boolean }) {
  return (
    <div className="flex h-full w-screen shrink-0 items-center">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_1.1fr] items-center gap-16 px-8 pt-24">
        <div>
          <motion.div
            animate={{ opacity: isActive ? 1 : 0.25, x: isActive ? 0 : -20 }}
            transition={{ duration: 0.6 }}
            className="font-serif text-[180px] leading-[0.8] tracking-[-0.04em] text-navy/[0.12] italic lg:text-[220px]"
          >
            {step.n}
          </motion.div>
          <motion.h3
            animate={{ opacity: isActive ? 1 : 0.3, y: isActive ? 0 : 16 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="-mt-10 max-w-lg font-display text-5xl leading-[1.02] font-semibold tracking-[-0.035em] lg:text-6xl"
          >
            {step.title}
          </motion.h3>
          <motion.p animate={{ opacity: isActive ? 1 : 0.3 }} transition={{ duration: 0.6, delay: 0.1 }} className="mt-6 max-w-md text-lg leading-relaxed text-navy/70">
            {step.body}
          </motion.p>
          {step.n === '04' && (
            <a href="#respond" className="mt-10 inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 font-display text-[15px] font-semibold text-white transition hover:bg-[#123080]">
              Start with your letter <ArrowRight size={17} />
            </a>
          )}
        </div>
        <motion.div
          animate={{ opacity: isActive ? 1 : 0.4, scale: isActive ? 1 : 0.94, rotate: isActive ? 0 : 2 }}
          transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
          className="flex justify-center"
        >
          {step.art}
        </motion.div>
      </div>
    </div>
  )
}

/* ─────────── document artifacts ─────────── */

function Paper({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative w-full max-w-[460px] rounded-[6px] bg-white p-9 text-navy shadow-[0_1px_0_rgba(11,34,87,.06),0_30px_60px_-30px_rgba(11,34,87,.45),0_60px_120px_-60px_rgba(11,34,87,.35)] ${className}`}>
      {children}
    </div>
  )
}

const Rule = ({ w = '100%' }: { w?: string }) => <div className="h-[7px] rounded-full bg-navy/[0.07]" style={{ width: w }} />

function Letter() {
  return (
    <div className="relative w-full max-w-[440px]">
      <div className="absolute -top-3 left-6 h-full w-full max-w-[440px] -rotate-3 rounded-[6px] bg-[#e9e2d6]" />
      <Paper className="rotate-1">
        <div className="flex items-start justify-between">
          <div aria-label="JW Lighthomes" className="h-10 w-[136px] bg-navy" style={{ WebkitMaskImage: "url(./logo.png)", maskImage: "url(./logo.png)", WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }} />
          <div className="text-right">
            <div className="text-[10px] font-semibold tracking-[0.18em] text-navy/50 uppercase">Reference</div>
            <motion.div
              initial={{ boxShadow: '0 0 0 0 rgba(86,116,79,0)' }}
              whileInView={{ boxShadow: ['0 0 0 0 rgba(86,116,79,.0)', '0 0 0 6px rgba(86,116,79,.25)', '0 0 0 0 rgba(86,116,79,0)'] }}
              transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.8 }}
              className="mt-1 rounded border-2 border-sage-2 px-2 py-0.5 font-mono text-[13px] font-semibold tracking-widest text-sage-2"
            >
              JW-48213
            </motion.div>
          </div>
        </div>
        <div className="mt-8 text-[14px] font-medium">Dear property owner,</div>
        <div className="mt-4 space-y-2.5">
          <Rule /> <Rule w="92%" /> <Rule w="97%" /> <Rule w="60%" />
        </div>
        <div className="mt-5 space-y-2.5">
          <Rule w="95%" /> <Rule w="88%" /> <Rule w="40%" />
        </div>
        <div className="mt-8 font-serif text-2xl text-navy/80 italic">Carson &amp; Jackson Wiener</div>
      </Paper>
    </div>
  )
}

function Offer() {
  return (
    <Paper>
      <div className="flex items-center justify-between border-b border-navy/10 pb-4">
        <div className="font-display text-[15px] font-bold tracking-[0.14em]">CASH OFFER</div>
        <div className="font-mono text-[12px] text-navy/50">JW-48213</div>
      </div>
      {[
        ['Buyer', 'JW Lighthomes'],
        ['Payment', 'Cash, no financing'],
        ['Closing costs', 'Paid by buyer'],
        ['Closing date', 'Your choice'],
        ['Inspections', 'None required'],
      ].map(([k, v], i) => (
        <motion.div
          key={k}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 + i * 0.1 }}
          className="flex justify-between border-b border-dashed border-navy/10 py-3 text-[14px]"
        >
          <span className="text-navy/55">{k}</span>
          <span className="font-semibold">{v}</span>
        </motion.div>
      ))}
      <div className="mt-5 flex items-end justify-between">
        <div>
          <div className="text-[10px] font-semibold tracking-[0.18em] text-navy/50 uppercase">Offer amount</div>
          <div className="mt-1 h-8 w-40 rounded bg-navy/[0.07]" />
        </div>
        <svg viewBox="0 0 160 50" className="h-12 w-36">
          <motion.path
            d="M5 35 C 20 5, 30 45, 45 25 S 70 10, 80 30 S 110 40, 120 20 S 145 25, 155 15"
            fill="none"
            stroke="#0b2257"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: 0.6, ease: 'easeInOut' }}
          />
        </svg>
      </div>
      <div className="mt-1 h-px w-full bg-navy/15" />
      <div className="mt-1 text-right text-[11px] text-navy/45">Seller signature</div>
    </Paper>
  )
}

function Closing() {
  const items = ['Escrow opened', 'Title search cleared', 'Deed prepared', 'Documents signed']
  return (
    <div className="relative w-full max-w-[440px]">
      <div className="absolute inset-0 translate-x-5 -translate-y-5 rotate-2 rounded-[6px] bg-white/70 shadow-lg" />
      <div className="absolute inset-0 translate-x-2.5 -translate-y-2.5 rotate-1 rounded-[6px] bg-white/85 shadow" />
      <Paper>
        <div className="font-display text-[15px] font-bold tracking-[0.14em]">CLOSING CHECKLIST</div>
        <div className="mt-1 text-[12px] text-navy/50">Handled by a licensed title company</div>
        <div className="mt-6 space-y-3">
          {items.map((t, i) => (
            <div key={t} className="flex items-center gap-3 rounded-lg border border-navy/10 px-4 py-3">
              <motion.span
                initial={{ scale: 0, backgroundColor: '#eef2f9' }}
                whileInView={{ scale: 1, backgroundColor: '#0b2257' }}
                transition={{ delay: 0.3 + i * 0.35, type: 'spring', stiffness: 400, damping: 16 }}
                className="grid h-6 w-6 place-items-center rounded-full text-white"
              >
                <Check size={13} strokeWidth={3} />
              </motion.span>
              <span className="text-[14px] font-medium">{t}</span>
            </div>
          ))}
        </div>
      </Paper>
    </div>
  )
}

function Paid() {
  return (
    <Paper className="overflow-hidden">
      <div className="text-[10px] font-semibold tracking-[0.18em] text-navy/50 uppercase">Settlement summary</div>
      <div className="mt-6 space-y-3 text-[14px]">
        {[
          ['Seller closing costs', '$0.00'],
          ['Realtor commission', '$0.00'],
          ['Title & escrow fees', 'Paid by JW'],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between">
            <span className="text-navy/55">{k}</span>
            <span className="font-semibold tabular-nums">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-6 h-px bg-navy/10" />
      <div className="mt-6 flex items-center gap-4">
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          whileInView={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.3 }}
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-sage-2 text-white"
        >
          <Check size={26} strokeWidth={3} />
        </motion.div>
        <div>
          <div className="font-display text-2xl font-semibold tracking-[-0.02em]">Funds sent</div>
          <div className="text-[13px] text-navy/55">By wire or check, on your closing date</div>
        </div>
      </div>
      <motion.div
        initial={{ x: '-100%' }}
        whileInView={{ x: '120%' }}
        transition={{ duration: 1.6, delay: 0.5, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent"
      />
    </Paper>
  )
}
