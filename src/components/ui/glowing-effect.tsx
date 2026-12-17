// 21st.dev · Aceternity "Glowing Effect" (recolored to JW navy / sage / cream)
import { memo, useCallback, useEffect, useRef } from 'react'
import { animate } from 'motion/react'
import { cn } from '../../lib/utils'

interface Props { blur?: number; inactiveZone?: number; proximity?: number; spread?: number; glow?: boolean; className?: string; disabled?: boolean; movementDuration?: number; borderWidth?: number }

export const GlowingEffect = memo(({ blur = 0, inactiveZone = 0.7, proximity = 0, spread = 20, glow = false, className, movementDuration = 2, borderWidth = 1, disabled = false }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const last = useRef({ x: 0, y: 0 })
  const raf = useRef(0)
  const handleMove = useCallback((e?: PointerEvent | { x: number; y: number }) => {
    if (!containerRef.current) return
    if (raf.current) cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      const el = containerRef.current
      if (!el) return
      const { left, top, width, height } = el.getBoundingClientRect()
      const mx = e?.x ?? last.current.x
      const my = e?.y ?? last.current.y
      if (e) last.current = { x: mx, y: my }
      const c = [left + width * 0.5, top + height * 0.5]
      if (Math.hypot(mx - c[0], my - c[1]) < 0.5 * Math.min(width, height) * inactiveZone) { el.style.setProperty('--active', '0'); return }
      const active = mx > left - proximity && mx < left + width + proximity && my > top - proximity && my < top + height + proximity
      el.style.setProperty('--active', active ? '1' : '0')
      if (!active) return
      const cur = parseFloat(el.style.getPropertyValue('--start')) || 0
      const target = (180 * Math.atan2(my - c[1], mx - c[0])) / Math.PI + 90
      const diff = ((target - cur + 180) % 360) - 180
      animate(cur, cur + diff, { duration: movementDuration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => el.style.setProperty('--start', String(v)) })
    })
  }, [inactiveZone, proximity, movementDuration])
  useEffect(() => {
    if (disabled) return
    const onScroll = () => handleMove()
    const onMove = (e: PointerEvent) => handleMove(e)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.body.addEventListener('pointermove', onMove, { passive: true })
    return () => { if (raf.current) cancelAnimationFrame(raf.current); window.removeEventListener('scroll', onScroll); document.body.removeEventListener('pointermove', onMove) }
  }, [handleMove, disabled])
  return (
    <>
      <div className={cn('pointer-events-none absolute -inset-px hidden rounded-[inherit] border opacity-0 transition-opacity', glow && 'opacity-100', disabled && '!block')} />
      <div
        ref={containerRef}
        style={{
          '--blur': `${blur}px`, '--spread': spread, '--start': '0', '--active': '0', '--gw': `${borderWidth}px`, '--rt': '5',
          '--gradient': `radial-gradient(circle, #f4efe8 10%, #f4efe800 20%),
            radial-gradient(circle at 40% 40%, #9fb99a 5%, #9fb99a00 15%),
            radial-gradient(circle at 60% 60%, #ffffff 10%, #ffffff00 20%),
            radial-gradient(circle at 40% 60%, #6f8fd6 10%, #6f8fd600 20%),
            repeating-conic-gradient(from 236.84deg at 50% 50%, #f4efe8 0%, #9fb99a calc(25% / var(--rt)), #ffffff calc(50% / var(--rt)), #6f8fd6 calc(75% / var(--rt)), #f4efe8 calc(100% / var(--rt)))`,
        } as React.CSSProperties}
        className={cn('pointer-events-none absolute inset-0 rounded-[inherit] opacity-100 transition-opacity', glow && 'opacity-100', blur > 0 && 'blur-[var(--blur)]', className, disabled && '!hidden')}
      >
        <div
          className={cn(
            'glow rounded-[inherit]',
            'after:absolute after:inset-[calc(-1*var(--gw))] after:rounded-[inherit] after:content-[""]',
            'after:[border:var(--gw)_solid_transparent]',
            'after:[background:var(--gradient)] after:[background-attachment:fixed]',
            'after:opacity-[var(--active)] after:transition-opacity after:duration-300',
            'after:[mask-clip:padding-box,border-box] after:[mask-composite:intersect]',
            'after:[mask-image:linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]',
          )}
        />
      </div>
    </>
  )
})
GlowingEffect.displayName = 'GlowingEffect'
