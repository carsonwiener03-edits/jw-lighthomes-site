import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Loader2, Lock, MailOpen, MapPin, ScrollText, User } from 'lucide-react'
import { CODE_RE, formatCode, lookupCode, type MailerProperty } from '../lib/mailers'
import { formatPhone, PHONE_DISPLAY, PHONE_TEL } from '../lib/phone'
import { cn } from '../lib/utils'
import { LogoMark } from './Logo'
import { FadeIn, RevealText } from './fx'
import { BorderBeam } from './ui/border-beam'
import { BackgroundBeams } from './ui/background-beams'

type Data = {
  hasLetter: boolean
  code: string
  owner: string
  address: string
  city: string
  state: string
  zip: string
  county: string
  apn: string
  acres: string
  propertyType: string
  name: string
  phone: string
  email: string
  contactPref: string
  notes: string
  website: string // honeypot, must stay empty
  }

const empty: Data = { hasLetter: true, code: '', owner: '', address: '', city: '', state: 'FL', zip: '', county: '', apn: '', acres: '', propertyType: '', name: '', phone: '', email: '', contactPref: '', notes: '', website: '' }

const steps = [
  { key: 'letter', label: 'Your letter', icon: MailOpen },
  { key: 'property', label: 'Property', icon: MapPin },
  { key: 'contact', label: 'Contact', icon: User },
] as const

export function IntakeForm({ variant = 'section' }: { variant?: 'section' | 'modal' }) {
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [data, setData] = useState<Data>(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [found, setFound] = useState<MailerProperty | null>(null)
  const [looking, setLooking] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  // keep the top of the form in view when moving between steps
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const el = cardRef.current
    if (el && el.getBoundingClientRect().top < 80) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 100, behavior: 'smooth' })
  }, [step, status])

  // Mailers can link to /?code=AB-12345#respond (e.g. via QR code) to pre-fill the reference code
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code')
    if (code) setData((d) => ({ ...d, code: formatCode(code), hasLetter: true }))
  }, [])

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setData((d) => ({ ...d, [k]: v }))
    setErrors((e) => ({ ...e, [k]: '' }))
  }
  function validate(i: number) {
    const e: Record<string, string> = {}
    if (i === 0 && data.hasLetter && !CODE_RE.test(data.code)) e.code = 'Enter the code exactly as printed, like JW-10001.'
    if (i === 1) {
      if (data.address.trim().length < 3) e.address = 'Enter the property address.'
      if (!data.city.trim() && !data.county.trim()) e.city = 'Enter the city or county.'
    }
    if (i === 2) {
      if (data.name.trim().length < 2) e.name = 'Please enter your name.'
      if (data.phone.replace(/\D/g, '').length !== 10) e.phone = 'Enter a 10-digit phone number.'
      if (data.email.trim() && !/^\S+@\S+\.\S+$/.test(data.email.trim())) e.email = 'That email doesn’t look right.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n) }
  async function next() {
    if (!validate(step)) return
    if (step === 0 && data.hasLetter) {
      setLooking(true)
      const p = await lookupCode(data.code)
      setLooking(false)
      if (!p) {
        setErrors({ code: 'We couldn’t find that code. Check it against your letter, or continue and enter your property details.' })
        setFound(null)
        return
      }
      setFound(p)
      setData((d) => ({
        ...d, owner: p.owner, address: p.address, city: p.city, state: p.state, zip: p.zip, county: p.county, apn: p.apn, acres: p.acres, propertyType: p.type,
      }))
    }
    if (step === 0 && !data.hasLetter) setFound(null)
    go(step + 1)
  }
  const back = () => go(Math.max(step - 1, 0))

  async function submit() {
    if (!validate(2)) return
    setStatus('sending')
    const payload = { ...data, matchedMailer: found, edited: found ? (['owner','address','city','state','zip','county','apn','acres'] as const).filter((k) => (found[k] ?? '') !== data[k === 'owner' ? 'owner' : k]) : [], submittedAt: new Date().toISOString(), source: data.hasLetter ? 'mailer' : 'website' }
    try {
      const endpoint = import.meta.env.VITE_FORM_ENDPOINT as string | undefined
      if (endpoint) {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
        if (!res.ok) throw new Error(String(res.status))
        const out = (await res.json().catch(() => ({ ok: true }))) as { ok?: boolean }
        if (out.ok === false) throw new Error('relay refused')
      } else {
        // No endpoint configured yet: keep a local copy so nothing is lost while testing.
        await new Promise((r) => setTimeout(r, 1200))
        console.info('[intake] submission (no endpoint configured)', payload)
      }
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  const progress = useMemo(() => ((step + (status === 'done' ? 1 : 0)) / steps.length) * 100, [step, status])

  const card = (
          <div ref={cardRef} className="relative scroll-mt-28 rounded-[2rem] bg-white p-1.5 text-navy shadow-[0_40px_120px_-40px_rgba(61,123,240,.55)]">
            <BorderBeam size={260} duration={10} borderWidth={2.5} />
            <BorderBeam size={260} duration={10} delay={5} borderWidth={2.5} colorFrom="#0b2257" colorTo="#9fb99a" />
            <div className="rounded-[1.7rem] border border-navy/5 bg-white p-6 sm:p-9">
              {/* stepper */}
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  {steps.map((s, i) => {
                    const doneStep = i < step || status === 'done'
                    const active = i === step && status !== 'done'
                    return (
                      <div key={s.key} className="flex flex-1 items-center last:flex-none">
                        <div className="flex flex-col items-center gap-2">
                          <motion.div
                            animate={{ scale: active ? 1.08 : 1, backgroundColor: doneStep || active ? '#0b2257' : '#eef2f9', color: doneStep || active ? '#fff' : '#7b88a6' }}
                            className="grid h-10 w-10 place-items-center rounded-full"
                          >
                            {doneStep ? <Check size={17} strokeWidth={3} /> : <s.icon size={17} />}
                          </motion.div>
                          <span className={cn('text-[12px] font-medium', active ? 'text-navy' : 'text-slate-500')}>{s.label}</span>
                        </div>
                        {i < steps.length - 1 && (
                          <div className="mx-2 mb-6 h-0.5 flex-1 overflow-hidden rounded bg-[#eef2f9]">
                            <motion.div className="h-full bg-navy" animate={{ width: i < step || status === 'done' ? '100%' : '0%' }} transition={{ duration: 0.5 }} />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
                <div className="sr-only">Progress {Math.round(progress)}%</div>
              </div>

              <div className="relative min-h-[300px]">
                <AnimatePresence mode="wait" custom={dir}>
                  {status === 'done' ? (
                    <Success key="done" data={data} />
                  ) : (
                    <motion.div
                      key={step}
                      custom={dir}
                      initial={{ opacity: 0, x: dir * 40, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, x: dir * -40, filter: 'blur(6px)' }}
                      transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
                    >
                      {step === 0 && (
                        <div className="space-y-6">
                          <StepTitle title="Do you have our letter handy?" sub="Your reference code lets us pull up your property instantly." />
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Choice active={data.hasLetter} onClick={() => set('hasLetter', true)} title="Yes, I have it" sub="I'll enter the code" icon={<MailOpen size={18} />} />
                            <Choice active={!data.hasLetter} onClick={() => set('hasLetter', false)} title="No letter" sub="I'd still like an offer" icon={<ScrollText size={18} />} />
                          </div>
                          {data.hasLetter ? (
                            <Field label="Reference code" error={errors.code} hint="Top right of your letter">
                              <input
                                className="field-light font-mono text-xl tracking-[0.25em] uppercase"
                                placeholder="JW-10001"
                                value={data.code}
                                onChange={(e) => set('code', formatCode(e.target.value))}
                                onKeyDown={(e) => e.key === 'Enter' && void next()}
                                autoComplete="off"
                                autoCapitalize="characters"
                                spellCheck={false}
                                enterKeyHint="next"
                                maxLength={11}
                              />
                            </Field>
                          ) : null}
                          {errors.code?.startsWith('We couldn') && (
                            <button type="button" onClick={() => { setErrors({}); setFound(null); go(1) }} className="text-[14px] font-semibold text-navy underline underline-offset-4">
                              Continue and enter details myself
                            </button>
                          )}
                        </div>
                      )}

                      {step === 1 && (
                        <div className="space-y-5">
                          <StepTitle
                            title={found ? 'Does this look correct?' : 'Tell us about the property'}
                            sub={found ? 'Edit anything that’s off, or tap Yes to continue.' : 'An address is all we need.'}
                          />
                          <Field label="Property address" error={errors.address}>
                            <input className="field-light" autoComplete="street-address" value={data.address} onChange={(e) => set('address', e.target.value)} placeholder="Street address" />
                          </Field>
                          <div className="grid grid-cols-[1.5fr_.7fr_1fr] gap-3">
                            <Field label="City" error={errors.city}>
                              <input className="field-light" value={data.city} onChange={(e) => set('city', e.target.value)} />
                            </Field>
                            <Field label="State">
                              <input className="field-light uppercase" maxLength={2} value={data.state} onChange={(e) => set('state', e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} />
                            </Field>
                            <Field label="ZIP">
                              <input className="field-light" inputMode="numeric" maxLength={5} value={data.zip} onChange={(e) => set('zip', e.target.value.replace(/\D/g, '').slice(0, 5))} />
                            </Field>
                          </div>
                        </div>
                      )}

                      {step === 2 && (
                        <div className="space-y-5">
                          <StepTitle title="How can we reach you?" sub="That's it. A real person from our team will reach out about your offer." />
                          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={data.website} onChange={(e) => set('website', e.target.value)} style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
                          <Field label="Your name" error={errors.name}>
                            <input className="field-light" autoComplete="name" placeholder="First and last name" value={data.name} onChange={(e) => set('name', e.target.value)} />
                          </Field>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Phone" error={errors.phone}>
                              <input className="field-light" type="tel" inputMode="tel" autoComplete="tel" placeholder="(555) 555-5555" value={data.phone} onChange={(e) => set('phone', formatPhone(e.target.value))} />
                            </Field>
                            <Field label="Email" error={errors.email} optional>
                              <input className="field-light" type="email" inputMode="email" autoComplete="email" placeholder="you@email.com" value={data.email} onChange={(e) => set('email', e.target.value)} />
                            </Field>
                          </div>
                          <Field label="Best way to reach you" optional>
                            <div className="grid grid-cols-3 gap-2">
                              {['Call', 'Text', 'Email'].map((o) => (
                                <button
                                  key={o}
                                  type="button"
                                  onClick={() => set('contactPref', data.contactPref === o ? '' : o)}
                                  aria-pressed={data.contactPref === o}
                                  className={cn('rounded-xl border py-3 text-[15px] font-semibold transition', data.contactPref === o ? 'border-navy bg-navy text-white' : 'border-navy/15 bg-white text-navy hover:border-navy/40')}
                                >
                                  {o}
                                </button>
                              ))}
                            </div>
                          </Field>
                          <Field label="Additional notes" optional>
                            <textarea className="field-light min-h-[84px] resize-y py-3" rows={3} placeholder="Anything we should know, or a good time to reach you" value={data.notes} onChange={(e) => set('notes', e.target.value)} />
                          </Field>
                          <p className="text-[12.5px] leading-snug text-slate-500">
                            By sending this, you agree JW Lighthomes may call or text you about your property, including by automated means. Consent isn't required to get an offer. Msg &amp; data rates may apply; reply STOP to opt out. See our <a href="#privacy" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event('jw:open-privacy')) }} className="underline">privacy policy</a>.
                          </p>
                          {status === 'error' && <p className="text-[13px] text-red-600">Something went wrong sending your info. Please try again, or call us.</p>}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {status !== 'done' && (
                <div className="mt-8 flex items-center justify-between gap-3 border-t border-navy/10 pt-6">
                  <button onClick={back} disabled={step === 0} className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-[15px] font-medium text-slate-500 transition hover:text-navy disabled:opacity-0">
                    <ArrowLeft size={17} /> Back
                  </button>
                  <span className="hidden text-[13px] text-slate-500 sm:block">Step {step + 1} of {steps.length}</span>
                  {step < steps.length - 1 ? (
                    <button onClick={() => void next()} disabled={looking} className="group inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 font-display text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(11,34,87,.7)] transition hover:bg-[#123080]">
                      {looking ? <><Loader2 size={17} className="animate-spin" /> Looking up</> : <>{step === 1 && found ? 'Yes, that’s right' : 'Continue'} <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" /></>}
                    </button>
                  ) : (
                    <button onClick={submit} disabled={status === 'sending'} className="group inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 font-display text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(11,34,87,.7)] transition hover:bg-[#123080] disabled:opacity-70">
                      {status === 'sending' ? <><Loader2 size={17} className="animate-spin" /> Sending</> : <>Submit <ArrowRight size={17} /></>}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
  )

  if (variant === 'modal') return card

  return (
    <section id="respond" className="relative overflow-hidden bg-ink py-24 sm:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(61,123,240,.22),transparent_65%)]" />
      <BackgroundBeams className="opacity-70" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <span className="font-serif text-xl text-sage italic">Received our letter?</span>
          <RevealText as="h2" text="Let's get you an offer." className="mt-4 block font-display text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl" />
          <FadeIn delay={0.2}>
            <p className="mt-6 max-w-md text-lg text-mist">Enter the code from your letter and how to reach you. It takes under a minute, and there's no obligation. A real person from our team will follow up.</p>
            <LetterHint code={data.code} />
            <div className="mt-6 flex items-center gap-2 text-[13px] text-mist"><Lock size={14} /> Your information stays private. We never sell your data.</div>
          </FadeIn>
        </div>

        <FadeIn delay={0.1}>{card}</FadeIn>
      </div>
    </section>
  )
}

function LetterHint({ code }: { code: string }) {
  return (
    <motion.div
      initial={{ rotate: -4, y: 20, opacity: 0 }}
      whileInView={{ rotate: -3, y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 80, damping: 14, delay: 0.3 }}
      whileHover={{ rotate: 0, scale: 1.02 }}
      className="mt-10 hidden max-w-sm rounded-2xl bg-white p-5 text-navy shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)] lg:block"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><LogoMark className="h-7 w-7" beams={false} /><span className="font-display text-[11px] font-bold tracking-[0.2em]">JW LIGHTHOMES</span></div>
        <div className="relative rounded-md border-2 border-dashed border-sage-2 px-2 py-1 font-mono text-[11px] font-semibold tracking-widest text-sage-2">
          {code || 'AB-12345'}
          <span className="absolute -top-2 -right-2 flex h-4 w-4">
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-sage-2" />
            <span className="relative inline-flex h-4 w-4 rounded-full bg-sage-2" />
          </span>
        </div>
      </div>
      <div className="mt-4 space-y-1.5">
        <div className="h-2 w-3/4 rounded bg-navy/10" />
        <div className="h-2 w-full rounded bg-navy/10" />
        <div className="h-2 w-5/6 rounded bg-navy/10" />
        <div className="h-2 w-2/3 rounded bg-navy/10" />
      </div>
      <p className="mt-4 text-[12px] text-slate-500">Your reference code is in the top-right corner of the letter.</p>
    </motion.div>
  )
}

function StepTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div>
      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em]">{title}</h3>
      <p className="mt-1.5 text-slate-500">{sub}</p>
    </div>
  )
}

function Field({ label, children, error, hint, optional }: { label: string; children: ReactNode; error?: string; hint?: string; optional?: boolean }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-baseline justify-between text-[13.5px] font-semibold text-navy">
        {label}
        {optional && <span className="text-[12px] font-normal text-slate-500">Optional</span>}
        {hint && !optional && <span className="text-[12px] font-normal text-slate-500">{hint}</span>}
      </span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 block text-[13px] text-red-600">
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  )
}

function Choice({ active, onClick, title, sub, icon }: { active: boolean; onClick: () => void; title: string; sub: string; icon: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('relative flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition', active ? 'border-navy bg-navy/[0.03]' : 'border-navy/10 hover:border-navy/30')}
    >
      <div className={cn('grid h-11 w-11 place-items-center rounded-xl transition', active ? 'bg-navy text-white' : 'bg-paper text-navy')}>{icon}</div>
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-[13px] text-slate-500">{sub}</div>
      </div>
      {active && (
        <motion.div layoutId="choice-check" className="absolute top-3 right-3 grid h-5 w-5 place-items-center rounded-full bg-navy text-white">
          <Check size={12} strokeWidth={3} />
        </motion.div>
      )}
    </button>
  )
}

function Success({ data }: { data: Data }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[300px] flex-col items-center justify-center text-center">
      <div className="relative">
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute top-1/2 left-1/2 h-1.5 w-1.5 rounded-full bg-sage-2"
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: Math.cos((i / 12) * Math.PI * 2) * 70, y: Math.sin((i / 12) * Math.PI * 2) * 70, opacity: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: 'easeOut' }}
          />
        ))}
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="grid h-20 w-20 place-items-center rounded-full bg-navy text-white">
          <motion.svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.5 }} />
          </motion.svg>
        </motion.div>
      </div>
      <h3 className="mt-7 font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">You're all set, {data.name.trim().split(' ')[0] || 'friend'}.</h3>
      <p className="mt-3 max-w-md text-[16px] leading-relaxed text-slate-600">
        We got your response{data.code ? <> to letter <span className="font-semibold whitespace-nowrap text-navy">{data.code}</span></> : null}. We'll {data.contactPref.toLowerCase() === 'email' ? 'email' : data.contactPref.toLowerCase() === 'text' ? 'text' : 'call'} you shortly to confirm your offer and go over next steps.
      </p>
      <div className="mt-9 w-full max-w-md text-left">
        <div className="font-display text-[12px] font-semibold tracking-[0.2em] text-navy/45 uppercase">What happens next</div>
        <ol className="mt-3 divide-y divide-navy/10 border-y border-navy/10">
          {[
            ['We confirm your offer', 'We review your details and confirm the cash offer for your property.'],
            ['We reach out to you', 'A member of our family team contacts you to go over it and answer any questions.'],
            ['You pick the closing date', 'A title company handles the paperwork. We pay the closing costs, and you get paid at closing.'],
          ].map(([t, d], i) => (
            <motion.li key={t} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.12 }} className="flex gap-4 py-4">
              <span className="w-6 shrink-0 font-serif text-2xl leading-none text-navy/35 italic">{i + 1}</span>
              <span>
                <span className="block font-display text-[16px] font-semibold text-navy">{t}</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-slate-500">{d}</span>
              </span>
            </motion.li>
          ))}
        </ol>
        <p className="mt-6 text-center text-[14px] text-slate-500">
          Want to talk sooner? Call us at <a href={PHONE_TEL} className="font-semibold whitespace-nowrap text-navy underline underline-offset-4">{PHONE_DISPLAY}</a>
        </p>
      </div>
    </motion.div>
  )
}
