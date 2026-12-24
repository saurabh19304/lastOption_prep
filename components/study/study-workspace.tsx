'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  ListChecks,
  Menu,
  Printer,
  Sparkles,
  Timer,
  X,
} from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { NavbarSearch } from '@/components/navbar-search'
import { ReportPopover } from '@/components/feedback/report-popover'
import { cn } from '@/lib/utils'
import {
  BRANCHES,
  SEMESTERS,
  type BranchId,
  type SemesterId,
  type StudySubject,
  type StudyTab,
} from '@/lib/data/study-catalog'
import {
  buildPanicUrl,
  buildStudyUrl,
  saveStudyPref,
} from '@/lib/study-navigation'

const PROGRESS_KEY = 'lastoption_progress_v1'

type UnitFilter = 'all' | 'mst1' | 'mst2' | 1 | 2 | 3 | 4 | 5

const STUDY_TABS: readonly {
  id: StudyTab
  label: string
  icon: typeof Sparkles
}[] = [
  { id: 'questions', label: 'Important Qs', icon: Sparkles },
  { id: 'pyq', label: 'PYQ Papers', icon: FileText },
  { id: 'syllabus', label: 'Syllabus', icon: ListChecks },
  { id: 'revision', label: 'Revision Notes', icon: BookOpen },
]

const STUDY_CSS = `
[data-world="study"] {
  background-color: var(--world-bg);
  color: var(--world-text);
}
[data-world="study"] .study-surface {
  background-color: var(--world-surface);
  border-color: var(--world-border);
  box-shadow: inset 0 1px 0 rgba(243, 236, 226, 0.07), 0 10px 26px -12px rgba(0, 0, 0, 0.65);
}
html.light [data-world="study"] .study-surface {
  background-color: var(--world-elevated);
  border-color: var(--world-border);
  box-shadow: 0 2px 10px rgba(35, 26, 20, 0.05);
}
[data-world="study"] .study-sidebar {
  background-color: var(--world-surface);
  border-color: var(--world-border);
  box-shadow: inset -1px 0 0 rgba(243, 236, 226, 0.04);
}
html.light [data-world="study"] .study-sidebar {
  background-color: var(--world-surface);
  border-color: var(--world-border);
  box-shadow: none;
}
[data-world="study"] .study-elevated {
  background-color: var(--world-elevated);
  border-color: var(--world-border-strong);
}
[data-world="study"] .study-border {
  border-color: var(--world-border);
}
[data-world="study"] .study-text {
  color: var(--world-text);
}
[data-world="study"] .study-muted {
  color: var(--world-muted);
}
[data-world="study"] .study-accent-text {
  color: var(--world-accent);
}
[data-world="study"] .study-accent-bg {
  background-color: var(--world-accent);
  color: #100D0B;
}
html.light [data-world="study"] .study-accent-bg {
  color: #FCFBF8;
}
[data-world="study"] .study-pill-active {
  background-color: var(--world-accent-soft);
  border-color: var(--world-accent-border);
  color: var(--world-accent);
}
[data-world="study"] .study-mastery-text {
  color: var(--world-mastery);
}
[data-world="study"] .study-mastery-bg {
  background-color: var(--world-mastery);
}
[data-world="study"] .study-panic-cta {
  background-color: #FF5A36;
  color: #FFFFFF;
}
[data-world="study"] .study-panic-cta:hover {
  background-color: #E84A27;
}
html.light [data-world="study"] .study-panic-cta {
  background-color: #D9381E;
}
html.light [data-world="study"] .study-panic-cta:hover {
  background-color: #B83214;
}
[data-world="study"] .study-repeat-badge {
  background-color: rgba(255, 90, 54, 0.13);
  color: #FF5A36;
}
html.light [data-world="study"] .study-repeat-badge {
  background-color: rgba(217, 56, 30, 0.10);
  color: #D9381E;
}
@media print {
  header, aside, nav, .study-no-print {
    display: none !important;
  }
  [data-world="study"] {
    background: #FFFFFF !important;
    color: #231A14 !important;
  }
  .study-print-area {
    max-width: 100% !important;
    padding: 0 !important;
  }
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

interface StudyWorkspaceProps {
  uni: string
  branchId: BranchId
  semId: SemesterId
  subjects: StudySubject[]
  initialSubjectSlug: string
  initialTab: StudyTab
  /** Semester landing route H1. When set, the active subject title renders as H2. */
  pageHeading?: string
  /** Visually-hidden context appended to the subject H1 for tab-level keywords. */
  seoContext?: string
}

export function StudyWorkspace({
  uni,
  branchId,
  semId,
  subjects,
  initialSubjectSlug,
  initialTab,
  pageHeading,
  seoContext,
}: StudyWorkspaceProps) {
  const router = useRouter()
  const [activeSlug, setActiveSlug] = useState(
    initialSubjectSlug || subjects[0]?.slug || '',
  )
  const [activeTab, setActiveTab] = useState<StudyTab>(initialTab)
  const [unitFilter, setUnitFilter] = useState<UnitFilter>('all')
  const [repeatOnly, setRepeatOnly] = useState(false)
  const [marksFilter, setMarksFilter] = useState<null | 7 | 14>(null)
  const [testMe, setTestMe] = useState(false)
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})
  const [langMap, setLangMap] = useState<Record<string, 'en' | 'hi'>>({})
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({})
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [previewPaper, setPreviewPaper] = useState<string | null>(null)

  useEffect(() => {
    setDoneMap(readProgress())
  }, [])

  const activeSubject = useMemo(
    () => subjects.find((s) => s.slug === activeSlug) ?? subjects[0],
    [activeSlug, subjects],
  )

  const branchObj = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[1]
  const semObj = SEMESTERS[semId] ?? SEMESTERS['sem-7']

  const syncUrl = useCallback(
    (subjectSlug: string, tab: StudyTab) => {
      const url = buildStudyUrl({
        uni,
        branch: branchId,
        sem: semId,
        subject: subjectSlug,
        tab,
      })
      router.replace(url, { scroll: false })
    },
    [branchId, router, semId, uni],
  )

  const selectSubject = (slug: string) => {
    setActiveSlug(slug)
    setUnitFilter('all')
    setMobileMenuOpen(false)
    syncUrl(slug, activeTab)
  }

  const selectTab = (tab: StudyTab) => {
    setActiveTab(tab)
    syncUrl(activeSubject?.slug ?? '', tab)
  }

  const handleBranchSemChange = (nextBranch: BranchId, nextSem: SemesterId) => {
    saveStudyPref({ branch: nextBranch, sem: nextSem })
    router.push(buildStudyUrl({ uni, branch: nextBranch, sem: nextSem, tab: activeTab }))
  }

  const toggleDone = (questionId: string) => {
    setDoneMap((prev) => {
      const next = { ...prev, [questionId]: !prev[questionId] }
      writeProgress(next)
      return next
    })
  }

  const filteredQuestions = useMemo(() => {
    if (!activeSubject) return []
    return activeSubject.questions
      .filter((q) => {
        if (unitFilter === 'mst1' && q.unit > 2) return false
        if (unitFilter === 'mst2' && (q.unit < 3 || q.unit > 4)) return false
        if (typeof unitFilter === 'number' && q.unit !== unitFilter) return false
        if (repeatOnly && q.repeatCount < 3) return false
        if (marksFilter !== null && q.marks !== marksFilter) return false
        return true
      })
      .sort((a, b) => b.repeatCount - a.repeatCount)
  }, [activeSubject, marksFilter, repeatOnly, unitFilter])

  const getSubjectCompletion = (subject: StudySubject) => {
    const total = subject.questions.length
    const done = subject.questions.filter((q) => Boolean(doneMap[q.id])).length
    return { done, total }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col gap-5 p-4">
      {/* Compact Branch · Semester switcher */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Branch · Semester
        </p>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Select branch"
            value={branchId}
            onChange={(e) => {
              const nextBranch = e.target.value as BranchId
              const nextBranchObj =
                BRANCHES.find((b) => b.id === nextBranch) ?? BRANCHES[1]
              const nextSem = nextBranchObj.semesters.includes(semId)
                ? semId
                : nextBranchObj.semesters[0]
              handleBranchSemChange(nextBranch, nextSem)
            }}
            className="study-elevated rounded-lg border px-2 py-1.5 font-mono text-xs text-foreground outline-none focus-visible:ring-1 focus-visible:ring-primary"
          >
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.shortLabel}
              </option>
            ))}
          </select>
          <select
            aria-label="Select semester"
            value={semId}
            onChange={(e) =>
              handleBranchSemChange(branchId, e.target.value as SemesterId)
            }
            className="study-elevated rounded-lg border px-2 py-1.5 font-mono text-xs text-foreground outline-none focus-visible:ring-1 focus-visible:ring-primary"
          >
            {branchObj.semesters.map((id) => (
              <option key={id} value={id}>
                {SEMESTERS[id].shortLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Subjects list */}
      <div>
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Subjects ({subjects.length})
        </p>
        <div className="space-y-1">
          {subjects.map((subject) => {
            const isActive = subject.slug === activeSubject?.slug
            const { done, total } = getSubjectCompletion(subject)
            return (
              <button
                key={subject.code}
                type="button"
                onClick={() => selectSubject(subject.slug)}
                className={cn(
                  'study-border flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors duration-150',
                  isActive
                    ? 'study-elevated text-foreground'
                    : 'border-transparent text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      'block font-mono text-[11px] font-semibold tabular-nums',
                      isActive ? 'study-accent-text' : 'text-muted-foreground',
                    )}
                  >
                    {subject.code}
                  </span>
                  <span className="block truncate text-xs font-medium">
                    {subject.title}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 font-mono text-[10px] tabular-nums',
                    done === total && total > 0
                      ? 'study-mastery-text'
                      : 'text-muted-foreground',
                  )}
                >
                  {done}/{total}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Unit & MST filter tree */}
      <div className="study-border border-t pt-4">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Unit & MST Filter
        </p>
        <div className="space-y-1">
          {(
            [
              { id: 'all', label: 'All Units' },
              { id: 1, label: 'Unit 1' },
              { id: 2, label: 'Unit 2' },
              { id: 3, label: 'Unit 3' },
              { id: 4, label: 'Unit 4' },
              { id: 5, label: 'Unit 5' },
              { id: 'mst1', label: 'MST-1 (U1–2)' },
              { id: 'mst2', label: 'MST-2 (U3–4)' },
            ] as const
          ).map((item) => {
            const active = unitFilter === item.id
            return (
              <button
                key={String(item.id)}
                type="button"
                onClick={() => {
                  setUnitFilter(item.id)
                  setActiveTab('questions')
                  setMobileMenuOpen(false)
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors duration-150',
                  active
                    ? 'study-elevated study-accent-text font-medium'
                    : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
                )}
              >
                <span>{item.label}</span>
                {active ? <ChevronRight className="h-3.5 w-3.5" /> : null}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <div data-world="study" className="min-h-screen w-full">
      <style>{STUDY_CSS}</style>

      {/* Focused Sticky Study Top Bar (sits above root layout nav) */}
      <header className="study-surface study-border sticky top-0 z-[60] border-b backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Logo + breadcrumb + mobile sidebar button */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open subjects sidebar"
              className="study-elevated inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2"
              aria-label="Back to lastoption home"
            >
              <Logo variant="tile" width={26} height={26} />
              <span className="hidden text-sm font-semibold tracking-tight text-foreground sm:inline">
                lastoption
              </span>
            </Link>
            <span className="hidden font-mono text-xs text-muted-foreground md:inline">
              / {uni.toUpperCase()} / {branchObj.shortLabel} / {semObj.shortLabel}
            </span>
          </div>

          {/* Center: 4 Resource Tabs */}
          <nav
            aria-label="Study resource tabs"
            className="hidden h-full items-center gap-1 md:flex"
          >
            {STUDY_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={cn(
                    'relative flex h-full items-center gap-1.5 whitespace-nowrap px-3 text-sm transition-colors duration-150',
                    isActive
                      ? 'font-medium text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn('h-3.5 w-3.5', isActive && 'study-accent-text')}
                  />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="study-accent-bg absolute inset-x-2 bottom-0 h-[2px] rounded-full"
                    />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right: Search + Theme Toggle + Panic Mode CTA */}
          <div className="flex shrink-0 items-center gap-2">
            <NavbarSearch />
            <ThemeToggle />
            <Link
              href={buildPanicUrl({ course: activeSubject?.code ?? 'cs-701' })}
              className="study-panic-cta inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors duration-150"
            >
              <Timer aria-hidden="true" className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Switch to Panic Mode</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Mobile Resource Tabs row */}
        <div className="study-border flex overflow-x-auto border-t px-2 md:hidden">
          {STUDY_TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={`mob-${tab.id}`}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={cn(
                  'relative shrink-0 whitespace-nowrap px-3 py-2.5 text-xs transition-colors duration-150',
                  isActive
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground',
                )}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="study-accent-bg absolute inset-x-2 bottom-0 h-[2px] rounded-full"
                  />
                )}
              </button>
            )
          })}
        </div>
      </header>

      {/* Main layout: 256px sidebar + center reading canvas */}
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="study-sidebar study-border sticky top-16 hidden h-[calc(100vh-4rem)] w-[256px] shrink-0 overflow-y-auto border-r lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile slide-over drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="study-sidebar study-border absolute inset-y-0 left-0 w-[280px] max-w-[85vw] overflow-y-auto border-r"
            >
              <div className="study-border flex items-center justify-between border-b px-4 py-3">
                <span className="font-mono text-xs font-semibold text-foreground">
                  Subjects & Units
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Center Reading Canvas */}
        <main className="study-print-area min-w-0 flex-1 px-4 py-8 sm:px-8 lg:py-10">
          {activeSubject ? (
            <div className="mx-auto max-w-3xl">
              {/* Subject Header */}
              <div className="study-border border-b pb-6">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="study-accent-text font-semibold tabular-nums">
                    {activeSubject.code}
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground tabular-nums">
                    {activeSubject.paperCount} papers tagged
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="study-mastery-text tabular-nums">
                    {activeSubject.repeatRate}% repeat rate
                  </span>
                </div>
                {pageHeading ? (
                  <>
                    <h1 className="mt-2 text-balance font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
                      {pageHeading}
                    </h1>
                    <h2 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-muted-foreground">
                      {activeSubject.code} · {activeSubject.title}
                    </h2>
                  </>
                ) : (
                  <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
                    {activeSubject.title}
                    {seoContext ? (
                      <span className="sr-only"> — {seoContext}</span>
                    ) : null}
                  </h1>
                )}
              </div>

              {/* TAB 1: IMPORTANT QUESTIONS */}
              {activeTab === 'questions' && (
                <div className="mt-6">
                  {/* Filter Bar */}
                  <div className="study-no-print mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRepeatOnly((v) => !v)}
                        className={cn(
                          'study-border rounded-full border px-3 py-1 font-mono text-xs transition-colors duration-150',
                          repeatOnly
                            ? 'study-pill-active font-medium'
                            : 'study-muted hover:text-foreground',
                        )}
                      >
                        Repeat ≥ 3×
                      </button>
                      {([7, 14] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            setMarksFilter((prev) => (prev === m ? null : m))
                          }
                          className={cn(
                            'study-border rounded-full border px-3 py-1 font-mono text-xs tabular-nums transition-colors duration-150',
                            marksFilter === m
                              ? 'study-pill-active font-medium'
                              : 'study-muted hover:text-foreground',
                          )}
                        >
                          {m} Marks
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setTestMe((v) => !v)
                        setRevealedIds({})
                      }}
                      className={cn(
                        'study-border inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs transition-colors duration-150',
                        testMe
                          ? 'study-pill-active font-medium'
                          : 'study-muted hover:text-foreground',
                      )}
                    >
                      {testMe ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      Test Me
                    </button>
                  </div>

                  {/* Question Cards */}
                  <div className="space-y-3">
                    {filteredQuestions.length === 0 ? (
                      <div className="study-surface study-border rounded-xl border p-8 text-center text-sm text-muted-foreground">
                        No questions match those filters.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setUnitFilter('all')
                            setRepeatOnly(false)
                            setMarksFilter(null)
                          }}
                          className="study-accent-text underline underline-offset-4"
                        >
                          Reset filters
                        </button>
                      </div>
                    ) : (
                      filteredQuestions.map((q) => {
                        const isDone = Boolean(doneMap[q.id])
                        const isExpanded = Boolean(expandedIds[q.id])
                        const lang = langMap[q.id] ?? 'en'
                        const isBlurred = testMe && !revealedIds[q.id]

                        return (
                          <article
                            key={q.id}
                            className="study-surface study-border rounded-xl border transition-colors duration-150"
                          >
                            <div className="flex items-start gap-3 p-4 sm:p-5">
                              <button
                                type="button"
                                onClick={() => toggleDone(q.id)}
                                aria-label={
                                  isDone ? 'Mark as not done' : 'Mark as done'
                                }
                                className={cn(
                                  'study-border mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors duration-150',
                                  isDone
                                    ? 'study-mastery-bg border-transparent text-white'
                                    : 'text-transparent hover:border-foreground/40',
                                )}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                                  <span className="study-elevated study-border rounded border px-1.5 py-0.5 text-muted-foreground">
                                    Unit {q.unit}
                                  </span>
                                  <span className="study-repeat-badge rounded-full px-2 py-0.5 font-semibold tabular-nums">
                                    Asked {q.repeatCount}×
                                  </span>
                                  <span className="text-muted-foreground tabular-nums">
                                    {q.marks}m
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
                                    <Clock className="h-3 w-3" />
                                    {q.estMinutes} min
                                  </span>
                                </div>

                                <h2
                                  className={cn(
                                    'mt-2.5 text-[15px] font-medium leading-snug text-foreground sm:text-base',
                                    isDone && 'line-through opacity-60',
                                  )}
                                >
                                  {q.question}
                                </h2>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap gap-1.5">
                                    {q.appearances.map((session) => (
                                      <span
                                        key={session}
                                        className="study-elevated study-border rounded border px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                                      >
                                        {session}
                                      </span>
                                    ))}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedIds((prev) => ({
                                        ...prev,
                                        [q.id]: !prev[q.id],
                                      }))
                                    }
                                    className="study-accent-text inline-flex items-center gap-1 font-mono text-xs font-medium"
                                  >
                                    {isExpanded ? 'Hide answer' : 'View answer'}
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

                            {/* Expandable Answer Drawer */}
                            {isExpanded && (
                              <div className="study-border border-t px-4 pb-5 pt-4 sm:px-5 sm:pl-12">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                  <div className="study-elevated study-border inline-flex rounded-lg border p-0.5 font-mono text-[11px]">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setLangMap((prev) => ({
                                          ...prev,
                                          [q.id]: 'en',
                                        }))
                                      }
                                      className={cn(
                                        'rounded-md px-2.5 py-1 transition-colors duration-150',
                                        lang === 'en'
                                          ? 'study-accent-bg font-medium text-white'
                                          : 'text-muted-foreground',
                                      )}
                                    >
                                      English
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setLangMap((prev) => ({
                                          ...prev,
                                          [q.id]: 'hi',
                                        }))
                                      }
                                      className={cn(
                                        'rounded-md px-2.5 py-1 transition-colors duration-150',
                                        lang === 'hi'
                                          ? 'study-accent-bg font-medium text-white'
                                          : 'text-muted-foreground',
                                      )}
                                    >
                                      Hinglish
                                    </button>
                                  </div>

                                  {isBlurred && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setRevealedIds((prev) => ({
                                          ...prev,
                                          [q.id]: true,
                                        }))
                                      }
                                      className="study-accent-text font-mono text-xs underline underline-offset-4"
                                    >
                                      Click to reveal
                                    </button>
                                  )}
                                </div>

                                <div
                                  onClick={() => {
                                    if (isBlurred) {
                                      setRevealedIds((prev) => ({
                                        ...prev,
                                        [q.id]: true,
                                      }))
                                    }
                                  }}
                                  className={cn(
                                    'study-text text-[15.5px] leading-relaxed transition-[filter] duration-150',
                                    isBlurred && 'cursor-pointer select-none blur-sm',
                                  )}
                                >
                                  {lang === 'en'
                                    ? q.answerEnglish
                                    : q.answerHinglish}
                                </div>

                                <div className="study-elevated study-border mt-4 flex items-start gap-2.5 rounded-lg border p-3 text-xs leading-relaxed text-muted-foreground">
                                  <Lightbulb
                                    aria-hidden="true"
                                    className="study-accent-text mt-0.5 h-3.5 w-3.5 shrink-0"
                                  />
                                  <span>
                                    <strong className="text-foreground">
                                      Exam tip:{' '}
                                    </strong>
                                    {q.examTip}
                                  </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                                  {q.youtubeRef ? (
                                    <a
                                      href={q.youtubeRef}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="study-accent-text hover:underline"
                                    >
                                      Watch explanation →
                                    </a>
                                  ) : (
                                    <span />
                                  )}
                                  <ReportPopover
                                    source="study"
                                    align="right"
                                    subjectCode={activeSubject.code}
                                    subjectTitle={activeSubject.title}
                                    questionId={q.id}
                                    questionUnit={q.unit}
                                    questionText={q.question}
                                  />
                                </div>
                              </div>
                            )}
                          </article>
                        )
                      })
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: PYQ PAPERS */}
              {activeTab === 'pyq' && (
                <div className="mt-6 space-y-2.5">
                  {activeSubject.papers.map((paper) => {
                    const key = `${paper.session}-${paper.year}`
                    const isPreview = previewPaper === key
                    return (
                      <div
                        key={key}
                        className="study-surface study-border rounded-xl border p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="study-elevated study-border flex h-9 w-9 items-center justify-center rounded-lg border">
                              <FileText className="study-accent-text h-4 w-4" />
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-foreground">
                                {activeSubject.code} · {paper.session} {paper.year}
                              </p>
                              <p className="font-mono text-[11px] text-muted-foreground">
                                Official RGPV Question Paper · Demo entry
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewPaper(isPreview ? null : key)
                              }
                              className="study-elevated study-border rounded-lg border px-3 py-1.5 font-mono text-xs text-foreground transition-colors duration-150"
                            >
                              {isPreview ? 'Close' : 'Preview'}
                            </button>
                            <button
                              type="button"
                              onClick={() => selectTab('questions')}
                              className="study-accent-text font-mono text-xs font-medium hover:underline"
                            >
                              Questions →
                            </button>
                          </div>
                        </div>
                        {isPreview && (
                          <p className="study-border mt-3 border-t pt-3 text-xs text-muted-foreground">
                            Direct PDF links will attach automatically once the
                            official paper bucket is connected. Meanwhile, all
                            tagged questions from {paper.session} {paper.year}{' '}
                            are ranked under the Important Qs tab.
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {/* TAB 3: SYLLABUS */}
              {activeTab === 'syllabus' && (
                <div className="mt-6 space-y-3">
                  {activeSubject.units.map((unit) => (
                    <button
                      key={unit.order}
                      type="button"
                      onClick={() => {
                        setUnitFilter(unit.order as 1 | 2 | 3 | 4 | 5)
                        selectTab('questions')
                      }}
                      className="study-surface study-border group w-full rounded-xl border p-5 text-left transition-colors duration-150 hover:border-foreground/25"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                          Unit {unit.order} · {unit.title}
                        </span>
                        <span className="study-accent-text font-mono text-xs tabular-nums">
                          {unit.repeatPercentage}% repeat
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
                        <div
                          className="study-accent-bg h-full rounded-full"
                          style={{ width: `${unit.repeatPercentage}%` }}
                        />
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {unit.topics.map((topic) => (
                          <span
                            key={topic}
                            className="study-elevated study-border rounded-md border px-2 py-0.5 text-xs text-muted-foreground"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* TAB 4: REVISION NOTES */}
              {activeTab === 'revision' && (
                <div className="mt-6">
                  <div className="study-no-print mb-5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="study-elevated study-border inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-medium text-foreground transition-colors duration-150"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print / Save PDF
                    </button>
                  </div>
                  <div className="space-y-4">
                    {activeSubject.revisionBlocks.map((block) => (
                      <section
                        key={block.title}
                        className="study-surface study-border rounded-xl border p-5"
                      >
                        <h2 className="font-display text-lg font-semibold text-foreground">
                          {block.title}
                        </h2>
                        {block.formula && (
                          <p className="study-elevated study-border mt-3 rounded-lg border px-3 py-2 font-mono text-xs text-foreground">
                            {block.formula}
                          </p>
                        )}
                        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
                          {block.bullets.map((b) => (
                            <li key={b} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="study-accent-text mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current"
                              />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mx-auto max-w-xl py-20 text-center text-sm text-muted-foreground">
              No subjects found for this branch and semester.
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
