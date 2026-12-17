import { FadeIn } from './fx'

const homes = [
  { address: '826 Magnolia Court', place: 'Marco Island, FL', img: './projects/magnolia-55.webp', status: 'Sold', price: '$4,745,000' },
  { address: '983 Sun Drop Court', place: 'Marco Island, FL', img: './projects/sundrop-01.webp', status: 'Listed', price: '$13,400,000' },
]

export function Developments() {
  return (
    <section id="projects" className="bg-ink py-24 text-white sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 className="text-center font-display text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Homes we've built</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-8">
          {homes.map((h, i) => (
            <FadeIn key={h.address} delay={i * 0.1}>
              <figure>
                <div className="overflow-hidden rounded-xl">
                  <img src={h.img} alt={`${h.address}, ${h.place}`} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]" />
                </div>
                <figcaption className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <div className="font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{h.address}</div>
                    <div className="mt-1 text-mist">{h.place}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[13px] text-mist">{h.status}</div>
                    <div className="font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{h.price}</div>
                  </div>
                </figcaption>
              </figure>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
