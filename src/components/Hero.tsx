import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { NumberTicker, ShimmerButton } from './fx'
import { FlipWords } from './ui/flip-words'
import { HeroPhone } from './HeroPhone'
import { openIntake } from './FormModal'
import { DemoButton } from './DemoButton'

export function Hero() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yText = useTransform(scrollYProgress, [0, 1], [0, 120])
  const yImg = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  return (
    <section id="top" ref={ref} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      {/* vacant waterfront lot at golden hour */}
      <motion.div style={{ y: yImg }} className="absolute inset-0 -z-20">
        <motion.div className="h-full w-full" initial={{ scale: 1.1 }} animate={{ scale: 1.02 }} transition={{ duration: 9, ease: [0.2, 0.7, 0.2, 1] }}>
          {reduce ? <img src="./hero-lot.webp" alt="" className="h-full w-full object-cover object-[60%_50%]" /> : <video className="h-full w-full object-cover object-[60%_50%]" src={typeof window !== 'undefined' && window.innerWidth < 768 ? './hero-still-sm.mp4' : './hero-still.mp4'} poster="./hero-lot.webp" autoPlay muted loop playsInline preload="auto" aria-hidden="true" />}
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#050f26_0%,rgba(5,15,38,.9)_30%,rgba(5,15,38,.45)_55%,rgba(5,15,38,.12)_100%)] lg:bg-[linear-gradient(90deg,#050f26_0%,rgba(5,15,38,.85)_32%,rgba(5,15,38,.35)_60%,rgba(5,15,38,.2)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(5,15,38,.7)_0%,transparent_25%,transparent_60%,#050f26_100%)] lg:bg-[linear-gradient(180deg,rgba(5,15,38,.6)_0%,transparent_18%,transparent_78%,#050f26_100%)]" />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center gap-14 px-5 pt-36 pb-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:pt-28 lg:pb-6">
        <motion.div style={{ y: yText, opacity: fade }} className="max-w-3xl lg:max-w-[660px]">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 1 }} className="font-serif text-xl text-cream/80 italic sm:text-2xl">
            A family-owned land and property company
          </motion.p>
          <h1 className="mt-4 font-display text-[46px] leading-[0.98] font-semibold tracking-[-0.04em] text-white sm:text-[68px] lg:text-[66px] xl:text-[76px]">
            {['Sell', 'your', 'property'].map((w, i) => (
              <motion.span
                key={w}
                className="mr-[0.22em] inline-block"
                initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.45 + i * 0.1, duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {w}
              </motion.span>
            ))}
            <br />
            <motion.span
              className="inline-block"
              initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.8, duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
            >
              the <FlipWords words={['easy', 'fast', 'fair', 'simple']} className="ml-[0.06em] pr-[0.1em] font-serif font-normal text-cream italic tracking-[-0.01em]" /> way.
            </motion.span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-7 max-w-xl text-[17px] leading-relaxed text-white/75 sm:text-lg"
          >
            Vacant lots, waterfront lots, and houses in any condition. We buy directly from owners: you get a fair cash offer, we cover the closing costs, and our team handles the paperwork from start to finish.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.8 }}
            className="mt-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8"
          >
            <ShimmerButton onClick={openIntake}>
              Get my cash offer <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </ShimmerButton>
            <DemoButton />
          </motion.div>
        </motion.div>
        <HeroPhone className="shrink-0" />
      </div>


      {/* proof bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: 0.9 }}
        className="mx-auto w-full max-w-7xl px-5 pb-10 sm:px-8"
      >
        <div className="grid grid-cols-3 overflow-hidden rounded-2xl border border-white/[.12] bg-[linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03))] shadow-[0_30px_60px_-30px_rgba(0,0,0,.7),inset_0_1px_0_rgba(255,255,255,.12)] backdrop-blur-xl">
          {(
            [
              { v: 1000, pre: '', suf: '+', l: 'Deals transacted', l1: 'Deals', l2: 'transacted' },
              { v: 100, pre: '$', suf: 'M+', l: 'In offers made', l1: 'In offers', l2: 'made' },
              { v: 0, pre: '$', suf: '', l: 'Closing costs to you', l1: 'Closing costs', l2: 'to you' },
            ] as const
          ).map((s, i) => (
            <div key={s.l} className={`relative px-1.5 py-5 text-center sm:px-6 sm:py-7 ${i ? 'before:absolute before:top-1/2 before:left-0 before:h-1/2 before:w-px before:-translate-y-1/2 before:bg-gradient-to-b before:from-transparent before:via-white/25 before:to-transparent' : ''}`}>
              <div className="font-display text-[28px] leading-none font-semibold tracking-[-0.035em] text-white tabular-nums sm:text-[44px]">
                {s.v === 0 ? '$0' : <NumberTicker value={s.v} prefix={s.pre} suffix={s.suf} />}
              </div>
              <div className="mt-2.5 text-[10.5px] leading-[1.35] font-medium tracking-[0.08em] text-cream/85 uppercase sm:mt-3 sm:text-[12.5px] sm:tracking-[0.12em]">
                <span className="whitespace-nowrap">{s.l1}</span>
                <br className="sm:hidden" />
                <span className="hidden sm:inline"> </span>
                <span className="whitespace-nowrap">{s.l2}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}
