import type { ReactNode } from 'react'
import Link from 'next/link'
import {
  BookOpen,
  ChevronRight,
  FileText,
  ListChecks,
  Sparkles,
  Timer,
} from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { NavbarSearch } from '@/components/navbar-search'
import { StudyMobileMenu } from '@/components/study/study-mobile-menu'
import { StudyScopeSwitcher } from '@/components/study/study-scope-switcher'
import { StudyUnitFilter } from '@/components/study/study-unit-filter'
import { StudyUnitStrip } from '@/components/study/study-unit-strip'
import {
  BRANCHES,
  SEMESTERS,
  isSubjectCurated,
  type BranchId,
  type SemesterId,
  type StudySubject,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { getLiveSemesterDetail } from '@/lib/api/catalog-adapter'
import { buildPanicUrl, buildStudyUrl } from '@/lib/study-navigation'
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
[data-world="study"] .study-tick-high {
  background-color: #FF5A36;
}
[data-world="study"] .study-tick-high-text {
  color: #FF5A36;
}
html.light [data-world="study"] .study-tick-high {
  background-color: #C84326;
}
html.light [data-world="study"] .study-tick-high-text {
  color: #C84326;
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
  activeTab: StudyTab
  children: ReactNode
}

/**
 * Server-rendered Study Mode cockpit. All static chrome (header, breadcrumbs,
 * subject tabs, sidebar links, subject H1/summary/unit strip) is emitted in the
 * initial HTML; only the interactive controls are small client islands.
 */
export async function StudyCockpitShell({
  branchId,
  semId,
  subject,
  activeTab,
  children,
}: StudyCockpitShellProps) {
  const semDetail = await getLiveSemesterDetail(branchId, semId)
  const siblingSubjects = semDetail?.subjects ?? [
    {
      slug: subject.slug,
      code: subject.code,
      title: subject.title,
    },
  ]
  const activeTabMeta =
    TAB_ITEMS.find((t) => t.id === activeTab) ?? TAB_ITEMS[0]
  const curated = isSubjectCurated(subject)

  const branchObj = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[1]
  const semObj = SEMESTERS[semId] ?? SEMESTERS['sem-7']

  const baseSubjectPath = buildStudyUrl({
    branch: branchId,
    sem: semId,
    subject: subject.slug,
    tab: 'questions',
  })
  const questionCountByUnit = [1, 2, 3, 4, 5].map(
    (unit) => subject.questions.filter((q) => q.unit === unit).length,
  )

  const desktopSidebarContent = (
    <div className="flex h-full flex-col gap-6 p-4">
      {/* Sibling Subjects (real crawlable <Link> items) */}
      <div>
        <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--world-muted)]">
          {branchObj.shortLabel} · {semObj.shortLabel} Subjects
        </p>
        <ul className="space-y-1.5">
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
                  title={`${item.code} — ${item.title}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition-colors',
                    isCurrent
                      ? 'study-pill-active font-semibold'
                      : 'border-transparent text-[var(--world-muted)] hover:bg-[var(--world-elevated)] hover:text-[var(--world-text)]',
                  )}
                >
                  <span className="shrink-0 font-mono text-xs tabular-nums">
                    {item.code}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.title}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Unit & MST Filter Tree (Important Questions view only) */}
      {curated && activeTab === 'questions' ? (
        <StudyUnitFilter
          baseSubjectPath={baseSubjectPath}
          questionCountByUnit={questionCountByUnit}
        />
      ) : null}
    </div>
  )

  const mobileSidebarContent = (
    <div className="flex h-full flex-col gap-6 p-4">
      <StudyScopeSwitcher branchId={branchId} semId={semId} variant="sidebar" />
      {desktopSidebarContent}
    </div>
  )

  return (
    <div data-world="study" className="min-h-screen w-full">
      <style>{STUDY_COCKPIT_CSS}</style>

      {/* Sticky Study Cockpit Top Bar */}
      <header className="study-no-print sticky top-0 z-30 border-b border-[var(--world-border)] bg-[var(--world-bg)]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <StudyMobileMenu>{mobileSidebarContent}</StudyMobileMenu>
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
              className="hidden min-w-0 items-center gap-1.5 font-mono text-[11px] text-[var(--world-muted)] md:flex"
            >
              <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              <Link href="/rgpv" className="hover:text-[var(--world-text)]">
                RGPV
              </Link>
              <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              <StudyScopeSwitcher
                branchId={branchId}
                semId={semId}
                variant="breadcrumb"
              />
              <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              <span className="truncate font-semibold text-[var(--world-accent)]">
                {subject.code}
              </span>
            </nav>
          </div>

          {/* 4 Resource Tabs as real Next.js <Link scroll={false}> */}
          <nav
            aria-label="Subject resources"
            className="hidden h-full items-center gap-0.5 lg:flex"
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
          className="flex snap-x snap-mandatory items-center gap-1 overflow-x-auto border-t border-[var(--world-border)] px-3 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden"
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
                  'inline-flex shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-2 font-mono text-[11px] transition-colors',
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

      {/* Main layout: full-width centered on stub pages, sticky rail on curated subjects */}
      <div className="flex w-full">
        {/* Desktop Sidebar (only when curated content + unit filter justify the rail) */}
        {curated ? (
          <aside className="study-sidebar study-no-print sticky top-[calc(3.5rem+env(safe-area-inset-top))] hidden h-[calc(100vh-3.5rem-env(safe-area-inset-top))] w-[264px] shrink-0 overflow-y-auto border-r lg:block">
            {desktopSidebarContent}
          </aside>
        ) : null}

        {/* Center Reading Canvas */}
        <main className="study-print-area min-w-0 flex-1 px-4 py-5 pb-12 sm:px-9 sm:py-10">
          <div className="mx-auto max-w-5xl">
            {/* Compact sibling chips when sidebar is collapsed on stub pages */}
            {!curated && siblingSubjects.length > 1 ? (
              <nav
                aria-label={`${branchObj.shortLabel} ${semObj.shortLabel} subjects`}
                className="study-no-print mb-6 flex flex-wrap items-center gap-2"
              >
                {siblingSubjects.map((item) => {
                  const isCurrent = item.slug === subject.slug
                  const href = buildStudyUrl({
                    branch: branchId,
                    sem: semId,
                    subject: item.slug,
                    tab: activeTab,
                  })
                  return (
                    <Link
                      key={item.code}
                      href={href}
                      scroll={false}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors',
                        isCurrent
                          ? 'study-pill-active font-semibold'
                          : 'border-[var(--world-border)] bg-[var(--world-surface)] text-[var(--world-muted)] hover:border-[var(--world-accent-border)] hover:text-[var(--world-text)]',
                      )}
                    >
                      <span>{item.code}</span>
                      <span className="hidden font-sans sm:inline">{item.title}</span>
                    </Link>
                  )
                })}
              </nav>
            ) : null}
            {curated ? (
              <>
                {/* Shared Subject Header (compact on non-questions tabs so content starts above the fold) */}
                <div className={activeTab === 'questions' ? 'pb-5 sm:pb-7' : 'pb-4 sm:pb-5'}>
                  <p className="font-mono text-[11px] uppercase leading-relaxed tracking-[0.12em] text-[var(--world-accent)] sm:text-[13px] sm:tracking-[0.14em]">
                    {subject.code} · {subject.papersChecked} papers checked ·{' '}
                    {subject.repeatRatePercent}% repeat rate
                    {subject.lastVerified
                      ? ` · Verified ${formatVerified(subject.lastVerified)}`
                      : ''}
                  </p>
                  <h1 className="mt-1.5 text-balance font-display text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-[var(--world-text)] sm:mt-2 sm:text-3xl lg:text-[2.45rem] lg:leading-[1.12]">
                    {subject.title} ({subject.code}) — {activeTabMeta.h1Suffix}
                  </h1>
                  {activeTab === 'questions' && subject.entitySummary.trim() ? (
                    <p className="mt-2.5 max-w-3xl text-sm leading-[1.6] text-[var(--world-muted)] sm:mt-3 sm:text-[17px] sm:leading-[1.65]">
                      {subject.entitySummary}
                    </p>
                  ) : null}
                </div>

                {/* Unit Weightage Strip scoped to Important Questions so PYQ/Syllabus/Notes never eject users unexpectedly */}
                {activeTab === 'questions' ? (
                  <StudyUnitStrip
                    units={subject.unitWeightage}
                    baseSubjectPath={baseSubjectPath}
                    questionCount={subject.questions.length}
                  />
                ) : null}
              </>
            ) : null}

            {/* Active Tab Route Content */}
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
