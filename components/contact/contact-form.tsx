'use client'

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AlertCircle, ArrowRight, Loader2, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  contactSchema,
  getFieldErrors,
  type ContactInput,
} from '@/lib/validation'
import { SuccessReceipt } from '@/components/ui/success-receipt'

const INTENTS: {
  value: ContactInput['intent']
  label: string
  hint: string
}[] = [
  {
    value: 'general',
    label: 'General',
    hint: 'Ask anything about the platform, a subject, or a paper.',
  },
  {
    value: 'collab',
    label: 'Collab / Campus',
    hint: 'Tell us your college, club, or the idea you want to run with us.',
  },
  {
    value: 'copyright',
    label: 'Copyright / Removal',
    hint: 'Share the page URL and the material you own — we will review it.',
  },
  {
    value: 'press',
    label: 'Press',
    hint: 'Outlet, topic, and deadline — we usually reply the same day.',
  },
]

const FIELD_IDS: Record<string, string> = {
  intent: 'contact-intent-general',
  name: 'contact-name',
  email: 'contact-email',
  message: 'contact-message',
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message ? (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="lo-error-text mt-1.5 flex items-start gap-1.5 text-xs leading-snug"
        >
          <AlertCircle aria-hidden="true" className="mt-px h-3.5 w-3.5 shrink-0" />
          <span>{message}</span>
        </motion.p>
      ) : null}
    </AnimatePresence>
  )
}

export function ContactForm() {
  const reducedMotion = useReducedMotion()
  const formRef = useRef<HTMLFormElement>(null)

  const [intent, setIntent] = useState<ContactInput['intent']>('general')
  const [fields, setFields] = useState({
    name: '',
    email: '',
    message: '',
    company: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [reference, setReference] = useState<string | null>(null)
  const [topError, setTopError] = useState<string | null>(null)

  const activeIntent = INTENTS.find((item) => item.value === intent) ?? INTENTS[0]

  const updateField = (key: 'name' | 'email' | 'message' | 'company') => (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const value = event.target.value
    setFields((prev) => ({ ...prev, [key]: value }))
    if (key !== 'company' && errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
    if (topError) setTopError(null)
  }

  const focusFirstError = (fieldErrors: Record<string, string>) => {
    const firstKey = Object.keys(fieldErrors)[0]
    if (!firstKey) return
    const id = FIELD_IDS[firstKey]
    if (!id) return
    requestAnimationFrame(() => {
      const element = document.getElementById(id)
      if (element instanceof HTMLElement) element.focus()
    })
  }

  const reset = () => {
    setFields({ name: '', email: '', message: '', company: '' })
    setErrors({})
    setTopError(null)
    setReference(null)
    setStatus('idle')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'submitting') return

    const payload = { intent, ...fields }
    const parsed = contactSchema.safeParse(payload)
    if (!parsed.success) {
      const fieldErrors = getFieldErrors(parsed.error)
      setErrors(fieldErrors)
      setTopError(null)
      focusFirstError(fieldErrors)
      return
    }

    setErrors({})
    setTopError(null)
    setStatus('submitting')

    try {
      const response = await fetch('/api/contact', {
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
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors)
          focusFirstError(data.fieldErrors)
        }
        setTopError(
          data?.error && !data.fieldErrors
            ? data.error
            : 'Please fix the highlighted fields and try again.',
        )
        setStatus('error')
        return
      }

      setReference(data.reference)
      setStatus('success')
    } catch {
      setTopError(
        'Network hiccup — check your connection and try again, or email us directly.',
      )
      setStatus('error')
    }
  }

  const submitting = status === 'submitting'
  const fieldError = (key: string) => errors[key]

  return (
    <div className="lo-lamp rounded-3xl p-6 sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'success' && reference ? (
          <SuccessReceipt
            key="receipt"
            tag="Message received"
            title="Thanks — it landed."
            description="Your note is queued for the right desk. We usually reply within 24 hours."
            reference={reference}
            onReset={reset}
            meta={
              <p className="text-xs leading-relaxed text-muted-foreground">
                Reply will go to{' '}
                <span className="font-mono text-foreground/85">{fields.email}</span>
                {' '}· {activeIntent.label}
              </p>
            }
          />
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            noValidate
            onSubmit={handleSubmit}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            aria-labelledby="contact-form-title"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-kicker text-muted-foreground">Write to us</p>
                <h2
                  id="contact-form-title"
                  className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-foreground"
                >
                  Start a thread.
                </h2>
              </div>
              <span className="hidden rounded-full border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:inline-flex">
                Avg. reply &lt; 24h
              </span>
            </div>

            {/* Intent pills */}
            <fieldset className="mt-6 border-0 p-0">
              <legend className="text-xs font-medium text-muted-foreground">
                What is this about?
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {INTENTS.map((item) => {
                  const selected = intent === item.value
                  return (
                    <label
                      key={item.value}
                      className={cn(
                        'lo-choice inline-flex cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                        selected
                          ? 'border-primary/70 bg-primary/12 text-foreground'
                          : 'border-border bg-black/10 text-muted-foreground hover:border-primary/40 hover:text-foreground',
                      )}
                    >
                      <input
                        type="radio"
                        name="intent"
                        value={item.value}
                        id={item.value === 'general' ? 'contact-intent-general' : undefined}
                        checked={selected}
                        onChange={() => {
                          setIntent(item.value)
                          if (errors.intent) {
                            setErrors((prev) => {
                              const next = { ...prev }
                              delete next.intent
                              return next
                            })
                          }
                        }}
                        className="sr-only"
                      />
                      {item.label}
                    </label>
                  )
                })}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                {activeIntent.hint}
              </p>
              <FieldError id="contact-intent-error" message={fieldError('intent')} />
            </fieldset>

            {/* Honeypot — hidden from humans and assistive tech */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-company">Company</label>
              <input
                id="contact-company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={fields.company}
                onChange={updateField('company')}
              />
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Name <span className="text-primary">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={fields.name}
                  onChange={updateField('name')}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldError('name'))}
                  aria-describedby={fieldError('name') ? 'contact-name-error' : undefined}
                  className="lo-field mt-1.5"
                />
                <FieldError id="contact-name-error" message={fieldError('name')} />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Email <span className="text-primary">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@college.edu"
                  value={fields.email}
                  onChange={updateField('email')}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldError('email'))}
                  aria-describedby={fieldError('email') ? 'contact-email-error' : undefined}
                  className="lo-field mt-1.5"
                />
                <FieldError id="contact-email-error" message={fieldError('email')} />
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline justify-between gap-3">
                <label
                  htmlFor="contact-message"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Message <span className="text-primary">*</span>
                </label>
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground/70">
                  {fields.message.length}/4000
                </span>
              </div>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="A few lines about what you need…"
                value={fields.message}
                onChange={updateField('message')}
                disabled={submitting}
                aria-invalid={Boolean(fieldError('message'))}
                aria-describedby={fieldError('message') ? 'contact-message-error' : undefined}
                className="lo-field mt-1.5"
              />
              <FieldError id="contact-message-error" message={fieldError('message')} />
            </div>

            <AnimatePresence initial={false}>
              {topError ? (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  role="alert"
                  className="lo-error-box mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-3 text-xs leading-relaxed"
                >
                  <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{topError}</span>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <button
              type="submit"
              disabled={submitting}
              className="group mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  />
                  Sending…
                </>
              ) : (
                <>
                  Send message
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </>
              )}
            </button>

            <p className="mt-3.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
              <ShieldCheck
                aria-hidden="true"
                className="mt-px h-3.5 w-3.5 shrink-0 text-primary/80"
              />
              No account needed. Your email is only used to reply — no newsletter,
              no sharing.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
