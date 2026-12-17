// Rotating headline word (inspired by 21st.dev · Aceternity "Flip Words").
// One word at a time, in normal text flow: the old word fully fades out before
// the new one fades in, so "way." always sits right after it and nothing overlaps.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '../../lib/utils'

export const FlipWords = ({ words, duration = 2600, className }: { words: string[]; duration?: number; className?: string }) => {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % words.length), duration)
    return () => clearInterval(t)
  }, [words.length, duration])
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={words[i]}
        initial={{ opacity: 0, y: '0.25em', filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: '0em', filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: '-0.25em', filter: 'blur(6px)' }}
        transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
        className={cn('inline-block whitespace-nowrap', className)}
        aria-live="polite"
      >
        {words[i]}
      </motion.span>
    </AnimatePresence>
  )
}
