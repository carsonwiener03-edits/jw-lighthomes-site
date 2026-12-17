// 21st.dev · Aceternity "Hero Parallax" (adapted: plain img, brand header)
import { useRef, type ReactNode } from 'react'
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'

type Item = { title: string; thumbnail: string }

export const HeroParallax = ({ items, header }: { items: Item[]; header: ReactNode }) => {
  const rows = [items.slice(0, 5), items.slice(5, 10), items.slice(10, 15)]
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const spring = { stiffness: 300, damping: 30, bounce: 100 }
  const tx = useSpring(useTransform(scrollYProgress, [0, 1], [0, 900]), spring)
  const txr = useSpring(useTransform(scrollYProgress, [0, 1], [0, -900]), spring)
  const rotateX = useSpring(useTransform(scrollYProgress, [0, 0.2], [15, 0]), spring)
  const opacity = useSpring(useTransform(scrollYProgress, [0, 0.2], [0.2, 1]), spring)
  const rotateZ = useSpring(useTransform(scrollYProgress, [0, 0.2], [20, 0]), spring)
  const translateY = useSpring(useTransform(scrollYProgress, [0, 0.2], [-600, 380]), spring)
  return (
    <div ref={ref} className="relative flex h-[260vh] flex-col self-auto overflow-hidden py-32 antialiased [perspective:1000px] [transform-style:preserve-3d] md:h-[290vh]">
      <div className="relative top-0 left-0 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-28">{header}</div>
      <motion.div style={{ rotateX, rotateZ, translateY, opacity }}>
        <div className="mb-10 flex flex-row-reverse gap-6 md:mb-16 md:gap-12">{rows[0].map((p) => <Card key={p.thumbnail} item={p} translate={tx} />)}</div>
        <div className="mb-10 flex flex-row gap-6 md:mb-16 md:gap-12">{rows[1].map((p) => <Card key={p.thumbnail} item={p} translate={txr} />)}</div>
        <div className="flex flex-row-reverse gap-6 md:gap-12">{rows[2].map((p) => <Card key={p.thumbnail} item={p} translate={tx} />)}</div>
      </motion.div>
    </div>
  )
}

const Card = ({ item, translate }: { item: Item; translate: MotionValue<number> }) => (
  <motion.div style={{ x: translate }} whileHover={{ y: -20 }} className="group/product relative h-56 w-[20rem] shrink-0 overflow-hidden rounded-2xl md:h-80 md:w-[30rem]">
    <img src={item.thumbnail} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
    <div className="pointer-events-none absolute inset-0 bg-ink opacity-0 transition group-hover/product:opacity-70" />
    <h4 className="absolute bottom-4 left-4 font-display text-lg font-semibold text-white opacity-0 transition group-hover/product:opacity-100">{item.title}</h4>
  </motion.div>
)
