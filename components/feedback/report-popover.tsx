'use client'

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AlertCircle, Flag, Loader2, Send, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { detectDeviceLabel } from '@/lib/device'
import {
  feedbackSchema,
  getFieldErrors,
  type FeedbackCategory,
  type FeedbackSource,
} from '@/lib/validation'
import { SuccessReceipt } from '@/components/ui/success-receipt'

const COMPACT_CATEGORIES: {
  value: FeedbackCategory
  label: string
  placeholder: string
}[] = [
  {
    value: 'wrong-answer',
    label: 'Wrong answer',
    placeholder: 'What looks wrong — the answer, a tag, or the repeat count?',
  },
  {
    value: 'missing-pyq',
    label: 'Missing paper',
    placeholder: 'Which paper or subject is missing? (e.g. Dec 2024)',
  },
  {
    value: 'bug',
    label: 'Bug / Glitch',
    placeholder: 'What happened when you tapped?',
  },
  {
    value: 'feature',
    label: 'Idea',
    placeholder: 'What would make this question easier to study?',
  },
]

export interface ReportPopoverProps {
  subjectCode: string
  subjectTitle?: string
  questionId: string
  questionUnit?: number
  questionText?: string
  source: Extract<FeedbackSource, 'study' | 'panic'>
  align?: 'left' | 'right'
  className?: string
}

/* Quiet "Report error" trigger used in Study Mode and Panic Mode. Opens a
   compact obsidian popover anchored to the trigger, pre-fills the subject
   code and question ID, and posts to /api/feedback without navigating. */
export function ReportPopover({
  subjectCode,
  subjectTitle,
  questionId,
  questionUnit,
  questionText,
  source,
  align = 'right',
  className,
}: ReportPopoverProps) {
  const reducedMotion = useReducedMotion()
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [open, setOpen] = useState(false)
  /* Which side of the trigger the popover opens on. Flipped at open time so
     a trigger near the top of the viewport never pushes the panel off-screen. */
  const [placement, setPlacement] = useState<'top' | 'bottom'>('top')
  const [category, setCategory] = useState<FeedbackCategory>('wrong-answer')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle')
  const [reference, setReference] = useState<string | null>(null)
  const [topError, setTopError] = useState<string | null>(null)

  const activeCategory =
    COMPACT_CATEGORIES.find((item) => item.value === category) ??
    COMPACT_CATEGORIES[0]

  const close = () => setOpen(false)

  const openPopover = () => {
    // Pick the side with enough room for the panel (≈360px, plus margin).
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect) {
      const needed = 372
      const spaceAbove = rect.top
      const spaceBelow = window.innerHeight - rect.bottom
      setPlacement(
        spaceAbove >= needed || spaceAbove >= spaceBelow ? 'top' : 'bottom',
      )
    }

    // Fresh slate for every report so a previous receipt never leaks in.
    setCategory('wrong-answer')
    setMessage('')
    setErrors({})
    setStatus('idle')
    setReference(null)
    setTopError(null)
    setOpen(true)
  }

  const toggle = () => {
    if (open) close()
    else openPopover()
  }

  // Escape + outside click close the popover.
  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Move focus into the textarea when the form first appears.
  useEffect(() => {
    if (open && status === 'idle') {
      const frame = requestAnimationFrame(() => textareaRef.current?.focus())
      return () => cancelAnimationFrame(frame)
    }
  }, [open, status])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'submitting') return

    const payload = {
      category,
      message,
      subjectCode,
      subjectTitle: subjectTitle ?? '',
      questionId,
      questionText: questionText ? questionText.slice(0, 500) : '',
      device: category === 'bug' ? detectDeviceLabel() : '',
      source,
    }

    const parsed = feedbackSchema.safeParse(payload)
    if (!parsed.success) {
      const fieldErrors = getFieldErrors(parsed.error)
      setErrors(fieldErrors)
      setTopError(null)
      if (fieldErrors.message) textareaRef.current?.focus()
      else if (fieldErrors._form) setTopError(fieldErrors._form)
      return
    }

    setErrors({})
    setTopError(null)
    setStatus('submitting')

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await response.json().catch(() => null)) as
        | {
            ok?: boolean
            reference?: string
            error?: string
            fieldErrors?: Record<string, string>
          }
        | null

      if (!response.ok || !data?.ok || !data.reference) {
        if (data?.fieldErrors) setErrors(data.fieldErrors)
        setTopError(
          data?.fieldErrors?.message ??
            data?.error ??
            'Could not send that just now. Try again in a moment.',
        )
        setStatus('error')
        return
      }

      setReference(data.reference)
      setStatus('success')
    } catch {
      setTopError(
        'Network hiccup — try again, or open the full feedback page from the footer.',
      )
      setStatus('error')
    }
  }

  const submitting = status === 'submitting'

  return (
    <div ref={rootRef} className={cn('relative inline-flex', className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={panelId}
        className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <Flag aria-hidden="true" className="h-3 w-3" />
        Report error
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="report-popover"
            id={panelId}
            role="dialog"
            aria-label="Report an error on this question"
            layout={!reducedMotion}
            initial={
              reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 6 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 4 }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }
            }
            style={{
              transformOrigin:
                placement === 'top'
                  ? align === 'left'
                    ? '0% 100%'
                    : '100% 100%'
                  : align === 'left'
                    ? '0% 0%'
                    : '100% 0%',
            }}
            className={cn(
              'lo-report-popover fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[80] max-h-[85svh] overflow-y-auto rounded-2xl p-4 text-left sm:absolute sm:inset-x-auto sm:bottom-auto sm:z-50 sm:max-h-none sm:w-[21rem] sm:overflow-visible',
              placement === 'top'
                ? 'sm:bottom-[calc(100%+10px)]'
                : 'sm:top-[calc(100%+10px)]',
              align === 'left' ? 'sm:left-0' : 'sm:right-0',
            )}
          >
            {/* Header is always visible so the close affordance never moves */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  Quick report
                </p>
                <p className="mt-0.5 font-display text-sm font-semibold tracking-[-0.01em] text-foreground">
                  Report an error
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  close()
                  triggerRef.current?.focus()
                }}
                aria-label="Close report form"
                className="-mr-1 -mt-1 inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Pre-filled context chips */}
            {status !== 'success' ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                <span className="rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">
                  {subjectCode}
                </span>
                <span
                  title={questionId}
                  className="max-w-[11rem] truncate rounded-md border border-border px-1.5 py-0.5 text-muted-foreground"
                >
                  Q · {questionId}
                </span>
                {typeof questionUnit === 'number' ? (
                  <span className="rounded-md border border-border px-1.5 py-0.5 text-muted-foreground">
                    Unit {questionUnit}
                  </span>
                ) : null}
              </div>
            ) : null}

            <AnimatePresence mode="wait" initial={false}>
              {status === 'success' && reference ? (
                <SuccessReceipt
                  key="receipt"
                  compact
                  tag="Report logged"
                  title="Thanks — noted."
                  description="We read every report and fix confirmed issues in the next data pass."
                  reference={reference}
                />
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  onSubmit={handleSubmit}
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.14 }}
                >
                  <div
                    role="radiogroup"
                    aria-label="Kind of report"
                    className="mt-3 grid grid-cols-2 gap-1.5"
                  >
                    {COMPACT_CATEGORIES.map((item) => {
                      const selected = category === item.value
                      return (
                        <button
                          key={item.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={submitting}
                          onClick={() => {
                            setCategory(item.value)
                            setErrors((prev) => {
                              if (!prev.category && !prev.message) return prev
                              const next = { ...prev }
                              delete next.category
                              delete next._form
                              return next
                            })
                            if (topError) setTopError(null)
                          }}
                          className={cn(
                            'rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors disabled:opacity-60',
                            selected
                              ? 'border-primary/60 bg-primary/12 text-foreground'
                              : 'border-border bg-background/30 text-muted-foreground hover:border-primary/35 hover:text-foreground',
                          )}
                        >
                          {item.label}
                        </button>
                      )
                    })}
                  </div>

                  <label htmlFor={`${panelId}-message`} className="sr-only">
                    What went wrong?
                  </label>
                  <textarea
                    id={`${panelId}-message`}
                    ref={textareaRef}
                    name="message"
                    rows={3}
                    maxLength={4000}
                    placeholder={activeCategory.placeholder}
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value)
                      if (errors.message || topError) {
                        setErrors((prev) => {
                          if (!prev.message) return prev
                          const next = { ...prev }
                          delete next.message
                          return next
                        })
                        setTopError(null)
                      }
                    }}
                    disabled={submitting}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? `${panelId}-message-error` : undefined
                    }
                    className="lo-field lo-field-sm mt-2.5"
                  />
                  {errors.message ? (
                    <p
                      id={`${panelId}-message-error`}
                      role="alert"
                      className="lo-error-text mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug"
                    >
                      <AlertCircle
                        aria-hidden="true"
                        className="mt-px h-3 w-3 shrink-0"
                      />
                      {errors.message}
                    </p>
                  ) : null}

                  {topError ? (
                    <p
                      role="alert"
                      className="lo-error-box mt-2.5 flex items-start gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] leading-snug"
                    >
                      <AlertCircle
                        aria-hidden="true"
                        className="mt-px h-3 w-3 shrink-0"
                      />
                      {topError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          aria-hidden="true"
                          className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                        />
                        Sending…
                      </>
                    ) : (
                      <>
                        <Send aria-hidden="true" className="h-3 w-3" />
                        Send report
                      </>
                    )}
                  </button>

                  <p className="mt-2 text-center text-[10px] leading-relaxed text-muted-foreground">
                    No login needed. Stays right here — nothing reloads.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
