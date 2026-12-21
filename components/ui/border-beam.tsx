'use client'

import { cn } from '@/lib/utils'

interface BorderBeamProps {
  className?: string
  children: React.ReactNode
  /** Beam thickness in pixels (default: 1.5px) */
  thickness?: number
  /** Full perimeter orbit duration in seconds (default: 7s) */
  duration?: number
  /** Glow orb diameter in pixels (default: 120px) */
  size?: number
}

/**
 * Dual-orb Border Beam traveling smoothly around all 4 sides and rounded corners
 * using CSS offset-path + mask-composite.
 * Using a square radial orb guarantees zero clipping or thinning on vertical side borders.
 */
export function BorderBeam({
  className,
  children,
  thickness = 1.5,
  duration = 7,
  size = 120,
}: BorderBeamProps) {
  const coreOrb =
    'radial-gradient(circle, #FFF4EF 0%, #FF9B6B 22%, #FF5A36 48%, rgba(255, 90, 54, 0.25) 68%, transparent 78%)'
  const bloomOrb =
    'radial-gradient(circle, rgba(255, 209, 189, 0.9) 0%, rgba(255, 122, 69, 0.55) 32%, rgba(255, 90, 54, 0.2) 60%, transparent 78%)'

  return (
    <div
      className={cn('group relative isolate rounded-xl', className)}
      style={
        {
          '--beam-thickness': `${thickness}px`,
          '--beam-duration': `${duration}s`,
          '--beam-radius': '0.75rem',
        } as React.CSSProperties
      }
    >
      {children}

      {/* Soft faint coral perimeter edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-xl ring-1 ring-inset ring-[#FF5A36]/30 transition-colors duration-300 group-focus-within:ring-[#FF5A36]/55"
      />

      {/* Crisp dual orbs masked strictly to the 1.5px border ring across all 4 sides */}
      <div
        aria-hidden="true"
        className="border-beam-ring pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-xl"
      >
        <div
          className="border-beam-comet absolute left-0 top-0"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            background: coreOrb,
          }}
        />
        <div
          className="border-beam-comet absolute left-0 top-0"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            background: coreOrb,
            animationDelay: `-${duration / 2}s`,
          }}
        />
      </div>

      {/* Matching soft outer glow halo trailing around all 4 sides */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[6px] -z-10 overflow-hidden rounded-[18px] opacity-60 blur-[12px] transition-opacity duration-300 group-hover:opacity-80 group-focus-within:opacity-95"
      >
        <div
          className="border-beam-comet absolute left-0 top-0"
          style={{
            width: `${size * 1.1}px`,
            height: `${size * 1.1}px`,
            background: bloomOrb,
          }}
        />
        <div
          className="border-beam-comet absolute left-0 top-0"
          style={{
            width: `${size * 1.1}px`,
            height: `${size * 1.1}px`,
            background: bloomOrb,
            animationDelay: `-${duration / 2}s`,
          }}
        />
      </div>
    </div>
  )
}
