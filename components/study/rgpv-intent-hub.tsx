import Link from 'next/link'
import { ArrowRight, BookOpen, FileText, ListChecks, Sparkles } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { ObsidianCard, ObsidianCardGroup } from '@/components/ui/obsidian-surface'
import {
  BRANCHES,
  SEMESTERS,
  type SemesterId,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { getLiveAllBranchDetails } from '@/lib/api/catalog-adapter'
import { buildStudyUrl } from '@/lib/study-navigation'
import { cn } from '@/lib/utils'

const INTENT_META: Record<
  StudyTab,
  {
    eyebrow: string
    title: string
    description: string
    href: string
    label: string
    icon: typeof Sparkles
  }
> = {
  questions: {
    eyebrow: 'RGPV · Important Questions',
    title: 'RGPV B.Tech Important Questions (Branch & Sem Wise)',
    description:
      'Repeat-ranked 7-mark and 14-mark RGPV exam questions with structured answers, key formulas, and inline technical diagrams.',
    href: '/rgpv/important-questions',
    label: 'Important Qs',
    icon: Sparkles,
  },
  pyq: {
    eyebrow: 'RGPV · Previous Year Papers',
    title: 'RGPV B.Tech Previous Year Question Papers (2022–2024)',
    description:
      'Browse session-wise RGPV question papers with archival sheet previews and step-by-step solved answers.',
    href: '/rgpv/previous-year-papers',
    label: 'PYQ Papers',
    icon: FileText,
  },
  syllabus: {
    eyebrow: 'RGPV · Syllabus & Weightage',
    title: 'RGPV B.Tech Syllabus Overlaid With Repeat %',
    description:
      'All 5 units for every branch and semester paired with historical marks weightage and MST tags.',
    href: '/rgpv/syllabus',
    label: 'Syllabus',
    icon: ListChecks,
  },
  revision: {
    eyebrow: 'RGPV · Revision Notes',
    title: 'RGPV B.Tech One-Page Revision Notes & Formulas',
    description:
      'Concise exam-eve cheat sheets, formula summaries, and printable schematics across all B.Tech branches.',
    href: '/rgpv/notes',
    label: 'Revision Notes',
    icon: BookOpen,
  },
}

export const INTENT_NAV_ITEMS = (
  ['questions', 'pyq', 'syllabus', 'revision'] as const
).map((id) => INTENT_META[id])

export function getIntentMeta(intent: StudyTab) {
  return INTENT_META[intent]
}

export async function RgpvIntentHub({ intent }: { intent: StudyTab }) {
  const meta = INTENT_META[intent]
  const liveBranchDetails = await getLiveAllBranchDetails()
  const detailBySlug = new Map(liveBranchDetails.map((d) => [d.branch.slug, d]))

  return (
    <main className="min-h-screen bg-background pb-20 pt-24">
      <Container className="max-w-6xl">
        <p className="text-kicker text-primary">{meta.eyebrow}</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
          {meta.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {meta.description}
        </p>

        {/* Intent hub navigation */}
        <nav
          aria-label="Resource hubs"
          className="mt-7 flex flex-wrap gap-2 border-b border-border pb-4"
        >
          {INTENT_NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = item.href === meta.href
            return (
              <Link
                key={item.href}
                href={item.href}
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

        {/* Branch -> Semester -> Subject index */}
        <div className="mt-10 space-y-12">
          {BRANCHES.map((branch) => {
            const branchDetail = detailBySlug.get(branch.id)
            const hasAny = branchDetail?.semesters.some((sem) => sem.subjects.length > 0) ?? false
            if (!hasAny || !branchDetail) return null

            return (
              <section key={branch.id} id={branch.id}>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 pb-2">
                  <Link
                    href={`/rgpv/${branch.id}`}
                    className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground hover:text-primary"
                  >
                    {branch.label}
                  </Link>
                  <Link
                    href={`/rgpv/${branch.id}`}
                    className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary"
                  >
                    View branch hub →
                  </Link>
                </div>

                <ObsidianCardGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {branchDetail.semesters.map((semRow) => {
                    const subjects = [...semRow.subjects].sort(
                      (a, b) => Number(b.papersChecked > 0) - Number(a.papersChecked > 0),
                    )
                    if (!subjects.length) return null
                    const semId = `sem-${semRow.semester}` as SemesterId
                    const sem = SEMESTERS[semId]

                    return (
                      <ObsidianCard
                        key={semId}
                        tone="neutral"
                        showGridTexture={false}
                        innerClassName="p-4"
                      >
                        <Link
                          href={`/rgpv/${branch.id}/${semId}`}
                          className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground hover:text-primary"
                        >
                          {sem?.label ?? `Semester ${semRow.semester}`}
                        </Link>
                        <ul className="mt-3 space-y-1">
                          {subjects.map((subject) => {
                            const ready = subject.papersChecked > 0 || subject.repeatRatePercent > 0
                            return (
                              <li key={subject.code}>
                                <Link
                                  href={buildStudyUrl({
                                    branch: branch.id,
                                    sem: semId,
                                    subject: subject.slug,
                                    tab: intent,
                                  })}
                                  className={cn(
                                    'group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-background',
                                    !ready && 'opacity-70 hover:opacity-100',
                                  )}
                                >
                                  <span className="min-w-0 flex-1 truncate">
                                    <span className="mr-2 font-mono text-xs font-semibold tabular-nums text-primary">
                                      {subject.code}
                                    </span>
                                    <span className="text-foreground">
                                      {subject.title}
                                    </span>
                                  </span>
                                  <span className="flex shrink-0 items-center gap-1.5">
                                    <span
                                      className={cn(
                                        'rounded px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em]',
                                        ready
                                          ? 'bg-primary/12 text-primary'
                                          : 'border border-border text-muted-foreground',
                                      )}
                                    >
                                      {ready ? 'Ready' : 'Indexing'}
                                    </span>
                                    <ArrowRight
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                                    />
                                  </span>
                                </Link>
                              </li>
                            )
                          })}
                        </ul>
                      </ObsidianCard>
                    )
                  })}
                </ObsidianCardGroup>
              </section>
            )
          })}
        </div>
      </Container>
    </main>
  )
}
