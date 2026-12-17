import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowRight, BadgeDollarSign, Banknote, Handshake, HeartHandshake, Home, Landmark,
  MapPinned, Plus, ShieldCheck, Sparkles, Users,
} from 'lucide-react'
import { FadeIn, LampBeam, Marquee, NumberTicker, RevealText, ShimmerButton, SpotlightCard } from './fx'
import { LogoMark } from './Logo'
import { cn } from '../lib/utils'

/* ───────────── Trust strip ───────────── */
export function TrustStrip() {
  const items = ['Fair cash offers', 'We cover closing costs', 'No realtor commissions', 'Inherited land welcome', 'Back taxes? We can help', 'Any size, any condition', 'Family owned & operated', 'Simple paperwork']
  return (
    <div className="relative border-y border-line bg-ink-2/60 py-5">
      <Marquee>
        {items.map((t) => (
          <span key={t} className="flex items-center gap-12 font-display text-[15px] font-medium tracking-wide whitespace-nowrap text-white/70">
            {t}
            <LogoMark className="h-5 w-5 text-white/30" beams={false} />
          </span>
        ))}
      </Marquee>
    </div>
  )
}

/* ───────────── Stats ───────────── */
export function Stats() {
  const stats = [
    { value: 1000, suffix: '+', label: 'Deals transacted', icon: Handshake },
    { value: 100000000, prefix: '$', suffix: '+', label: 'In offers made', icon: Banknote },
    { text: 'Thousands', label: 'Of landowners helped', icon: Users },
  ]
  return (
    <section className="relative overflow-hidden bg-ink py-24 sm:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(700px_300px_at_50%_0%,rgba(61,123,240,.18),transparent_70%)]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <RevealText as="h2" text="A track record you can stand on." className="font-display text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl" />
          <FadeIn delay={0.2}>
            <p className="mt-5 text-lg text-mist">We're not a call center or a faceless fund. We're a family business that has spent years buying, selling, and building on land.</p>
          </FadeIn>
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {stats.map((s, i) => (
            <FadeIn key={s.label} delay={i * 0.12}>
              <SpotlightCard className="h-full">
                <div className="flex h-full flex-col justify-between p-8">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white">
                    <s.icon size={22} />
                  </div>
                  <div className="mt-12">
                    <div className="whitespace-nowrap font-display text-[2.5rem] leading-none font-semibold tracking-[-0.04em] text-white sm:text-5xl md:text-[2.6rem] xl:text-[3.25rem]">
                      {'value' in s && s.value ? <NumberTicker value={s.value} prefix={'prefix' in s ? s.prefix : ''} suffix={s.suffix} /> : <span className="text-gradient">{s.text}</span>}
                    </div>
                    <div className="mt-3 text-[15px] text-mist">{s.label}</div>
                  </div>
                </div>
              </SpotlightCard>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────── Why sell to us (bento) ───────────── */
export function WhyUs() {
  return (
    <section id="why" className="relative overflow-hidden bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <span className="font-serif text-xl text-sage italic">Why landowners choose us</span>
          <RevealText as="h2" text="The straightforward way to sell land." className="mt-4 block font-display text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl" />
        </div>
        <div className="mt-14 grid auto-rows-[minmax(220px,auto)] gap-5 md:grid-cols-6">
          <FadeIn className="md:col-span-4">
            <SpotlightCard className="h-full">
              <div className="relative grid h-full items-end gap-8 overflow-hidden p-8 lg:grid-cols-[1fr_1.1fr]">
                <div className="relative">
                  <div className="mb-8 grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-white"><BadgeDollarSign size={20} /></div>
                  <h3 className="font-display text-2xl font-semibold text-white">We cover the closing costs</h3>
                  <p className="mt-3 text-mist">Title, escrow, recording, and the usual closing fees are on us. The number on your offer is the number you walk away with.</p>
                </div>
                <ClosingCostVisual />
              </div>
            </SpotlightCard>
          </FadeIn>
          <FadeIn className="md:col-span-2" delay={0.1}>
            <BentoCard icon={Banknote} title="Real cash offers" body="We buy with our own funds. No bank approvals, no financing falling through at the last minute." />
          </FadeIn>
          <FadeIn className="md:col-span-2" delay={0.05}>
            <BentoCard icon={Landmark} title="Any situation" body="Inherited land, back taxes, liens, landlocked lots, or land you've never seen. We've likely handled it." />
          </FadeIn>
          <FadeIn className="md:col-span-2" delay={0.1}>
            <BentoCard icon={ShieldCheck} title="Licensed title & escrow" body="Every deal closes through a licensed title company, so your money and your deed are protected." />
          </FadeIn>
          <FadeIn className="md:col-span-2" delay={0.15}>
            <BentoCard icon={HeartHandshake} title="Real people, family owned" body="You'll talk with our team directly, not a call center. We'll answer every question, as many times as you need." />
          </FadeIn>
        </div>
      </div>
    </section>
  )
}

function BentoCard({ icon: Icon, title, body }: { icon: typeof Banknote; title: string; body: string }) {
  return (
    <SpotlightCard className="h-full">
      <div className="flex h-full flex-col p-7">
        <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-white transition duration-500 group-hover:scale-110 group-hover:bg-white group-hover:text-navy">
          <Icon size={20} />
        </div>
        <h3 className="mt-8 font-display text-xl font-semibold text-white">{title}</h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-mist">{body}</p>
      </div>
    </SpotlightCard>
  )
}

function ClosingCostVisual() {
  const rows = [
    ['Title insurance', 'Covered'],
    ['Escrow fees', 'Covered'],
    ['Recording fees', 'Covered'],
    ['Realtor commission', '$0'],
  ]
  return (
    <div className="w-full rounded-2xl border border-white/10 bg-ink/70 p-4 backdrop-blur">
      <div className="mb-3 flex items-center justify-between text-[12px] tracking-[0.16em] text-mist uppercase">
        <span>Settlement statement</span>
        <Sparkles size={14} />
      </div>
      {rows.map(([k, v], i) => (
        <motion.div
          key={k}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + i * 0.15 }}
          className="flex items-center justify-between border-b border-white/5 py-2.5 text-[14px] last:border-0"
        >
          <span className="text-white/80">{k}</span>
          <span className="relative font-semibold text-sage">
            <motion.span
              className="absolute top-1/2 -left-14 h-px bg-white/40"
              initial={{ width: 0 }}
              whileInView={{ width: 44 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 + i * 0.15, duration: 0.5 }}
            />
            {v}
          </span>
        </motion.div>
      ))}
      <div className="mt-2 flex items-center justify-between rounded-xl bg-white px-3 py-2.5 text-navy">
        <span className="text-[13px] font-semibold">You pay at closing</span>
        <span className="font-display text-lg font-bold">$0</span>
      </div>
    </div>
  )
}

/* ───────────── Developments (light) ───────────── */
const projects = [
  { address: '826 Magnolia Court', tag: 'Residential development', blurb: 'From raw land to a finished home, developed by the JW Lighthomes team.', hue: 'from-[#0b2257] via-[#1f4fb8] to-[#9fb99a]' },
  { address: '983 Sun Drop Court', tag: 'Residential development', blurb: 'An overlooked parcel turned into a place a family now calls home.', hue: 'from-[#071636] via-[#173f9a] to-[#c9dcff]' },
]

export function Projects() {
  return (
    <section id="projects-old" className="relative overflow-hidden bg-white py-24 text-navy sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-serif text-xl text-sage-2 italic">Our developments</span>
            <RevealText as="h2" text="We don't just buy land. We build on it." className="mt-4 block font-display text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" />
          </div>
          <FadeIn><p className="max-w-sm text-slate-600">Beyond buying parcels, JW Lighthomes develops homes. A few of our recent projects:</p></FadeIn>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {projects.map((p, i) => (
            <FadeIn key={p.address} delay={i * 0.12}>
              <ProjectCard {...p} index={i} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProjectCard({ address, tag, blurb, hue, index }: (typeof projects)[number] & { index: number }) {
  return (
    <motion.article whileHover="hover" className="group relative overflow-hidden rounded-[2rem] border border-navy/10 bg-paper">
      <div className={cn('relative aspect-[4/3] overflow-hidden bg-gradient-to-br', hue)}>
        {/* stylized "photo placeholder": dusk sky, rolling land, home silhouette */}
        <motion.svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" variants={{ hover: { scale: 1.06 } }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
          <circle cx={index ? 300 : 90} cy="90" r="34" fill="#fff" opacity=".18" />
          <path d="M0 210 C 80 180 160 190 240 175 C 310 162 360 170 400 160 V300 H0Z" fill="#fff" opacity=".12" />
          <path d="M0 240 C 90 215 200 225 400 205 V300 H0Z" fill="#061331" opacity=".55" />
          <g transform={`translate(${index ? 110 : 210} 168)`} fill="#061331">
            <path d="M0 40 L40 8 L80 40 V78 H0Z" />
            <path d="M80 50 L105 32 L130 50 V78 H80Z" opacity=".9" />
            <rect x="30" y="50" width="14" height="14" fill="#ffe7a8" opacity=".9" />
            <rect x="94" y="56" width="10" height="10" fill="#ffe7a8" opacity=".75" />
          </g>
          {Array.from({ length: 9 }).map((_, k) => (
            <line key={k} x1={k * 50} y1="300" x2={200 + (k - 4) * 12} y2="232" stroke="#fff" strokeOpacity=".08" />
          ))}
        </motion.svg>
        <div className="absolute top-5 left-5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[12px] font-medium text-white backdrop-blur">{tag}</div>
        <div className="absolute top-5 right-5 grid h-10 w-10 place-items-center rounded-full bg-white text-navy opacity-0 transition duration-500 group-hover:opacity-100">
          <ArrowRight size={18} className="-rotate-45" />
        </div>
      </div>
      <div className="flex items-start justify-between gap-6 p-7">
        <div>
          <div className="flex items-center gap-2 text-[13px] text-slate-500"><MapPinned size={15} /> JW Lighthomes development</div>
          <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em]">{address}</h3>
          <p className="mt-2 max-w-md text-slate-600">{blurb}</p>
        </div>
        <Home className="mt-1 shrink-0 text-navy/30" />
      </div>
    </motion.article>
  )
}

/* ───────────── Founders ───────────── */
export function Founders() {
  const founders = [
    { name: 'Jackson Wiener', role: 'Co-founder', photo: './jackson.webp', initials: 'JW', bio: 'Jackson has been in real estate for over 10 years. He leads the building side of JW Lighthomes, with more than $18 million in luxury waterfront homes built on Marco Island, and has helped close over 1,000 deals for thousands of happy landowners.' },
    { name: 'Carson Wiener', role: 'Co-founder', photo: './carson.webp', initials: 'CW', bio: 'Carson has been in real estate for over 5 years. He works one-on-one with every seller, so your offer is clear, fair and fast. Together with Jackson he has made over $100 million in offers, closed 1,000+ deals and helped thousands of happy landowners.' },
  ]
  return (
    <section id="founders" className="relative overflow-hidden bg-ink py-24 sm:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(800px_400px_at_80%_20%,rgba(61,123,240,.16),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div>
          <span className="font-serif text-xl text-sage italic">Meet the founders</span>
          <RevealText as="h2" text="A family name on every deal." className="mt-4 block font-display text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl" />
          <FadeIn delay={0.2}>
            <p className="mt-6 max-w-md text-lg text-mist">
              JW Lighthomes is family owned and run by brothers Jackson and Carson Wiener. When you work with us, you're working with the people whose name is on the company. Away from deals, they help kids with cancer through Piper’s Kids in West Palm Beach, Florida.
            </p>
          </FadeIn>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {founders.map((f, i) => (
            <FadeIn key={f.name} delay={i * 0.15}>
              <SpotlightCard className="h-full">
                <div className="p-7">
                  {f.photo && <img src={f.photo} alt={f.name} loading="lazy" className="mb-6 aspect-[4/5] w-full rounded-2xl object-cover object-top" />}
                  <h3 className="font-display text-xl font-semibold text-white">{f.name}</h3>
                  <div className="text-[13px] font-medium tracking-[0.14em] text-sage uppercase">{f.role}</div>
                  <p className="mt-3 text-[15px] leading-relaxed text-mist">{f.bio}</p>
                </div>
              </SpotlightCard>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────── FAQ (light) ───────────── */
const faqs = [
  ['Why did I get a letter from you?', 'We research properties in the areas we buy in and reach out directly to owners. Your letter includes a reference code that tells us which property it was about, so we can get you an offer faster.'],
  ['Is the offer really cash?', 'Yes. We buy with our own funds, so there are no lender approvals or financing contingencies holding up the closing.'],
  ['Who pays the closing costs?', 'We do. Standard closing costs like title, escrow, and recording fees are covered by JW Lighthomes.'],
  ['Am I obligated to accept?', 'Not at all. Our offers are free and come with no obligation. Take your time, ask questions, and decide what is right for you.'],
  ['What kinds of property do you buy?', 'Vacant lots, waterfront lots, and houses, including older homes that need a lot of work. Any size, any condition. If you own it, we are happy to make an offer.'],
  ['What if the property was inherited or has back taxes?', 'That is very common, and we handle it regularly. Tell us about the situation in the form and we will explain your options.'],
  ['How long does closing take?', 'It depends on the title company and the county, but we move as quickly as the paperwork allows, and you can choose a later date if you prefer.'],
]

export function FAQ() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section id="faq" className="bg-paper py-24 text-navy sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <span className="font-serif text-xl text-sage-2 italic">Questions</span>
          <RevealText as="h2" text="Answers, up front." className="mt-4 block font-display text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" />
          <FadeIn delay={0.2}><p className="mt-5 max-w-sm text-lg text-slate-600">Still unsure? Fill out the form and we'll reach out to talk it through, no strings attached.</p></FadeIn>
        </div>
        <div className="divide-y divide-navy/10 rounded-3xl border border-navy/10 bg-white px-2 shadow-[0_20px_60px_-40px_rgba(11,34,87,.5)]">
          {faqs.map(([q, a], i) => (
            <div key={q}>
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 px-5 py-5 text-left">
                <span className="font-display text-[17px] font-semibold">{q}</span>
                <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy/5">
                  <Plus size={16} />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }} className="overflow-hidden">
                    <p className="px-5 pb-6 leading-relaxed text-slate-600">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────── Final CTA + Footer ───────────── */
export function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-ink pt-56 pb-32">
      <LampBeam />
      <div className="relative z-30 mx-auto max-w-3xl px-5 text-center">
        <RevealText as="h2" text="Ready to see what your land is worth?" className="block font-display text-4xl font-semibold tracking-[-0.03em] text-white sm:text-6xl" />
        <FadeIn delay={0.2}>
          <p className="mx-auto mt-5 max-w-xl text-lg text-mist">Get a no-obligation cash offer. We cover the closing costs.</p>
          <div className="mt-9 flex justify-center"><ShimmerButton href="#respond">Get my cash offer <ArrowRight size={17} /></ShimmerButton></div>
        </FadeIn>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-ink pt-14 pb-28 md:pb-14">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs text-white">
          <img src="./logo.png" alt="JW Lighthomes" className="h-12 w-auto" />
          <p className="mt-5 text-[14px] leading-relaxed text-mist">Family owned buyers of lots, land, and homes, and home developers. Fair cash offers, closing costs covered.</p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-[14px] sm:grid-cols-3">
          <div>
            <div className="mb-3 font-semibold text-white">Company</div>
            <ul className="space-y-2 text-mist">
              <li><a className="hover:text-white" href="#how">How it works</a></li>
              <li><a className="hover:text-white" href="#projects">Our homes</a></li>
              <li><a className="hover:text-white" href="#founders">About us</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-3 font-semibold text-white">Sellers</div>
            <ul className="space-y-2 text-mist">
              <li><a className="hover:text-white" href="#respond">Respond to a letter</a></li>
              <li><a className="hover:text-white" href="#respond">Get a cash offer</a></li>
              <li><a className="hover:text-white" href="#faq">Questions</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-3 font-semibold text-white">Contact</div>
            <ul className="space-y-2 text-mist">
              <li><a href="tel:+15612212562" className="hover:text-white">(561) 221-2562</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl flex-col justify-between gap-3 border-t border-line px-5 pt-6 text-[12.5px] text-mist sm:flex-row sm:px-8">
        <span>© {new Date().getFullYear()} JW Lighthomes LLC. All rights reserved. <button type="button" onClick={() => window.dispatchEvent(new Event('jw:open-privacy'))} className="ml-2 underline hover:text-white">Privacy policy</button></span>
        <span>JW Lighthomes buys property directly and is not a real estate brokerage.</span>
      </div>
    </footer>
  )
}
