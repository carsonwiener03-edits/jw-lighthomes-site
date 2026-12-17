import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Play, RotateCcw } from 'lucide-react'

/** "See how it works": plays the texting demo on the hero phone, with sound. */
export function DemoButton() {
  const [state, setState] = useState<'auto' | 'playing' | 'done'>('auto')
  useEffect(() => {
    const on = (e: Event) => setState((e as CustomEvent).detail)
    window.addEventListener('jw:demo-state', on)
    return () => window.removeEventListener('jw:demo-state', on)
  }, [])
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('jw:play-demo'))}
      className="group inline-flex items-center gap-3 text-left font-display text-[15px] font-semibold text-white"
      aria-label="See how it works: play the texting demo with sound"
    >
      <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/40 bg-white/10 backdrop-blur transition group-hover:scale-105 group-hover:bg-white/20">
        {state === 'auto' && <span className="absolute inset-0 animate-ping rounded-full border border-white/50 [animation-duration:2.4s]" />}
        {state === 'playing' ? (
          <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
            {[0, 1, 2].map((k) => (
              <motion.span key={k} className="w-[3px] rounded-full bg-white" animate={{ height: ['30%', '100%', '45%', '80%', '30%'] }} transition={{ duration: 0.9, repeat: Infinity, delay: k * 0.15 }} />
            ))}
          </span>
        ) : state === 'done' ? (
          <RotateCcw size={17} />
        ) : (
          <Play size={16} className="ml-[2px] fill-white" />
        )}
      </span>
      <span className="flex flex-col leading-tight">
        <span>{state === 'playing' ? 'Playing demo…' : state === 'done' ? 'Watch it again' : 'See how it works'}</span>
        <span className="mt-0.5 text-[12.5px] font-normal text-white/75">{state === 'playing' ? 'Tap to restart' : 'Watch a 45-second demo · sound on'}</span>
      </span>
    </button>
  )
}
