import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { FAQ, Footer, Founders } from './components/Sections'
import { HowItWorks } from './components/HowItWorks'
import { Developments } from './components/Developments'
import { IntakeForm } from './components/IntakeForm'
import { FormModal } from './components/FormModal'
import { MobileBar } from './components/MobileBar'
import { Privacy } from './components/Privacy'
const BuildScene = lazy(() => import('./components/BuildScene').then((m) => ({ default: m.BuildScene })))

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Nav />
      <main>
        <Hero />
        <HowItWorks />
        <IntakeForm />
        <Founders />
        <NearView fallback={<div className="h-[200vh] bg-ink md:h-[260vh]" />}>
          <Suspense fallback={<div className="h-[200vh] bg-ink md:h-[260vh]" />}>
            <BuildScene />
          </Suspense>
        </NearView>
        <Developments />
        <FAQ />
      </main>
      <Footer />
      <FormModal />
      <Privacy />
      <MobileBar />
    </MotionConfig>
  )
}

/** Renders children only once the placeholder is within ~2 screens, so heavy sections don't slow the first load. */
function NearView({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '200% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [near])
  return near ? <>{children}</> : <div ref={ref}>{fallback}</div>
}
