import { cn } from '@/lib/utils'

export interface PrecisionTickMeterProps {
  /** Repeat frequency percentage from 0 to 100. */
  value: number
  className?: string
}

/**
 * Compact 10-tick mechanical vertical gauge for repeat probability.
 * Replaces bloated full-width progress bars across Study Mode.
 */
export function PrecisionTickMeter({
  value,
  className,
}: PrecisionTickMeterProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const filled = Math.round(clamped / 10)
  const isHigh = clamped >= 80

  return (
    <div
      aria-label={`${clamped}% repeat frequency`}
      className={cn('inline-flex items-center gap-2.5', className)}
    >
      <div className="flex items-center gap-[2.5px]" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, index) => {
          const active = index < filled
          return (
            <span
              key={index}
              className={cn(
                'h-3.5 w-[3px] rounded-[1px] transition-colors',
                active
                  ? isHigh
                    ? 'study-tick-high'
                    : 'bg-[var(--world-accent)]'
                  : 'bg-[var(--world-border-strong)]',
              )}
            />
          )
        })}
      </div>
      <div className="inline-flex items-baseline gap-1 font-mono text-[11px] tabular-nums">
        <span
          className={cn(
            'font-semibold',
            isHigh ? 'study-tick-high-text' : 'text-[var(--world-text)]',
          )}
        >
          {clamped}%
        </span>
        <span className="text-[var(--world-muted)]">repeat</span>
      </div>
    </div>
  )
}
