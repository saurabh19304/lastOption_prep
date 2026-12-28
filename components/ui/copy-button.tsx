'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Copy, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type CopyState = 'idle' | 'copied' | 'error'

async function copyText(value: string): Promise<boolean> {
  // Preferred: async Clipboard API (needs a secure context).
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Permission denied / insecure context — fall through to the legacy path.
  }

  // Fallback: hidden textarea + execCommand. Keeps the button usable on
  // plain HTTP dev hosts, older browsers and embedded webviews.
  try {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.setAttribute('readonly', '')
    textarea.setAttribute('aria-hidden', 'true')
    textarea.style.position = 'fixed'
    textarea.style.top = '0'
    textarea.style.left = '-9999px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    textarea.setSelectionRange(0, value.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function CopyButton({
  value,
  label,
  iconOnly = false,
  className,
}: {
  value: string
  /** Accessible label, e.g. "Copy hello@lastoption.in". */
  label?: string
  iconOnly?: boolean
  className?: string
}) {
  const [state, setState] = useState<CopyState>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const handleCopy = async () => {
    const ok = await copyText(value)
    setState(ok ? 'copied' : 'error')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), ok ? 1800 : 2600)
  }

  const icon =
    state === 'copied' ? (
      <Check aria-hidden="true" className="h-3.5 w-3.5" />
    ) : state === 'error' ? (
      <X aria-hidden="true" className="h-3.5 w-3.5" />
    ) : (
      <Copy aria-hidden="true" className="h-3.5 w-3.5" />
    )

  const text =
    state === 'copied' ? 'Copied ✓' : state === 'error' ? 'Retry' : 'Copy'

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-state={state}
      aria-label={
        label ??
        (state === 'copied'
          ? `Copied ${value} to clipboard`
          : `Copy ${value}`)
      }
      title={label ?? `Copy ${value}`}
      className={cn(
        'lo-copy-btn inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 font-mono text-[11px] font-medium',
        iconOnly && 'w-8 px-0',
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={iconOnly ? `${state}-icon` : state}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
          transition={{ duration: reducedMotion ? 0 : 0.14 }}
          className="inline-flex items-center gap-1.5"
        >
          {icon}
          {!iconOnly && <span>{text}</span>}
        </motion.span>
      </AnimatePresence>
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'copied'
          ? 'Copied to clipboard'
          : state === 'error'
            ? 'Copy failed — select the text and copy manually'
            : ''}
      </span>
    </button>
  )
}
