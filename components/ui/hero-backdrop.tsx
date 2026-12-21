'use client'

import { cn } from '@/lib/utils'

interface HeroBackdropProps {
  className?: string
  /** Architectural dot/line grid (default) or subtle concentric watch-dial rings */
  variant?: 'grid' | 'watch-dial'
  /** Grid pulse animation duration in seconds (default: 6s) */
  pulseSpeed?: number
}

/**
 * Ultra-lightweight hero backdrop layer.
 * Non-interactive, GPU-composited, respects prefers-reduced-motion.
 */
export function HeroBackdrop({
  className,
  variant = 'grid',
  pulseSpeed = 6,
}: HeroBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 z-0 overflow-hidden', className)}
    >
      {variant === 'grid' && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.04) 1px, transparent 0),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px),
              linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(ellipse at center, black 50%, transparent 90%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 50%, transparent 90%)',
            animation: `gridPulse ${pulseSpeed}s ease-in-out infinite`,
          }}
        />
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
              <circle
                key={r}
                cx="200"
                cy="200"
                r={r}
                stroke="white"
                strokeWidth="1"
              />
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
