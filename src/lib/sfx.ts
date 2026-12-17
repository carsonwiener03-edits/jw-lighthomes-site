// Sound kit for the texting demo. The sounds are original, designed offline
// (scripts/sfx/gen.py) and shipped as tiny WAVs in public/sfx:
// a soft airy "fwip" on send, a warm two-note mallet chime on receive and crisp key taps.
let ctx: AudioContext | null = null
let bus: GainNode | null = null
const bufs: Record<string, AudioBuffer> = {}
let loading: Promise<void> | null = null

const NAMES = ['send', 'receive', 'key0', 'key1', 'key2', 'key3']

function load(c: AudioContext) {
  if (!loading)
    loading = Promise.all(
      NAMES.map(async (n) => {
        try {
          const r = await fetch(`./sfx/${n}.wav?v=4`)
          const a = await r.arrayBuffer()
          bufs[n] = await new Promise<AudioBuffer>((ok, bad) => c.decodeAudioData(a, ok, bad))
        } catch {
          /* sound is optional */
        }
      }),
    ).then(() => undefined)
  return loading
}

export function unlockAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    bus = ctx.createGain()
    bus.gain.value = 0.85
    bus.connect(ctx.destination)
    void load(ctx)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function play(name: string, vol = 1, rate = 1) {
  if (!ctx || !bus || ctx.state !== 'running') return
  const b = bufs[name]
  if (!b) return
  const s = ctx.createBufferSource()
  s.buffer = b
  s.playbackRate.value = rate
  const g = ctx.createGain()
  g.gain.value = vol
  s.connect(g).connect(bus)
  s.start()
}

/** Message sent */
export const playSend = () => play('send', 0.75)
/** Reply received */
export const playReceive = () => play('receive', 0.8)
/** Keyboard tap, varied each time */
export function playKey() {
  play(`key${Math.floor(Math.random() * 4)}`, 0.3, 0.97 + Math.random() * 0.06)
}
