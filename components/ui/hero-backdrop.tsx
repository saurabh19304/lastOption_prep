'use client'

import { cn } from '@/lib/utils'

interface HeroBackdropProps {
  className?: string
  /** Subtle dots + rare faint coral beams (default) or watch-dial rings */
  variant?: 'grid' | 'watch-dial'
}

/**
 * Ultra-lightweight hero backdrop: quiet dot field, rare faint coral line beams,
 * and a soft edge vignette. Zero box-grid lines, zero hover clutter, zero JS state.
 */
export function HeroBackdrop({
  className,
  variant = 'grid',
}: HeroBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 z-0 overflow-hidden', className)}
    >
      {variant === 'grid' && (
        <>
          {/* Quiet subtle dot field (no box grid lines) */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.06) 1px, transparent 0)',
              backgroundSize: '40px 40px',
              maskImage: 'radial-gradient(ellipse at center, black 45%, transparent 88%)',
              WebkitMaskImage: 'radial-gradient(ellipse at center, black 45%, transparent 88%)',
            }}
          />

          {/* Rare faint coral line beams */}
          <div
            className="absolute left-0 top-[240px] h-px w-48 bg-gradient-to-r from-transparent via-[#FF5A36]/55 to-transparent"
            style={{ animation: 'grid-beam-x 9s linear infinite' }}
          />
          <div
            className="absolute left-0 top-[520px] h-px w-40 bg-gradient-to-r from-transparent via-[#F97316]/40 to-transparent"
            style={{ animation: 'grid-beam-x 13s linear 4s infinite' }}
          />
          <div
            className="absolute left-[28%] top-0 h-44 w-px bg-gradient-to-b from-transparent via-[#FF5A36]/45 to-transparent"
            style={{ animation: 'grid-beam-y 11s linear 2s infinite' }}
          />
        </>
      )}

      {variant === 'watch-dial' && (
        <div
          className="absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 opacity-[0.07]"
          style={{
            maskImage: 'radial-gradient(circle at center, black 45%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(circle at center, black 45%, transparent 75%)',
          }}
        >
          <svg
            viewBox="0 0 400 400"
            fill="none"
            className="h-full w-full"
            style={{ animation: 'rotateSlow 120s linear infinite' }}
          >
            {[110, 150, 190].map((r) => (
              <circle key={r} cx="200" cy="200" r={r} stroke="white" strokeWidth="1" />
            ))}
          </svg>
        </div>
      )}

      {/* Subtle radial vignette at edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 45%, rgba(0, 0, 0, 0.35) 100%)',
        }}
      />
    </div>
  )
}
