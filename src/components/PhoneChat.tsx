import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { playKey, playReceive, playSend } from '../lib/sfx'

type Msg = { from: 'me' | 'jw'; text: string }

const SCRIPT: Msg[] = [
  { from: 'me', text: 'Hi, I just got a letter about my property in Florida.' },
  { from: 'me', text: 'You offered me $250,000. I want to sell. What are the next steps?' },
  { from: 'jw', text: 'Awesome, thanks for reaching out!' },
  { from: 'jw', text: 'What’s the reference number on your letter?' },
  { from: 'me', text: 'JW-48213' },
  { from: 'jw', text: 'Found it. Yes, we can move forward at $250,000.' },
  { from: 'me', text: 'Great. What does the process look like?' },
  { from: 'jw', text: '1. We send you a simple contract to sign on your phone.' },
  { from: 'jw', text: '2. A title company handles the paperwork.' },
  { from: 'jw', text: '3. We pay all the closing costs.' },
  { from: 'jw', text: '4. You get paid at closing. That’s it.' },
  { from: 'me', text: 'Sounds good. I’m going to sign the contract 👍' },
  { from: 'jw', text: 'Sent to your email. Let me know when you receive it.' },
]

const W = 300 // design width of the screen, in px
const H = 650

/**
 * iMessage-style conversation that plays itself, laid out at 300×650 and scaled to fit its box.
 * Change `playId` to restart it; `sound` turns on the send / receive / key sounds.
 */
export function PhoneChat({ playId = 0, sound = false, autoStart = true, onDone }: { playId?: number; sound?: boolean; autoStart?: boolean; onDone?: () => void }) {
  const done = useRef(onDone)
  done.current = onDone
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const loop = 0
  const scroller = useRef<HTMLDivElement>(null)
  const pinned = useRef(true) // stick to the newest message unless the reader scrolled up
  const onScroll = () => {
    const el = scroller.current
    if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 40) pinned.current = true
  }
  const onUserScroll = () => {
    // only a reader's own wheel / touch can unpin; our programmatic scrolls never do
    requestAnimationFrame(() => {
      const el = scroller.current
      if (el) pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
    })
  }
  const snd = useRef(sound)
  snd.current = sound

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!autoStart && playId === 0) return
    let dead = false
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      setShown(0)
      setDraft('')
      setTyping(false)
      await wait(700)
      for (let i = 0; i < SCRIPT.length && !dead; i++) {
        const m = SCRIPT[i]
        if (m.from === 'me') {
          // type it out
          for (let c = 1; c <= m.text.length && !dead; c++) {
            setDraft(m.text.slice(0, c))
            if (snd.current && m.text[c - 1] !== " ") playKey()
            await wait(m.text.length > 40 ? 22 : 36)
          }
          await wait(280)
          if (dead) return
          setDraft('')
          setShown(i + 1)
          if (snd.current) playSend()
          await wait(800 + m.text.length * 7)
        } else {
          const step = /^\d\./.test(m.text) // the numbered steps arrive in quick succession
          setTyping(true)
          await wait(step ? 450 : SCRIPT[i - 1]?.from === 'jw' ? 800 : 1200)
          if (dead) return
          setTyping(false)
          setShown(i + 1)
          if (snd.current) playReceive()
          await wait(step ? 550 + m.text.length * 8 : 900 + m.text.length * 19)
        }
      }
      if (!dead) done.current?.()
    })()
    return () => {
      dead = true
    }
  }, [playId, autoStart])

  useEffect(() => {
    const el = scroller.current
    if (!el || !pinned.current) return
    const go = () => pinned.current && el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    const t = [60, 450, 900].map((ms) => setTimeout(go, ms))
    return () => t.forEach(clearTimeout)
  }, [shown, typing])
  useEffect(() => {
    pinned.current = true
  }, [playId])

  const msgs = SCRIPT.slice(0, shown)
  const lastMe = msgs.map((m) => m.from).lastIndexOf('me')

  return (
    <div ref={box} className="relative h-full w-full overflow-hidden bg-white">
      <div className="absolute top-0 left-0 flex origin-top-left flex-col text-black antialiased" style={{ width: W, height: H, transform: `scale(${scale})`, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif" }}>
        {/* status bar: time and icons sit centred in the "ears" either side of the Dynamic Island (x 102-198, centre y 25) */}
        <div className="relative h-[46px] shrink-0 bg-[#f5f5f7] text-black">
          <span className="absolute top-[25px] left-[12px] w-[90px] -translate-y-1/2 text-center text-[15px] leading-none font-semibold tracking-[-0.02em] tabular-nums">9:41</span>
          <span className="absolute top-[25px] right-[12px] flex w-[90px] -translate-y-1/2 items-center justify-center gap-[5px]">
            <svg width="17" height="11" viewBox="0 0 17 11"><g fill="#000"><rect x="0" y="7.2" width="3" height="3.8" rx=".8" /><rect x="4.6" y="5" width="3" height="6" rx=".8" /><rect x="9.2" y="2.6" width="3" height="8.4" rx=".8" /><rect x="13.8" y="0" width="3" height="11" rx=".8" /></g></svg>
            <svg width="16" height="11.5" viewBox="0 0 16 11.5"><path d="M8 11.2L5.50 8.61A3.6 3.6 0 0 1 10.50 8.61ZM2.86 5.88A7.4 7.4 0 0 1 13.14 5.88L11.47 7.60A5.0 5.0 0 0 0 4.53 7.60ZM0.22 3.14A11.2 11.2 0 0 1 15.78 3.14L14.11 4.87A8.8 8.8 0 0 0 1.89 4.87Z" fill="#000" /></svg>
            <svg width="25" height="12" viewBox="0 0 25 12"><rect x="0.5" y="0.5" width="21.5" height="11" rx="3.4" fill="none" stroke="#000" strokeOpacity=".35" /><rect x="2" y="2" width="18.5" height="8" rx="2" fill="#000" /><path d="M23.3 4.1v3.8c.8-.3 1.3-1 1.3-1.9s-.5-1.6-1.3-1.9Z" fill="#000" fillOpacity=".4" /></svg>
          </span>
        </div>
        {/* header (iOS 17 Messages) */}
        <div className="relative flex shrink-0 flex-col items-center border-b border-black/[.08] bg-[#f5f5f7] pt-[2px] pb-[8px]">
          <svg className="absolute top-[17px] left-[12px]" width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2.5 10 10 18" stroke="#0a84ff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {/* FaceTime video */}
          <svg className="absolute top-[20px] right-[13px]" width="25" height="16" viewBox="0 0 25 16" aria-hidden="true">
            <rect x="0.5" y="0.5" width="16" height="15" rx="4" fill="none" stroke="#0a84ff" strokeWidth="1.9" />
            <path d="M18.5 6.2 23.2 3.1c.5-.3 1.1 0 1.1.6v8.6c0 .6-.6.9-1.1.6l-4.7-3.1Z" fill="none" stroke="#0a84ff" strokeWidth="1.9" strokeLinejoin="round" />
          </svg>
          <img src="./avatar.png?v=3" alt="" className="block h-[46px] w-[46px] rounded-full" />
          <div className="mt-[4px] flex items-center gap-[3px] text-[11.5px] leading-none font-medium text-black">
            JW Lighthomes
            <svg width="5" height="8" viewBox="0 0 5 8" aria-hidden="true"><path d="m1 1 3 3-3 3" stroke="#8e8e93" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
        {/* messages */}
        <div ref={scroller} onScroll={onScroll} onWheel={onUserScroll} onTouchMove={onUserScroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex min-h-full flex-col justify-end px-[10px] pb-2">
          <div className="mb-2 text-center text-[10.5px] text-black/40"><span className="font-semibold">iMessage</span><br />Today 9:41 AM</div>
          <AnimatePresence initial={false}>
            {msgs.map((m, k) => {
              const next = msgs[k + 1]
              const tail = !next || next.from !== m.from
              const me = m.from === 'me'
              return (
                <motion.div key={`${playId}-${loop}-${k}`} layout="position" className={`flex flex-col ${me ? 'items-end' : 'items-start'} ${tail ? 'mb-[7px]' : 'mb-[2px]'}`}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.6, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                    style={{ originX: me ? 1 : 0, originY: 1 }}
                    className={`max-w-[80%] rounded-[19px] px-[12px] py-[7px] text-[15px] leading-[1.3] tracking-[-0.01em] ${me ? 'bg-[#0a84ff] text-white' : 'bg-[#e9e9eb] text-black'} ${tail ? (me ? 'rounded-br-[5px]' : 'rounded-bl-[5px]') : ''}`}
                  >
                    {m.text}
                  </motion.div>
                  {me && k === lastMe && k === msgs.length - 1 && (
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-[2px] mr-1 text-[10.5px] font-medium text-black/40">
                      Delivered
                    </motion.span>
                  )}
                </motion.div>
              )
            })}
            {typing && (
              <motion.div key="typing" layout="position" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }} style={{ originX: 0, originY: 1 }} className="mb-[7px] flex gap-[5px] self-start rounded-[19px] rounded-bl-[5px] bg-[#e9e9eb] px-[13px] py-[12px]">
                {[0, 1, 2].map((d) => (
                  <motion.span key={d} className="h-[8px] w-[8px] rounded-full bg-black/35" animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ duration: 1.1, repeat: Infinity, delay: d * 0.18 }} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </div>
        {/* input bar */}
        <div className="flex shrink-0 items-end gap-2 px-[10px] pt-1 pb-[26px]">
          <div className="mb-[1px] grid h-[32px] w-[32px] shrink-0 place-items-center rounded-full bg-[#e9e9eb] text-[20px] leading-none text-black/50">+</div>
          <div className="flex min-h-[34px] flex-1 items-end justify-between rounded-[17px] border border-black/[.14] py-[5px] pr-[4px] pl-3 text-[15px] leading-[1.3]">
            <span className={`pb-[1px] ${draft ? 'text-black' : 'text-black/30'}`}>
              {draft || 'iMessage'}
              {draft && <motion.span className="ml-[1px] inline-block h-[16px] w-[2px] translate-y-[3px] rounded bg-[#0a84ff]" animate={{ opacity: [1, 0] }} transition={{ duration: 0.55, repeat: Infinity }} />}
            </span>
            <AnimatePresence>
              {draft && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="ml-2 grid h-[25px] w-[25px] shrink-0 place-items-center rounded-full bg-[#0a84ff] text-white">
                  <svg width="12" height="13" viewBox="0 0 12 13"><path d="M6 11.5V2M2 5.8 6 1.8l4 4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        <div className="absolute bottom-[8px] left-1/2 h-[5px] w-[120px] -translate-x-1/2 rounded-full bg-black/85" />
      </div>
    </div>
  )
}
