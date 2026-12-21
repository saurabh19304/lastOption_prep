'use client'

import { useRef, useCallback, type MouseEvent } from 'react'
import { cn } from '@/lib/utils'

interface SpotlightPillProps {
  children: React.ReactNode
  className?: string
  /** Whether to show the active border state */
  isActive?: boolean
}

/**
 * Pill with cursor-tracking radial spotlight hover effect.
 * Updates CSS custom properties directly on the DOM ref (zero React re-renders).
 */
export function SpotlightPill({
  children,
  className,
  isActive = false,
}: SpotlightPillProps) {
  const pillRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const pill = pillRef.current
    if (!pill) return

    const rect = pill.getBoundingClientRect()
    pill.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`)
    pill.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`)
  }, [])

  return (
    <div
      ref={pillRef}
      onMouseMove={handleMouseMove}
      className={cn(
        'group/pill relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-border/80 bg-surface/60 transition-[transform,background-color,border-color] duration-200 hover:bg-surface active:scale-[0.98]',
        isActive && 'border-primary/50',
        className,
      )}
      style={
        {
          '--mouse-x': '50%',
          '--mouse-y': '50%',
        } as React.CSSProperties
      }
    >
      {/* Inner radial spotlight fill */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-200 group-hover/pill:opacity-100"
        style={{
          background:
            'radial-gradient(120px circle at var(--mouse-x) var(--mouse-y), rgba(249, 115, 22, 0.14), transparent 70%)',
        }}
      />

      {/* Cursor-tracking border edge highlight */}
      <div
        aria-hidden="true"
        className="border-beam-ring pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-200 group-hover/pill:opacity-100"
        style={
          {
            '--beam-thickness': '1px',
            background:
              'radial-gradient(100px circle at var(--mouse-x) var(--mouse-y), rgba(255, 90, 54, 0.45), transparent 70%)',
          } as React.CSSProperties
        }
      />

      <div className="relative z-10 inline-flex items-center">{children}</div>
    </div>
  )
}
