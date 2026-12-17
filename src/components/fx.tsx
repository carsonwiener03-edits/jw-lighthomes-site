import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { animate, motion, useInView, useMotionTemplate, useMotionValue } from 'motion/react'
import { cn } from '../lib/utils'
import { GlowingEffect } from './ui/glowing-effect'

/* Word-by-word blur reveal (21st.dev "text-effect" pattern) */
export function RevealText({ text, className, delay = 0, as: Tag = 'span' }: { text: string; className?: string; delay?: number; as?: 'span' | 'h1' | 'h2' | 'p' }) {
  const words = text.split(' ')
  const MotionTag = motion[Tag]
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ staggerChildren: 0.06, delayChildren: delay }}
    >
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block whitespace-pre"
          variants={{
            hidden: { opacity: 0, y: '0.4em', filter: 'blur(10px)' },
            show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] } },
          }}
        >
          {w + (i < words.length - 1 ? ' ' : '')}
        </motion.span>
      ))}
    </MotionTag>
  )
}

/* Fade/slide in on scroll */
export function FadeIn({ children, className, delay = 0, y = 24 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* Animated counter (21st.dev "number-ticker") */
export function NumberTicker({ value, className, suffix = '', prefix = '' }: { value: number; className?: string; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration: 2.2, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setDisplay(Math.round(v)) })
    return () => c.stop()
  }, [inView, value])
  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  )
}

/* Card with a cursor-following spotlight (21st.dev "spotlight card") */
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  const mx = useMotionValue(-400)
  const my = useMotionValue(-400)
  const bg = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(159,185,154,0.16), transparent 60%)`
  const border = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, rgba(160,200,255,0.6), transparent 70%)`
  function onMove(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(e.clientX - r.left)
    my.set(e.clientY - r.top)
  }
  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => { mx.set(-400); my.set(-400) }}
      className={cn('group relative overflow-hidden rounded-3xl border border-line bg-ink-2/80 p-px', className)}
    >
      <motion.div className="pointer-events-none absolute inset-0 rounded-3xl" style={{ background: border }} />
      <GlowingEffect spread={40} glow proximity={64} inactiveZone={0.01} borderWidth={2} />
      <div className="relative h-full rounded-[calc(1.5rem-1px)] bg-ink-2">
        <motion.div className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: bg }} />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  )
}

/* Infinite marquee */
export function Marquee({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]', className)}>
      <div className="flex w-max shrink-0 animate-marquee items-center gap-12 pr-12 hover:[animation-play-state:paused]">
        {children}
        {children}
      </div>
    </div>
  )
}

/* Primary CTA with moving shine (21st.dev "shimmer button") */
export function ShimmerButton({ children, href, className, onClick, type }: { children: ReactNode; href?: string; className?: string; onClick?: () => void; type?: 'button' | 'submit' }) {
  // Solid white button; the shine is a separate layer moved with transform (no background repaint, so no flicker over the hero video).
  const cls = cn(
    'group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-white px-7 py-4 font-display text-[15px] font-semibold text-navy',
    'shadow-[0_0_0_1px_rgba(255,255,255,.5),0_10px_40px_-10px_rgba(159,185,154,.8)] transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]',
    className,
  )
  const inner = (
    <>
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/2 animate-shimmer bg-[linear-gradient(110deg,transparent,rgba(207,224,255,.9),transparent)] will-change-transform" />
      {children}
    </>
  )
  if (href) return <a href={href} className={cls}>{inner}</a>
  return <button type={type ?? 'button'} onClick={onClick} className={cls}>{inner}</button>
}

export function GhostButton({ children, href, className }: { children: ReactNode; href: string; className?: string }) {
  return (
    <a
      href={href}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 font-display text-[15px] font-semibold text-bone backdrop-blur transition hover:border-white/30 hover:bg-white/[0.07]',
        className,
      )}
    >
      {children}
    </a>
  )
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3.5 py-1.5 text-[12px] font-medium tracking-[0.14em] text-mist uppercase backdrop-blur', className)}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-glow" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-glow" />
      </span>
      {children}
    </div>
  )
}

/* Lamp / light-beam section header (pattern from Aceternity's Lamp on 21st.dev),
   re-tuned as a lighthouse beam in brand navy + white */
export function LampBeam({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-x-0 top-0 flex h-[420px] items-start justify-center overflow-hidden', className)}>
      <div className="relative mt-0 flex w-full scale-y-125 items-center justify-center">
        <motion.div
          initial={{ opacity: 0.4, width: '14rem' }}
          whileInView={{ opacity: 1, width: '34rem' }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 1, ease: 'easeInOut' }}
          style={{ backgroundImage: 'conic-gradient(from 70deg at center top, rgba(219,232,255,.9), transparent, transparent)' }}
          className="absolute right-1/2 top-0 h-64 overflow-visible"
        >
          <div className="absolute bottom-0 left-0 z-20 h-40 w-full bg-ink [mask-image:linear-gradient(to_top,white,transparent)]" />
          <div className="absolute bottom-0 left-0 z-20 h-full w-40 bg-ink [mask-image:linear-gradient(to_right,white,transparent)]" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0.4, width: '14rem' }}
          whileInView={{ opacity: 1, width: '34rem' }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 1, ease: 'easeInOut' }}
          style={{ backgroundImage: 'conic-gradient(from 290deg at center top, transparent, transparent, rgba(219,232,255,.9))' }}
          className="absolute left-1/2 top-0 h-64"
        >
          <div className="absolute right-0 bottom-0 z-20 h-full w-40 bg-ink [mask-image:linear-gradient(to_left,white,transparent)]" />
          <div className="absolute right-0 bottom-0 z-20 h-40 w-full bg-ink [mask-image:linear-gradient(to_top,white,transparent)]" />
        </motion.div>
        <div className="absolute top-0 h-44 w-[30rem] -translate-y-1/2 rounded-full bg-sage/40 blur-3xl" />
        <motion.div
          initial={{ width: '8rem' }}
          whileInView={{ width: '16rem' }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 1, ease: 'easeInOut' }}
          className="absolute top-0 h-36 -translate-y-1/3 rounded-full bg-white/70 blur-2xl"
        />
        <motion.div
          initial={{ width: '14rem' }}
          whileInView={{ width: '34rem' }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 1, ease: 'easeInOut' }}
          className="absolute top-0 h-0.5 bg-white"
        />
      </div>
    </div>
  )
}
