import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, FileText, ListChecks, Sparkles } from 'lucide-react'
import { Container } from '@/components/ui/section'
import {
  BRANCHES,
  SEMESTERS,
  getSubjectsFor,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { buildStudyUrl } from '@/lib/study-navigation'
import { cn } from '@/lib/utils'

const TAB_OPTIONS: readonly {
  id: StudyTab
  label: string
  subtitle: string
  icon: typeof Sparkles
}[] = [
  {
    id: 'questions',
    label: 'Important Qs',
    subtitle: 'Repeat-ranked exam questions with marks & answers',
    icon: Sparkles,
  },
  {
    id: 'pyq',
    label: 'PYQ Papers',
    subtitle: 'Previous year question papers (2019–2025)',
    icon: FileText,
  },
  {
    id: 'syllabus',
    label: 'Syllabus',
    subtitle: '5-unit syllabus overlaid with repeat %',
    icon: ListChecks,
  },
  {
    id: 'revision',
    label: 'Revision Notes',
    subtitle: '1-page cheat sheets & must-know formulas',
    icon: BookOpen,
  },
]

const VALID_TABS: readonly StudyTab[] = [
  'questions',
  'pyq',
  'syllabus',
  'revision',
]

export const metadata: Metadata = {
  title: 'RGPV B.Tech Subjects, PYQs & Important Questions | lastoption',
  description:
    'Browse every RGPV B.Tech branch, semester, and subject — direct links to repeat-ranked Important Questions, PYQ papers (2019–2025), Syllabus, and Revision Notes.',
}

export default async function RgpvDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const sp = await searchParams
  const activeTab: StudyTab = VALID_TABS.includes(sp.tab as StudyTab)
    ? (sp.tab as StudyTab)
    : 'questions'
  const activeMeta =
    TAB_OPTIONS.find((t) => t.id === activeTab) ?? TAB_OPTIONS[0]

  return (
    <main className="min-h-screen bg-background pb-20 pt-24">
      <Container className="max-w-5xl">
        <p className="text-kicker text-primary">RGPV · B.Tech Directory</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
          {activeMeta.label}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {activeMeta.subtitle}. Pick your branch and jump straight to any
          subject — every page is directly indexable and shareable.
        </p>

        {/* Resource switcher links (real crawlable URLs) */}
        <nav
          aria-label="Resource type"
          className="mt-7 flex flex-wrap gap-2 border-b border-border pb-4"
        >
          {TAB_OPTIONS.map((item) => {
            const Icon = item.icon
            const isActive = item.id === activeTab
            return (
              <Link
                key={item.id}
                href={
                  item.id === 'questions' ? '/rgpv' : `/rgpv?tab=${item.id}`
                }
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors',
                  isActive
                    ? 'border-primary/50 bg-primary/10 font-semibold text-primary'
                    : 'border-border bg-surface/50 text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Crawl-friendly Branch → Semester → Subject directory */}
        <div className="mt-10 space-y-12">
          {BRANCHES.map((branch) => (
            <section key={branch.id} id={branch.id}>
              <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-border/60 pb-2">
                <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
                  {branch.label}
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  {branch.semesters.length}{' '}
                  {branch.id === 'first-year' ? 'cycles' : 'semesters'}
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {branch.semesters.map((semId) => {
                  const sem = SEMESTERS[semId]
                  const subjects = getSubjectsFor(branch.id, semId)
                  if (!subjects.length) return null

                  return (
                    <div
                      key={semId}
                      className="rounded-xl border border-border bg-surface/40 p-4"
                    >
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        {sem.label}
                      </p>
                      <ul className="mt-3 space-y-1.5">
                        {subjects.map((subject) => (
                          <li key={subject.code}>
                            <Link
                              href={buildStudyUrl({
                                branch: branch.id,
                                sem: semId,
                                subject: subject.slug,
                                tab: activeTab,
                              })}
                              className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-background"
                            >
                              <span className="min-w-0 flex-1 truncate">
                                <span className="mr-2 font-mono text-xs font-semibold tabular-nums text-primary">
                                  {subject.code}
                                </span>
                                <span className="text-foreground">
                                  {subject.title}
                                </span>
                              </span>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </main>
  )
}
