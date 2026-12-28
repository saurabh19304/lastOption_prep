'use client'

import { cn } from '@/lib/utils'

interface BorderBeamProps {
  className?: string
  children: React.ReactNode
  /** Beam thickness in pixels (default: 1.5px) */
  thickness?: number
  /** Full perimeter orbit duration in seconds (default: 14s) */
  duration?: number
  /** Glow orb diameter in pixels (default: 110px) */
  size?: number
}

/**
 * Calm dual-orb Border Beam traveling slowly around all 4 sides and rounded corners
 * using CSS offset-path + mask-composite. Zero React state, zero layout shift.
 */
export function BorderBeam({
  className,
  children,
  thickness = 1.5,
  duration = 14,
  size = 110,
}: BorderBeamProps) {
  const coreOrb =
    'radial-gradient(circle, rgba(255, 182, 148, 0.75) 0%, rgba(255, 90, 54, 0.48) 38%, rgba(249, 115, 22, 0.16) 65%, transparent 78%)'
  const bloomOrb =
    'radial-gradient(circle, rgba(255, 122, 69, 0.38) 0%, rgba(255, 90, 54, 0.16) 45%, transparent 75%)'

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

      {/* Faint coral perimeter edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-xl ring-1 ring-inset ring-[#FF5A36]/20 transition-colors duration-300 group-focus-within:ring-[#FF5A36]/40"
      />

      {/* Subtle dual orbs masked strictly to the 1.5px border ring across all 4 sides */}
      <div
        aria-hidden="true"
        className="border-beam-ring pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-xl opacity-85"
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

      {/* Very soft outer glow halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[5px] -z-10 overflow-hidden rounded-[17px] opacity-25 blur-[12px] transition-opacity duration-300 group-hover:opacity-40 group-focus-within:opacity-50"
      >
        <div
          className="border-beam-comet absolute left-0 top-0"
          style={{
            width: `${size * 1.05}px`,
            height: `${size * 1.05}px`,
            background: bloomOrb,
          }}
        />
        <div
          className="border-beam-comet absolute left-0 top-0"
          style={{
            width: `${size * 1.05}px`,
            height: `${size * 1.05}px`,
            background: bloomOrb,
            animationDelay: `-${duration / 2}s`,
          }}
        />
      </div>
    </div>
  )
}
