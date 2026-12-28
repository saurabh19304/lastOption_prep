'use client'

import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  AlertCircle,
  Bug,
  Check,
  FilePlus2,
  FileWarning,
  Frown,
  Heart,
  Lightbulb,
  Loader2,
  Meh,
  Send,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { detectDeviceLabel } from '@/lib/device'
import {
  BRANCHES,
  SEMESTERS,
  type BranchId,
  type SemesterId,
} from '@/lib/data/study-catalog'
import {
  feedbackSchema,
  getFieldErrors,
  type FeedbackCategory,
  type FeedbackSentiment,
  type FeedbackSource,
} from '@/lib/validation'
import { SuccessReceipt } from '@/components/ui/success-receipt'

const CATEGORIES: {
  value: FeedbackCategory
  label: string
  desc: string
  icon: typeof Bug
}[] = [
  {
    value: 'wrong-answer',
    label: 'Wrong Answer / Typo',
    desc: 'A tag, repeat count, spelling or explanation looks off.',
    icon: FileWarning,
  },
  {
    value: 'missing-pyq',
    label: 'Missing Subject / PYQ',
    desc: 'Request a paper or subject we have not indexed yet.',
    icon: FilePlus2,
  },
  {
    value: 'bug',
    label: 'Bug / UI Glitch',
    desc: 'Something broke or looked wrong on your device.',
    icon: Bug,
  },
  {
    value: 'feature',
    label: 'Feature Idea',
    desc: 'Something that would make exam prep easier.',
    icon: Lightbulb,
  },
]

const SENTIMENTS: {
  value: FeedbackSentiment
  label: string
  icon: typeof Frown
}[] = [
  { value: 'frustrated', label: 'Frustrated', icon: Frown },
  { value: 'neutral', label: 'Neutral', icon: Meh },
  { value: 'loving', label: 'Loving it', icon: Heart },
]

const MESSAGE_COPY: Record<
  FeedbackCategory,
  { label: string; placeholder: string }
> = {
  'wrong-answer': {
    label: 'What looks wrong?',
    placeholder:
      'e.g. CS-701 · Unit 3: the repeat count says 4×, but the question also appears in Dec 2023 and Jun 2022…',
  },
  'missing-pyq': {
    label: 'Paper details or notes',
    placeholder:
      'e.g. “CS-602 Optimization Techniques is missing from Sem 6” or “Dec 2024 paper PDF link…”',
  },
  bug: {
    label: 'What happened?',
    placeholder:
      'e.g. Tapping “Answer outline” in Panic Mode did not expand on my phone.',
  },
  feature: {
    label: 'Your idea',
    placeholder:
      'e.g. A one-page formula sheet I can save as PDF the night before the exam.',
  },
}

const FIELD_IDS: Record<string, string> = {
  message: 'feedback-message',
  subjectCode: 'feedback-subject-code',
  branch: 'feedback-branch',
  semester: 'feedback-semester',
  device: 'feedback-device',
  email: 'feedback-email',
}

export interface FeedbackPrefill {
  category?: FeedbackCategory
  subjectCode?: string
  questionId?: string
  source?: FeedbackSource
}

export function FeedbackForm({ prefill }: { prefill?: FeedbackPrefill }) {
  const reducedMotion = useReducedMotion()
  const formRef = useRef<HTMLFormElement>(null)

  const [category, setCategory] = useState<FeedbackCategory>(
    prefill?.category ?? 'wrong-answer',
  )
  const [message, setMessage] = useState('')
  const [branch, setBranch] = useState<BranchId | ''>('')
  const [semester, setSemester] = useState<SemesterId | ''>('')
  const [subjectCode, setSubjectCode] = useState(prefill?.subjectCode ?? '')
  const [device, setDevice] = useState('')
  const [sentiment, setSentiment] = useState<FeedbackSentiment | ''>('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle')
  const [reference, setReference] = useState<string | null>(null)
  const [topError, setTopError] = useState<string | null>(null)

  const activeCategory =
    CATEGORIES.find((item) => item.value === category) ?? CATEGORIES[0]
  const messageCopy = MESSAGE_COPY[category]
  const hasPrefillContext = Boolean(prefill?.subjectCode || prefill?.questionId)

  const semesterOptions = useMemo(() => {
    if (!branch) return Object.values(SEMESTERS)
    const branchObj = BRANCHES.find((b) => b.id === branch)
    return (branchObj?.semesters ?? []).map((id) => SEMESTERS[id])
  }, [branch])

  const clearErrors = (keys: string[]) => {
    setErrors((prev) => {
      let changed = false
      const next = { ...prev }
      for (const key of keys) {
        if (key in next) {
          delete next[key]
          changed = true
        }
      }
      return changed ? next : prev
    })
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

  const chooseCategory = (next: FeedbackCategory) => {
    setCategory(next)
    if (next === 'bug' && !device.trim()) {
      setDevice(detectDeviceLabel())
    }
    clearErrors(['category', 'subjectCode', 'branch', 'semester', 'device'])
  }

  const handleBranchChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const next = event.target.value as BranchId | ''
    setBranch(next)
    if (next) {
      const allowed = BRANCHES.find((b) => b.id === next)?.semesters ?? []
      if (semester && !allowed.includes(semester)) setSemester('')
    }
    clearErrors(['branch', 'semester'])
  }

  const reset = () => {
    setMessage('')
    setBranch('')
    setSemester('')
    setSubjectCode(prefill?.subjectCode ?? '')
    setDevice('')
    setSentiment('')
    setEmail('')
    setCompany('')
    setErrors({})
    setTopError(null)
    setReference(null)
    setStatus('idle')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'submitting') return

    const payload = {
      category,
      message,
      branch: branch || '',
      semester: semester ? SEMESTERS[semester].label : '',
      subjectCode: subjectCode.trim(),
      subjectTitle: '',
      questionId: prefill?.questionId ?? '',
      questionText: '',
      device,
      sentiment,
      email,
      source: prefill?.source ?? 'feedback-page',
      company,
    }

    const parsed = feedbackSchema.safeParse(payload)
    if (!parsed.success) {
      const fieldErrors = getFieldErrors(parsed.error)
      setErrors(fieldErrors)
      setTopError(null)
      focusFirstError(fieldErrors)
      if (fieldErrors.category) {
        formRef.current
          ?.querySelector<HTMLInputElement>('input[name="feedback-category"]')
          ?.focus()
      }
      if (fieldErrors._form) setTopError(fieldErrors._form)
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
        'Network hiccup — check your connection and try again. Your text is still here.',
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
            tag="Feedback logged"
            title="Got it — thank you."
            description="Every report is read by a human. If you left an email, we'll ping you when it ships."
            reference={reference}
            onReset={reset}
            meta={
              <div className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                  <span className="rounded-full border border-border px-2 py-0.5 font-medium text-foreground/80">
                    {activeCategory.label}
                  </span>
                  {subjectCode ? (
                    <span className="font-mono uppercase">{subjectCode}</span>
                  ) : null}
                  {sentiment ? (
                    <span>
                      · felt{' '}
                      {SENTIMENTS.find((s) => s.value === sentiment)?.label.toLowerCase()}
                    </span>
                  ) : null}
                </p>
                <p>No account needed. Keep this reference if you want to follow up.</p>
              </div>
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
            aria-labelledby="feedback-form-title"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-kicker text-muted-foreground">New report</p>
                <h2
                  id="feedback-form-title"
                  className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-foreground"
                >
                  What should we fix?
                </h2>
              </div>
              <span className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Takes ~15 seconds
              </span>
            </div>

            {hasPrefillContext ? (
              <div className="lo-receipt-ref mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-dashed px-3 py-2.5 text-[11px]">
                <span className="font-mono uppercase tracking-[0.14em] text-muted-foreground">
                  Attached context
                </span>
                {prefill?.subjectCode ? (
                  <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono font-semibold text-primary">
                    {prefill.subjectCode}
                  </span>
                ) : null}
                {prefill?.questionId ? (
                  <span className="rounded-md border border-border px-2 py-0.5 font-mono text-muted-foreground">
                    Q · {prefill.questionId}
                  </span>
                ) : null}
              </div>
            ) : null}

            {/* Category radio tiles */}
            <fieldset className="mt-6 border-0 p-0">
              <legend className="text-xs font-medium text-muted-foreground">
                Pick a category <span className="text-primary">*</span>
              </legend>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {CATEGORIES.map((item) => {
                  const selected = category === item.value
                  const Icon = item.icon
                  return (
                    <label
                      key={item.value}
                      data-selected={selected}
                      className={cn(
                        'lo-panel lo-panel-glow lo-choice relative flex cursor-pointer items-start gap-3 rounded-2xl p-4',
                        submitting && 'pointer-events-none opacity-70',
                      )}
                    >
                      <input
                        type="radio"
                        name="feedback-category"
                        value={item.value}
                        checked={selected}
                        onChange={() => chooseCategory(item.value)}
                        disabled={submitting}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors',
                          selected
                            ? 'border-primary/50 bg-primary/15 text-primary'
                            : 'border-border bg-background/40 text-muted-foreground',
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 pr-4">
                        <span className="block text-sm font-semibold tracking-[-0.01em] text-foreground">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                          {item.desc}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-200',
                          selected
                            ? 'border-primary bg-primary text-primary-foreground opacity-100'
                            : 'border-border opacity-0',
                        )}
                      >
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    </label>
                  )
                })}
              </div>
              {fieldError('category') ? (
                <p role="alert" className="lo-error-text mt-2 flex items-center gap-1.5 text-xs">
                  <AlertCircle aria-hidden="true" className="h-3.5 w-3.5" />
                  {fieldError('category')}
                </p>
              ) : null}
            </fieldset>

            {/* Dynamic contextual fields */}
            <AnimatePresence initial={false}>
              {category === 'missing-pyq' ? (
                <motion.div
                  key="missing-pyq"
                  initial={
                    reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
                  }
                  animate={
                    reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }
                  }
                  exit={
                    reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.24,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-4 pt-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="feedback-branch"
                        className="text-xs font-medium text-muted-foreground"
                      >
                        Branch
                      </label>
                      <select
                        id="feedback-branch"
                        name="branch"
                        value={branch}
                        onChange={handleBranchChange}
                        disabled={submitting}
                        aria-invalid={Boolean(fieldError('branch'))}
                        aria-describedby={
                          fieldError('branch') ? 'feedback-branch-error' : undefined
                        }
                        className="lo-field mt-1.5"
                      >
                        <option value="">Select branch</option>
                        {BRANCHES.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                      {fieldError('branch') ? (
                        <p id="feedback-branch-error" role="alert" className="lo-error-text mt-1.5 text-xs">
                          {fieldError('branch')}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label
                        htmlFor="feedback-semester"
                        className="text-xs font-medium text-muted-foreground"
                      >
                        Semester
                      </label>
                      <select
                        id="feedback-semester"
                        name="semester"
                        value={semester}
                        onChange={(event) => {
                          setSemester(event.target.value as SemesterId | '')
                          clearErrors(['semester'])
                        }}
                        disabled={submitting}
                        aria-invalid={Boolean(fieldError('semester'))}
                        aria-describedby={
                          fieldError('semester') ? 'feedback-semester-error' : undefined
                        }
                        className="lo-field mt-1.5"
                      >
                        <option value="">Select semester</option>
                        {semesterOptions.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      {fieldError('semester') ? (
                        <p id="feedback-semester-error" role="alert" className="lo-error-text mt-1.5 text-xs">
                          {fieldError('semester')}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label
                        htmlFor="feedback-subject-code"
                        className="text-xs font-medium text-muted-foreground"
                      >
                        Subject code <span className="text-primary">*</span>
                      </label>
                      <input
                        id="feedback-subject-code"
                        name="subjectCode"
                        type="text"
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        placeholder="e.g. CS-601"
                        value={subjectCode}
                        onChange={(event) => {
                          setSubjectCode(event.target.value.toUpperCase())
                          clearErrors(['subjectCode'])
                        }}
                        disabled={submitting}
                        aria-invalid={Boolean(fieldError('subjectCode'))}
                        aria-describedby={
                          fieldError('subjectCode')
                            ? 'feedback-subject-code-error'
                            : undefined
                        }
                        className="lo-field mt-1.5 font-mono uppercase tracking-wide"
                      />
                      {fieldError('subjectCode') ? (
                        <p
                          id="feedback-subject-code-error"
                          role="alert"
                          className="lo-error-text mt-1.5 text-xs"
                        >
                          {fieldError('subjectCode')}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              ) : null}

              {category === 'bug' ? (
                <motion.div
                  key="bug"
                  initial={
                    reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
                  }
                  animate={
                    reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }
                  }
                  exit={
                    reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.24,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="overflow-hidden"
                >
                  <div className="pt-4">
                    <label
                      htmlFor="feedback-device"
                      className="text-xs font-medium text-muted-foreground"
                    >
                      Device / browser note <span className="text-primary">*</span>
                    </label>
                    <input
                      id="feedback-device"
                      name="device"
                      type="text"
                      autoComplete="off"
                      placeholder="e.g. Chrome on Android 14, 390px screen"
                      value={device}
                      onChange={(event) => {
                        setDevice(event.target.value)
                        clearErrors(['device'])
                      }}
                      disabled={submitting}
                      aria-invalid={Boolean(fieldError('device'))}
                      aria-describedby={
                        fieldError('device') ? 'feedback-device-error' : undefined
                      }
                      className="lo-field mt-1.5"
                    />
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                      We pre-filled what your browser reported — edit it if it is
                      wrong.
                    </p>
                    {fieldError('device') ? (
                      <p id="feedback-device-error" role="alert" className="lo-error-text mt-1.5 text-xs">
                        {fieldError('device')}
                      </p>
                    ) : null}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Main message */}
            <div className="mt-5">
              <div className="flex items-baseline justify-between gap-3">
                <label
                  htmlFor="feedback-message"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {messageCopy.label} <span className="text-primary">*</span>
                </label>
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground/70">
                  {message.length}/4000
                </span>
              </div>
              <textarea
                id="feedback-message"
                name="message"
                rows={4}
                placeholder={messageCopy.placeholder}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value)
                  clearErrors(['message'])
                }}
                disabled={submitting}
                aria-invalid={Boolean(fieldError('message'))}
                aria-describedby={
                  fieldError('message') ? 'feedback-message-error' : undefined
                }
                className="lo-field mt-1.5"
              />
              {fieldError('message') ? (
                <p
                  id="feedback-message-error"
                  role="alert"
                  className="lo-error-text mt-1.5 flex items-start gap-1.5 text-xs"
                >
                  <AlertCircle aria-hidden="true" className="mt-px h-3.5 w-3.5 shrink-0" />
                  {fieldError('message')}
                </p>
              ) : null}
            </div>

            {/* Optional sentiment strip */}
            <div className="mt-5 rounded-2xl border border-border bg-background/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  id="feedback-sentiment-label"
                  className="text-xs font-medium text-muted-foreground"
                >
                  How are you feeling?{' '}
                  <span className="font-normal text-muted-foreground/75">
                    (optional)
                  </span>
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/60">
                  Tap again to clear
                </span>
              </div>
              <div
                role="radiogroup"
                aria-labelledby="feedback-sentiment-label"
                className="mt-3 grid grid-cols-3 gap-2"
              >
                {SENTIMENTS.map((item) => {
                  const selected = sentiment === item.value
                  const Icon = item.icon
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={submitting}
                      onClick={() => setSentiment(selected ? '' : item.value)}
                      className={cn(
                        'inline-flex items-center justify-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors disabled:opacity-60',
                        selected
                          ? 'border-primary/60 bg-primary/12 text-foreground'
                          : 'border-border bg-background/30 text-muted-foreground hover:border-primary/35 hover:text-foreground',
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          'h-4 w-4 shrink-0',
                          selected
                            ? item.value === 'loving'
                              ? 'lo-love-text'
                              : item.value === 'frustrated'
                                ? 'text-primary'
                                : 'text-foreground'
                            : '',
                        )}
                      />
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Optional email */}
            <div className="mt-5">
              <label
                htmlFor="feedback-email"
                className="text-xs font-medium text-muted-foreground"
              >
                Email{' '}
                <span className="font-normal text-muted-foreground/75">
                  (optional — only if you want a reply when it is fixed)
                </span>
              </label>
              <input
                id="feedback-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@college.edu"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  clearErrors(['email'])
                }}
                disabled={submitting}
                aria-invalid={Boolean(fieldError('email'))}
                aria-describedby={
                  fieldError('email') ? 'feedback-email-error' : undefined
                }
                className="lo-field mt-1.5"
              />
              {fieldError('email') ? (
                <p
                  id="feedback-email-error"
                  role="alert"
                  className="lo-error-text mt-1.5 text-xs"
                >
                  {fieldError('email')}
                </p>
              ) : null}
            </div>

            {/* Honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="feedback-company">Company</label>
              <input
                id="feedback-company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
              />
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
                  <Send
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                  Send feedback
                </>
              )}
            </button>

            <p className="mt-3.5 text-center text-[11px] leading-relaxed text-muted-foreground">
              No login, no account. Email is optional and only used for follow-ups.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
