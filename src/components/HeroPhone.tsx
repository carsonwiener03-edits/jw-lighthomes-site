import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { PhoneChat } from './PhoneChat'
import { unlockAudio } from '../lib/sfx'

/** A realistic iPhone that plays the texting demo. "Watch demo" restarts it with sound. */
export function HeroPhone({ className = '' }: { className?: string }) {
  const [playId, setPlayId] = useState(0)
  const [sound, setSound] = useState(false)
  const [state, setState] = useState<'auto' | 'playing' | 'done'>('auto')
  const watch = () => {
    unlockAudio()
    setSound(true)
    setState('playing')
    setPlayId((p) => p + 1)
    // on small screens, bring the phone into view
    if (window.innerWidth < 1024) wrap.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  const wrap = useRef<HTMLDivElement>(null)
  const watchRef = useRef(watch)
  watchRef.current = watch
  useEffect(() => {
    const on = () => watchRef.current()
    window.addEventListener('jw:play-demo', on)
    return () => window.removeEventListener('jw:play-demo', on)
  }, [])
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('jw:demo-state', { detail: state }))
  }, [state])
  return (
    <div ref={wrap} className={`flex flex-col items-center ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 90, rotateX: 18, rotateY: -16, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1], delay: 0.5 }}
        style={{ transformPerspective: 1400 }}
        className="w-[min(78vw,300px)] lg:w-[min(280px,calc((100svh-210px)*0.455))] xl:w-[min(305px,calc((100svh-210px)*0.455))]"
      >
        <motion.div key={playId} animate={playId ? { scale: [1, 1.035, 1] } : undefined} transition={{ duration: 0.5 }}>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} className="relative">
            {/* iPhone 16 Pro proportions: 71.5 × 149.6 mm body, 19.5:9 display, ~1.15 mm bezel */}
            <div className="relative rounded-[19%/9.1%] bg-[linear-gradient(140deg,#8a8d93_0%,#3c3f44_18%,#1d1f22_50%,#3c3f44_82%,#9a9da3_100%)] p-[1.2%] shadow-[0_60px_120px_-40px_rgba(0,0,0,.9),0_30px_60px_-30px_rgba(0,0,0,.6),inset_0_0_0_1px_rgba(255,255,255,.08)]">
              {/* action button, volume up, volume down (left) and side button (right) */}
              <span className="absolute top-[17.5%] -left-[1.3%] h-[3.6%] w-[1.4%] rounded-l-[3px] bg-[linear-gradient(90deg,#55585e,#2b2d31)]" />
              <span className="absolute top-[24.5%] -left-[1.3%] h-[6.6%] w-[1.4%] rounded-l-[3px] bg-[linear-gradient(90deg,#55585e,#2b2d31)]" />
              <span className="absolute top-[33%] -left-[1.3%] h-[6.6%] w-[1.4%] rounded-l-[3px] bg-[linear-gradient(90deg,#55585e,#2b2d31)]" />
              <span className="absolute top-[27%] -right-[1.3%] h-[10.5%] w-[1.4%] rounded-r-[3px] bg-[linear-gradient(270deg,#55585e,#2b2d31)]" />
              <div className="rounded-[18%/8.6%] bg-black p-[3.4%] shadow-[inset_0_0_0_1.5px_#2a2c30]">
                <div className="relative aspect-[1179/2556] overflow-hidden rounded-[14.5%/6.7%]">
                  <PhoneChat playId={playId} sound={sound} onDone={() => setState('done')} />
                  {/* dynamic island */}
                  <div className="absolute top-[1.65%] left-1/2 aspect-[126/37] w-[32%] -translate-x-1/2 rounded-full bg-black" />
                  {/* glass */}
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,.16)_0%,rgba(255,255,255,0)_28%)]" />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}
