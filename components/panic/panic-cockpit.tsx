'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Clock,
  Flame,
  Lightbulb,
  Share2,
  ShieldCheck,
  Target,
} from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import { ReportPopover } from '@/components/feedback/report-popover'
import { cn } from '@/lib/utils'
import {
  getCuratedSubjects,
  type StudySubject,
} from '@/lib/data/study-catalog'
import { buildStudyUrl } from '@/lib/study-navigation'

const PROGRESS_KEY = 'lastoption_progress_v1'
const HOUR_BUDGETS = [3, 6, 8, 12] as const
// Panic Mode only ranks fully analyzed subjects; stubs have no questions yet.
const PANIC_SUBJECTS = getCuratedSubjects()

export type PanicMode = 'panic' | 'safe-pass' | 'mst'

const PANIC_CSS = `
[data-world="panic"] {
  background-color: var(--world-bg);
  color: hsl(var(--foreground));
}
[data-world="panic"] .panic-surface {
  background-color: var(--world-surface);
  border-color: var(--world-border);
}
[data-world="panic"] .panic-elevated {
  background-color: var(--world-elevated);
  border-color: var(--world-border);
}
[data-world="panic"] .panic-border {
  border-color: var(--world-border);
}
[data-world="panic"] .panic-accent-text {
  color: var(--world-accent);
}
[data-world="panic"] .panic-accent-bg {
  background-color: var(--world-accent);
}
[data-world="panic"] .panic-amber-text {
  color: var(--world-amber);
}
[data-world="panic"] .panic-done-text {
  color: var(--world-done);
}
[data-world="panic"] .panic-done-bg {
  background-color: var(--world-done);
}
`

function readProgress(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, boolean>)
      : {}
  } catch {
    return {}
  }
}

function writeProgress(next: Record<string, boolean>) {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

function formatMins(total: number) {
  const h = Math.floor(total / 60)
  const m = total % 60
  if (!h) return `${m}m`
  return m ? `${h}h ${m}m` : `${h}h`
}

interface PanicCockpitProps {
  initialCourse: string
  initialMode: PanicMode
  initialHours: number
  initialSkipUnits: number[]
}

export function PanicCockpit({
  initialCourse,
  initialMode,
  initialHours,
  initialSkipUnits,
}: PanicCockpitProps) {
  const router = useRouter()
  const [courseSlug, setCourseSlug] = useState(initialCourse)
  const [mode, setMode] = useState<PanicMode>(initialMode)
  const [hours, setHours] = useState(
    HOUR_BUDGETS.includes(initialHours as (typeof HOUR_BUDGETS)[number])
      ? initialHours
      : 6,
  )
  const [mstPart, setMstPart] = useState<1 | 2>(1)
  const [skippedUnits, setSkippedUnits] = useState<number[]>(initialSkipUnits)
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({})
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})
  const [langMap, setLangMap] = useState<Record<string, 'en' | 'hi'>>({})
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setDoneMap(readProgress())
  }, [])

  const subject: StudySubject = useMemo(
    () =>
      PANIC_SUBJECTS.find(
        (s) =>
          s.slug === courseSlug.toLowerCase() ||
          s.code.toLowerCase() === courseSlug.toLowerCase(),
      ) ?? PANIC_SUBJECTS[0],
    [courseSlug],
  )

  const toggleSkipUnit = (u: number) => {
    setSkippedUnits((prev) =>
      prev.includes(u) ? prev.filter((x) => x !== u) : [...prev, u],
    )
  }

  const toggleDone = (id: string) => {
    setDoneMap((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      writeProgress(next)
      return next
    })
  }

  // Deterministic ROI sort: (repeatCount * marks) / estMinutes
  const queue = useMemo(() => {
    const allowed = subject.questions
      .filter((q) => {
        if (skippedUnits.includes(q.unit)) return false
        if (mode === 'mst') {
          return mstPart === 1 ? q.unit <= 2 : q.unit >= 3 && q.unit <= 4
        }
        return true
      })
      .map((q) => ({
        ...q,
        score: (q.repeatCount * q.marks) / Math.max(1, q.estMinutes),
      }))
      .sort((a, b) => b.score - a.score)

    if (mode === 'safe-pass') {
      const picked: typeof allowed = []
      let marks = 0
      for (const q of allowed) {
        picked.push(q)
        marks += q.marks
        if (marks >= 42) break
      }
      return picked
    }

    const budgetMins = hours * 60
    const picked: typeof allowed = []
    let used = 0
    for (const q of allowed) {
      if (used + q.estMinutes <= budgetMins || picked.length === 0) {
        picked.push(q)
        used += q.estMinutes
      }
    }
    return picked
  }, [hours, mode, mstPart, skippedUnits, subject.questions])

  const estMarks = Math.min(
    70,
    queue.reduce((sum, q) => sum + q.marks, 0),
  )
  const totalQueueMins = queue.reduce((sum, q) => sum + q.estMinutes, 0)
  const remainingMins = queue
    .filter((q) => !doneMap[q.id])
    .reduce((sum, q) => sum + q.estMinutes, 0)
  const doneCount = queue.filter((q) => Boolean(doneMap[q.id])).length

  const handleShare = async () => {
    const params = new URLSearchParams()
    params.set('course', subject.slug)
    params.set('mode', mode)
    params.set('h', String(hours))
    if (skippedUnits.length) {
      params.set('skip', skippedUnits.sort((a, b) => a - b).join(','))
    }
    const shareUrl = `${window.location.origin}/panic?${params.toString()}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      router.replace(`/panic?${params.toString()}`, { scroll: false })
    }
  }

  const studyBackHref = buildStudyUrl({
    branch: subject.branchId,
    sem: subject.semId,
    subject: subject.slug,
    tab: 'questions',
  })

  return (
    <div data-world="panic" className="min-h-screen w-full">
      <style>{PANIC_CSS}</style>

      {/* Sticky Tactical Top HUD */}
      <header className="panic-surface panic-border sticky top-0 z-[60] border-b backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Left: Back to Study Mode + Subject Dropdown */}
          <div className="flex items-center gap-2.5">
            <Link
              href={studyBackHref}
              className="panic-elevated panic-border inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Study Mode</span>
            </Link>
            <select
              aria-label="Select subject"
              value={subject.slug}
              onChange={(e) => {
                setCourseSlug(e.target.value)
                setSkippedUnits([])
              }}
              className="panic-elevated panic-border h-9 rounded-lg border px-2.5 font-mono text-xs font-medium text-foreground outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              {PANIC_SUBJECTS.map((s) => (
                <option key={s.code} value={s.slug}>
                  {s.code} · {s.title}
                </option>
              ))}
            </select>
          </div>

          {/* Right: Share Plan + Theme Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="panic-elevated panic-border inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 font-mono text-xs font-medium text-foreground transition-colors hover:border-foreground/30"
            >
              {copied ? (
                <>
                  <Check className="panic-done-text h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share Plan
                </>
              )}
            </button>
            <ThemeToggle />
          </div>
        </div>

        {/* HUD Bar 2: 3-Mode Switcher + Live Coverage */}
        <div className="panic-border border-t">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="panic-elevated panic-border inline-flex rounded-lg border p-0.5 font-mono text-xs">
              {(
                [
                  { id: 'panic', label: 'Panic', icon: Flame },
                  { id: 'safe-pass', label: 'Safe-Pass', icon: ShieldCheck },
                  { id: 'mst', label: 'MST Prep', icon: Target },
                ] as const
              ).map((m) => {
                const Icon = m.icon
                const active = mode === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors',
                      active
                        ? 'panic-accent-bg font-semibold text-white'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {m.label}
                  </button>
                )
              })}
            </div>

            {/* Live Est. Marks Coverage */}
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <div className="hidden w-28 overflow-hidden rounded-full bg-foreground/10 sm:block">
                <div
                  className="panic-accent-bg h-1.5 rounded-full transition-[width] duration-200"
                  style={{ width: `${Math.round((estMarks / 70) * 100)}%` }}
                />
              </div>
              <span>
                <span className="panic-accent-text font-semibold">
                  ~{estMarks}
                </span>
                <span className="text-muted-foreground"> / 70 marks</span>
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="panic-amber-text inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatMins(remainingMins)} left
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Tunnel-vision single-column execution layout */}
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="sr-only">
          Panic Mode — {subject.code} {subject.title} last-minute revision
          planner
        </h1>

        {/* Controls strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Time budget OR MST toggle */}
          {mode === 'panic' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Budget
              </span>
              {HOUR_BUDGETS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHours(h)}
                  className={cn(
                    'panic-border rounded-full border px-3 py-1 font-mono text-xs tabular-nums transition-colors',
                    hours === h
                      ? 'panic-accent-bg border-transparent font-semibold text-white'
                      : 'panic-surface text-muted-foreground hover:text-foreground',
                  )}
                >
                  {h}h
                </button>
              ))}
            </div>
          ) : mode === 'mst' ? (
            <div className="flex items-center gap-1.5">
              {([1, 2] as const).map((part) => (
                <button
                  key={part}
                  type="button"
                  onClick={() => setMstPart(part)}
                  className={cn(
                    'panic-border rounded-full border px-3 py-1 font-mono text-xs transition-colors',
                    mstPart === part
                      ? 'panic-accent-bg border-transparent font-semibold text-white'
                      : 'panic-surface text-muted-foreground hover:text-foreground',
                  )}
                >
                  {part === 1 ? 'MST-1: Units 1–2' : 'MST-2: Units 3–4'}
                </button>
              ))}
            </div>
          ) : (
            <p className="font-mono text-xs text-muted-foreground">
              Minimum-effort high-repeat path targeting ~38–42 / 70 marks
            </p>
          )}

          {/* Skip-Unit Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Skip
            </span>
            {[1, 2, 3, 4, 5].map((u) => {
              const skipped = skippedUnits.includes(u)
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => toggleSkipUnit(u)}
                  className={cn(
                    'panic-border rounded-full border px-2.5 py-1 font-mono text-xs tabular-nums transition-colors',
                    skipped
                      ? 'border-foreground/30 bg-foreground/10 text-muted-foreground line-through'
                      : 'panic-surface text-foreground hover:border-foreground/30',
                  )}
                >
                  U{u}
                </button>
              )
            })}
          </div>
        </div>

        {/* Summary bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
          <span>
            Priority queue: <strong className="text-foreground">{queue.length}</strong>{' '}
            questions · {formatMins(totalQueueMins)} total
          </span>
          <span className={cn(doneCount === queue.length && queue.length > 0 && 'panic-done-text')}>
            {doneCount}/{queue.length} done
          </span>
        </div>

        {/* Priority Queue */}
        <div className="mt-4 space-y-3">
          {queue.length === 0 ? (
            subject.questions.length === 0 ? (
              <div className="panic-surface panic-border rounded-xl border p-8 text-center text-sm text-muted-foreground">
                Question analysis for {subject.code} is in progress.{' '}
                <Link
                  href={studyBackHref}
                  className="panic-accent-text underline underline-offset-4"
                >
                  Open subject page
                </Link>
              </div>
            ) : (
              <div className="panic-surface panic-border rounded-xl border p-8 text-center text-sm text-muted-foreground">
                All units are skipped.{' '}
                <button
                  type="button"
                  onClick={() => setSkippedUnits([])}
                  className="panic-accent-text underline underline-offset-4"
                >
                  Restore units
                </button>
              </div>
            )
          ) : (
            queue.map((q, index) => {
              const isDone = Boolean(doneMap[q.id])
              const isExpanded = Boolean(expandedIds[q.id])
              const lang = langMap[q.id] ?? 'en'

              return (
                <article
                  key={q.id}
                  className={cn(
                    'panic-surface panic-border rounded-xl border transition-opacity duration-150',
                    isDone && 'opacity-60',
                  )}
                >
                  <div className="flex items-start gap-3 p-4 sm:p-5">
                    <button
                      type="button"
                      onClick={() => toggleDone(q.id)}
                      aria-label={isDone ? 'Mark as not done' : 'Mark as done'}
                      className={cn(
                        'panic-border mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors',
                        isDone
                          ? 'panic-done-bg border-transparent text-white'
                          : 'text-transparent hover:border-foreground/40',
                      )}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <span className="panic-accent-text font-semibold tabular-nums">
                          #{String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="panic-elevated panic-border rounded border px-1.5 py-0.5 text-muted-foreground">
                          U{q.unit}
                        </span>
                        <span className="rounded-full bg-[#FF5A36]/12 px-2 py-0.5 font-semibold tabular-nums text-[#FF5A36]">
                          Asked {q.repeatCount}×
                        </span>
                        <span className="tabular-nums text-muted-foreground">
                          {q.marks}m · {q.estMinutes} min
                        </span>
                      </div>

                      <h2
                        className={cn(
                          'mt-2 text-[15px] font-medium leading-snug text-foreground sm:text-base',
                          isDone && 'line-through',
                        )}
                      >
                        {q.question}
                      </h2>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <ReportPopover
                          source="panic"
                          align="left"
                          subjectCode={subject.code}
                          subjectTitle={subject.title}
                          questionId={q.id}
                          questionUnit={q.unit}
                          questionText={q.question}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedIds((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                          className="panic-accent-text inline-flex items-center gap-1 font-mono text-xs font-medium"
                        >
                          {isExpanded ? 'Hide outline' : 'Answer outline'}
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform duration-150',
                              isExpanded && 'rotate-180',
                            )}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="panic-border border-t px-4 pb-5 pt-4 sm:px-5 sm:pl-12">
                      <div className="mb-3 inline-flex rounded-lg border border-border bg-background/40 p-0.5 font-mono text-[11px]">
                        <button
                          type="button"
                          onClick={() =>
                            setLangMap((prev) => ({ ...prev, [q.id]: 'en' }))
                          }
                          className={cn(
                            'rounded-md px-2.5 py-1 transition-colors',
                            lang === 'en'
                              ? 'panic-accent-bg font-medium text-white'
                              : 'text-muted-foreground',
                          )}
                        >
                          English
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setLangMap((prev) => ({ ...prev, [q.id]: 'hi' }))
                          }
                          className={cn(
                            'rounded-md px-2.5 py-1 transition-colors',
                            lang === 'hi'
                              ? 'panic-accent-bg font-medium text-white'
                              : 'text-muted-foreground',
                          )}
                        >
                          Hinglish
                        </button>
                      </div>

                      <p className="text-[15.5px] leading-[1.7] text-foreground/90">
                        {lang === 'en' ? q.answerEnglish : q.answerHinglish}
                      </p>

                      <div className="panic-elevated panic-border mt-4 flex items-start gap-2.5 rounded-lg border p-3 text-xs leading-relaxed text-muted-foreground">
                        <Lightbulb
                          aria-hidden="true"
                          className="panic-amber-text mt-0.5 h-3.5 w-3.5 shrink-0"
                        />
                        <span>
                          <strong className="text-foreground">Exam tip: </strong>
                          {q.examTip}
                        </span>
                      </div>
                    </div>
                  )}
                </article>
              )
            })
          )}
        </div>
      </main>
    </div>
  )
}
