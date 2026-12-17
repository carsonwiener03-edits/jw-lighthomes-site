// 21st.dev · Aceternity "Background Beams" (recolored; paths generated instead of inlined)
import { memo, useMemo } from 'react'
import { motion } from 'motion/react'
import { cn } from '../../lib/utils'

export const BackgroundBeams = memo(({ className }: { className?: string }) => {
  const paths = useMemo(() => Array.from({ length: 50 }, (_, i) => {
    const o = i * 7
    return `M${-380 + o} ${-189 - i * 8}C${-380 + o} ${-189 - i * 8} ${-312 + o} ${216 - i * 8} ${152 + o} ${343 - i * 8}C${616 + o} ${470 - i * 8} ${684 + o} ${875 - i * 8} ${684 + o} ${875 - i * 8}`
  }), [])
  const timing = useMemo(() => paths.map(() => ({ d: Math.random() * 10 + 10, delay: Math.random() * 10, y2: 93 + Math.random() * 8 })), [paths])
  return (
    <div className={cn('pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center', className)}>
      <svg className="pointer-events-none absolute z-0 h-full w-full" width="100%" height="100%" viewBox="0 0 696 316" fill="none" preserveAspectRatio="xMidYMid slice">
        <path d={paths.join('')} stroke="url(#bb-radial)" strokeOpacity="0.07" strokeWidth="0.5" />
        {paths.map((p, i) => (
          <path key={i} d={p} stroke={`url(#bb-lg-${i})`} strokeOpacity="0.5" strokeWidth="0.5" />
        ))}
        <defs>
          {paths.map((_, i) => (
            <motion.linearGradient
              id={`bb-lg-${i}`}
              key={i}
              initial={{ x1: '0%', x2: '0%', y1: '0%', y2: '0%' }}
              animate={{ x1: ['0%', '100%'], x2: ['0%', '95%'], y1: ['0%', '100%'], y2: ['0%', `${timing[i].y2}%`] }}
              transition={{ duration: timing[i].d, ease: 'easeInOut', repeat: Infinity, delay: timing[i].delay }}
            >
              <stop stopColor="#9fb99a" stopOpacity="0" />
              <stop stopColor="#9fb99a" />
              <stop offset="32.5%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#6f8fd6" stopOpacity="0" />
            </motion.linearGradient>
          ))}
          <radialGradient id="bb-radial" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(352 34) rotate(90) scale(555 1560.62)">
            <stop offset="0.0667" stopColor="#a8b5d1" />
            <stop offset="0.243" stopColor="#a8b5d1" />
            <stop offset="0.436" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  )
})
BackgroundBeams.displayName = 'BackgroundBeams'
