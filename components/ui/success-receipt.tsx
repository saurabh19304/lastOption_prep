'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Check, RotateCcw } from 'lucide-react'
import { CopyButton } from '@/components/ui/copy-button'

/** Shared success panel used by the contact form, feedback form and the
    in-app report popover. Springs in with a reference ID and copy button. */
export function SuccessReceipt({
  tag,
  title,
  description,
  reference,
  meta,
  onReset,
  resetLabel = 'Send another',
  compact = false,
}: {
  tag: string
  title: string
  description: string
  reference: string
  meta?: ReactNode
  onReset?: () => void
  resetLabel?: string
  compact?: boolean
}) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -6 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: 'spring', stiffness: 300, damping: 24, mass: 0.85 }
      }
      role="status"
      aria-live="polite"
      className={
        compact
          ? 'flex flex-col items-center px-1 py-3 text-center'
          : 'flex flex-col items-center px-2 py-8 text-center sm:py-12'
      }
    >
      <motion.span
        initial={reducedMotion ? false : { scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 420, damping: 18, delay: 0.04 }
        }
        className={
          compact
            ? 'inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary/35 bg-primary/12 text-primary'
            : 'inline-flex h-14 w-14 items-center justify-center rounded-full border border-primary/35 bg-primary/12 text-primary'
        }
      >
        <Check aria-hidden="true" className={compact ? 'h-5 w-5' : 'h-6 w-6'} />
      </motion.span>

      <p
        className={
          compact
            ? 'mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground'
            : 'text-kicker mt-5 text-muted-foreground'
        }
      >
        {tag}
      </p>
      <h2
        className={
          compact
            ? 'mt-1 font-display text-lg font-bold tracking-[-0.02em] text-foreground'
            : 'mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl'
        }
      >
        {title}
      </h2>
      <p
        className={
          compact
            ? 'mt-1 max-w-[17rem] text-xs leading-relaxed text-muted-foreground'
            : 'mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground'
        }
      >
        {description}
      </p>

      <div
        className={
          compact
            ? 'lo-receipt-ref mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed px-2.5 py-1.5'
            : 'lo-receipt-ref mt-6 inline-flex items-center gap-2.5 rounded-xl border border-dashed px-3.5 py-2.5'
        }
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Ref
        </span>
        <span
          className={
            compact
              ? 'font-mono text-xs font-semibold tracking-wide text-foreground'
              : 'num-tabular font-mono text-sm font-semibold tracking-wide text-foreground'
          }
        >
          {reference}
        </span>
        <CopyButton
          value={reference}
          iconOnly
          label={`Copy reference ${reference}`}
        />
      </div>

      {meta ? <div className="mt-4">{meta}</div> : null}

      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className={
            compact
              ? 'mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground'
              : 'mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
          }
        >
          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
          {resetLabel}
        </button>
      ) : null}
    </motion.div>
  )
}
