'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  BookOpen,
  ChevronRight,
  FileText,
  ListChecks,
  Menu,
  Sparkles,
  Timer,
  X,
} from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { NavbarSearch } from '@/components/navbar-search'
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
import { cn } from '@/lib/utils'

const STUDY_COCKPIT_CSS = `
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
[data-world="study"] .study-pill-active {
  background-color: var(--world-accent-soft);
  border-color: var(--world-accent-border);
  color: var(--world-accent);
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

const TAB_ITEMS: readonly {
  id: StudyTab
  label: string
  suffix: string
  h1Suffix: string
  icon: typeof Sparkles
}[] = [
  { id: 'questions', label: 'Important Qs', suffix: '', h1Suffix: 'Important Questions', icon: Sparkles },
  { id: 'pyq', label: 'PYQ Papers', suffix: '/pyq', h1Suffix: 'PYQ Papers & Solutions', icon: FileText },
  { id: 'syllabus', label: 'Syllabus', suffix: '/syllabus', h1Suffix: 'Syllabus & Weightage', icon: ListChecks },
  { id: 'revision', label: 'Revision Notes', suffix: '/notes', h1Suffix: 'Revision Notes', icon: BookOpen },
]

function formatVerified(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Dec 2026'
  return date.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  })
}

export interface StudyCockpitShellProps {
  branchId: BranchId
  semId: SemesterId
  subject: StudySubject
  siblingSubjects: StudySubject[]
  children: ReactNode
}

export function StudyCockpitShell({
  branchId,
  semId,
  subject,
  siblingSubjects,
  children,
}: StudyCockpitShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const activeTab: StudyTab = pathname.endsWith('/pyq')
    ? 'pyq'
    : pathname.endsWith('/syllabus')
      ? 'syllabus'
      : pathname.endsWith('/notes')
        ? 'revision'
        : 'questions'

  const activeTabMeta =
    TAB_ITEMS.find((t) => t.id === activeTab) ?? TAB_ITEMS[0]

  const activeUnitParam = searchParams.get('unit') ?? 'all'

  useEffect(() => {
    saveStudyPref({ branch: branchId, sem: semId })
  }, [branchId, semId])

  const branchObj = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[1]
  const semObj = SEMESTERS[semId] ?? SEMESTERS['sem-7']
  const maxMarksAsked = Math.max(
    1,
    ...subject.unitWeightage.map((w) => w.marksAsked),
  )

  const baseSubjectPath = buildStudyUrl({
    branch: branchId,
    sem: semId,
    subject: subject.slug,
    tab: 'questions',
  })

  const setUnitFilter = (nextUnit: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (nextUnit === 'all') params.delete('unit')
    else params.set('unit', nextUnit)
    const qs = params.toString()
    router.replace(qs ? `${baseSubjectPath}?${qs}` : baseSubjectPath, {
      scroll: false,
    })
  }

  const handleBranchChange = (nextBranch: BranchId) => {
    const targetBranch = BRANCHES.find((b) => b.id === nextBranch)
    const nextSem = targetBranch?.semesters.includes(semId)
      ? semId
      : targetBranch?.semesters[0] ?? 'sem-3'
    saveStudyPref({ branch: nextBranch, sem: nextSem })
    router.push(`/rgpv/${nextBranch}/${nextSem}`)
  }

  const handleSemChange = (nextSem: SemesterId) => {
    saveStudyPref({ branch: branchId, sem: nextSem })
    router.push(`/rgpv/${branchId}/${nextSem}`)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col gap-6 p-4">
      {/* Branch + Semester switcher */}
      <div className="space-y-2.5">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--world-muted)]">
          RGPV Scope
        </p>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Select branch"
            value={branchId}
            onChange={(e) => handleBranchChange(e.target.value as BranchId)}
            className="rounded-lg border border-[var(--world-border-strong)] bg-[var(--world-elevated)] px-2.5 py-2 font-mono text-xs text-[var(--world-text)] outline-none focus:border-[var(--world-accent)]"
          >
            {BRANCHES.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.shortLabel}
              </option>
            ))}
          </select>
          <select
            aria-label="Select semester"
            value={semId}
            onChange={(e) => handleSemChange(e.target.value as SemesterId)}
            className="rounded-lg border border-[var(--world-border-strong)] bg-[var(--world-elevated)] px-2.5 py-2 font-mono text-xs text-[var(--world-text)] outline-none focus:border-[var(--world-accent)]"
          >
            {branchObj.semesters.map((id) => (
              <option key={id} value={id}>
                {SEMESTERS[id].shortLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sibling Subjects (real crawlable <Link> items) */}
      <div>
        <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--world-muted)]">
          {branchObj.shortLabel} · {semObj.shortLabel} Subjects
        </p>
        <ul className="space-y-1">
          {siblingSubjects.map((item) => {
            const isCurrent = item.slug === subject.slug
            const href = buildStudyUrl({
              branch: branchId,
              sem: semId,
              subject: item.slug,
              tab: activeTab,
            })
            return (
              <li key={item.code}>
                <Link
                  href={href}
                  scroll={false}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors',
                    isCurrent
                      ? 'study-pill-active font-semibold'
                      : 'border-transparent text-[var(--world-muted)] hover:bg-[var(--world-elevated)] hover:text-[var(--world-text)]',
                  )}
                >
                  <span className="shrink-0 font-mono text-[11px] tabular-nums">
                    {item.code}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.title}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Unit & MST Filter Tree */}
      <div>
        <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--world-muted)]">
          Unit &amp; MST Filter
        </p>
        <ul className="space-y-1 font-mono text-xs">
          {[
            { value: 'all', label: 'All Units (1–5)' },
            { value: 'mst1', label: 'MST-1 (Units 1–2)' },
            { value: 'mst2', label: 'MST-2 (Units 3–4)' },
            { value: '1', label: 'Unit 1' },
            { value: '2', label: 'Unit 2' },
            { value: '3', label: 'Unit 3' },
            { value: '4', label: 'Unit 4' },
            { value: '5', label: 'Unit 5' },
          ].map((entry) => {
            const isActive = activeUnitParam === entry.value
            const href =
              entry.value === 'all'
                ? baseSubjectPath
                : `${baseSubjectPath}?unit=${entry.value}`
            return (
              <li key={entry.value}>
                <Link
                  href={href}
                  scroll={false}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'block rounded-lg border px-2.5 py-1.5 transition-colors',
                    isActive
                      ? 'study-pill-active font-semibold'
                      : 'border-transparent text-[var(--world-muted)] hover:bg-[var(--world-elevated)] hover:text-[var(--world-text)]',
                  )}
                >
                  {entry.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )

  return (
    <div data-world="study" className="min-h-screen w-full">
      <style>{STUDY_COCKPIT_CSS}</style>

      {/* Sticky Study Cockpit Top Bar */}
      <header className="study-no-print sticky top-0 z-40 border-b border-[var(--world-border)] bg-[var(--world-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open subjects menu"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--world-border)] text-[var(--world-text)] lg:hidden"
            >
              <Menu aria-hidden="true" className="h-4 w-4" />
            </button>
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2"
              aria-label="lastoption home"
            >
              <Logo variant="auto" width={26} height={26} />
              <span className="hidden text-sm font-semibold tracking-tight text-[var(--world-text)] sm:inline">
                lastoption
              </span>
            </Link>

            <nav
              aria-label="Breadcrumb"
              className="hidden min-w-0 items-center gap-1 font-mono text-[11px] text-[var(--world-muted)] md:flex"
            >
              <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              <Link href="/rgpv" className="hover:text-[var(--world-text)]">
                RGPV
              </Link>
              <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              <Link
                href={`/rgpv/${branchId}`}
                className="hover:text-[var(--world-text)]"
              >
                {branchObj.shortLabel}
              </Link>
              <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              <Link
                href={`/rgpv/${branchId}/${semId}`}
                className="hover:text-[var(--world-text)]"
              >
                {semObj.shortLabel}
              </Link>
              <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              <span className="truncate font-semibold text-[var(--world-accent)]">
                {subject.code}
              </span>
            </nav>
          </div>

          {/* 4 Resource Tabs as real Next.js <Link scroll={false}> */}
          <nav
            aria-label="Subject resources"
            className="hidden h-full items-center gap-1 xl:flex"
          >
            {TAB_ITEMS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              const href = buildStudyUrl({
                branch: branchId,
                sem: semId,
                subject: subject.slug,
                tab: tab.id,
              })
              return (
                <Link
                  key={tab.id}
                  href={href}
                  scroll={false}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex h-full items-center gap-1.5 px-3 text-xs font-medium transition-colors',
                    isActive
                      ? 'text-[var(--world-accent)]'
                      : 'text-[var(--world-muted)] hover:text-[var(--world-text)]',
                  )}
                >
                  <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                  {tab.label}
                  {isActive ? (
                    <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[var(--world-accent)]" />
                  ) : null}
                </Link>
              )
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <NavbarSearch />
            <ThemeToggle />
            <Link
              href={buildPanicUrl({ course: subject.code })}
              className="study-panic-cta inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors"
            >
              <Timer aria-hidden="true" className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Panic Mode</span>
            </Link>
          </div>
        </div>

        {/* Mobile/Tablet Tab Strip */}
        <nav
          aria-label="Subject resources"
          className="flex items-center gap-1 overflow-x-auto border-t border-[var(--world-border)] px-4 py-1.5 xl:hidden"
        >
          {TAB_ITEMS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            const href = buildStudyUrl({
              branch: branchId,
              sem: semId,
              subject: subject.slug,
              tab: tab.id,
            })
            return (
              <Link
                key={tab.id}
                href={href}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors',
                  isActive
                    ? 'study-pill-active font-semibold'
                    : 'border-transparent text-[var(--world-muted)] hover:text-[var(--world-text)]',
                )}
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                {tab.label}
              </Link>
            )
          })}
        </nav>
      </header>

      {/* Main 2-column persistent shell */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="study-sidebar study-no-print sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[260px] shrink-0 overflow-y-auto border-r lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen ? (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="study-sidebar relative h-full w-[280px] overflow-y-auto border-r shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--world-border)] px-4 py-3">
                <span className="font-mono text-xs font-semibold text-[var(--world-text)]">
                  Subjects &amp; Filters
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--world-border)] text-[var(--world-text)]"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
              {sidebarContent}
            </aside>
          </div>
        ) : null}

        {/* Center Reading Canvas */}
        <main className="study-print-area min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-4xl">
            {/* Shared Subject Header */}
            <div className="pb-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--world-accent)]">
                {subject.code} · {subject.papersChecked} papers checked ·{' '}
                {subject.repeatRatePercent}% repeat rate · Verified{' '}
                {formatVerified(subject.lastVerified)}
              </p>
              <h1 className="mt-2 text-balance font-display text-2xl font-bold tracking-[-0.025em] text-[var(--world-text)] sm:text-3xl">
                {subject.title} ({subject.code}) — {activeTabMeta.h1Suffix}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--world-muted)]">
                {subject.entitySummary}
              </p>
            </div>

            {/* Interactive Unit Weightage Strip */}
            <section
              aria-label="Historical marks weightage by unit"
              className="study-no-print mb-6 grid grid-cols-2 gap-2 sm:grid-cols-5"
            >
              {subject.unitWeightage.map((unit) => {
                const isActive = activeUnitParam === String(unit.unit)
                const widthPct = Math.max(
                  14,
                  Math.round((unit.marksAsked / maxMarksAsked) * 100),
                )
                return (
                  <button
                    key={unit.unit}
                    type="button"
                    onClick={() =>
                      setUnitFilter(isActive ? 'all' : String(unit.unit))
                    }
                    className={cn(
                      'study-surface flex flex-col gap-1.5 rounded-xl border p-2.5 text-left transition-colors',
                      isActive
                        ? 'border-[var(--world-accent-border)] bg-[var(--world-accent-soft)]'
                        : 'hover:border-[var(--world-border-strong)]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[11px]">
                      <span
                        className={cn(
                          'font-semibold',
                          isActive
                            ? 'text-[var(--world-accent)]'
                            : 'text-[var(--world-text)]',
                        )}
                      >
                        U{unit.unit}
                      </span>
                      <span className="tabular-nums text-[var(--world-muted)]">
                        {unit.marksAsked}m
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--world-border)]">
                      <div
                        className="h-full rounded-full bg-[var(--world-accent)]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between font-mono text-[9.5px] text-[var(--world-muted)]">
                      <span>{unit.weightPercent}%</span>
                      <span>{unit.mstTag ?? 'End-Sem'}</span>
                    </div>
                  </button>
                )
              })}
            </section>

            {/* Active Tab Route Content */}
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
