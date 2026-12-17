import { useId } from 'react'
import { cn } from '../lib/utils'

/** Modernized JW Lighthomes mark: geometric lighthouse, twin light beams,
 *  and a single horizon swoosh that echoes the original logo's wave.
 *  Uses currentColor so it works white-on-navy and navy-on-white. */
export function LogoMark({ className, beams = true, animated = false }: { className?: string; beams?: boolean; animated?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 64 64" className={cn('h-10 w-10', className)} fill="none" aria-hidden>
      <defs>
        <linearGradient id={`bl-${id}`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity=".85" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`br-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity=".85" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {beams && (
        <g className={animated ? 'origin-[32px_19px] animate-[beam_4s_ease-in-out_infinite]' : undefined}>
          <path d="M28 19 L4 13 L4 25 Z" fill={`url(#bl-${id})`} />
          <path d="M36 19 L60 13 L60 25 Z" fill={`url(#br-${id})`} />
        </g>
      )}
      {/* cap + finial */}
      <path d="M32 6 V9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M26 15 L32 9.5 L38 15 Z" fill="currentColor" />
      {/* lantern room */}
      <rect x="27.5" y="15.5" width="9" height="7" rx="1" stroke="currentColor" strokeWidth="1.8" />
      <rect x="30.6" y="17.4" width="2.8" height="3.2" rx=".6" fill="currentColor" />
      {/* gallery */}
      <path d="M25.5 23.5 H38.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      {/* tower with negative-space band */}
      <path d="M27.6 26 H36.4 L37.4 33 H26.6 Z" fill="currentColor" />
      <path d="M26.3 36 H37.7 L39 46 H25 Z" fill="currentColor" />
      {/* horizon swoosh (modern take on the original waves) */}
      <path d="M8 50.5 C 20 45.5, 33 45.5, 44 48.5 C 50 50, 54 49.5, 57 47.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M14 55.5 C 26 52, 38 52, 50 54.5" stroke="currentColor" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark({ className, sub = true }: { className?: string; sub?: boolean }) {
  return (
    <span className={cn('font-display leading-none', className)}>
      <span className="block whitespace-nowrap text-[15px] tracking-[0.2em]">
        <span className="font-extrabold">JW</span> <span className="font-medium">LIGHTHOMES</span>
      </span>
      {sub && <span className="mt-1.5 block text-[9.5px] font-medium tracking-[0.26em] opacity-60">FAMILY OWNED · LAND &amp; HOMES</span>}
    </span>
  )
}

export function Logo({ className }: { className?: string }) {
  // Original JW Lighthomes logo (temporary until the new version is supplied)
  return (
    <a href="#top" className={cn('group flex items-center', className)} aria-label="JW Lighthomes home">
      <img src="./logo.png" alt="JW Lighthomes" className="h-11 w-auto transition-transform duration-500 group-hover:scale-[1.03] sm:h-14" />
    </a>
  )
}
