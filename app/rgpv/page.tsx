import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CalendarCheck2, FileText } from 'lucide-react'
import { JsonLd } from '@/components/seo/json-ld'
import { Container } from '@/components/ui/section'
import { ObsidianCard, ObsidianCardGroup } from '@/components/ui/obsidian-surface'
import { INTENT_NAV_ITEMS } from '@/components/study/rgpv-intent-hub'
import {
  BRANCHES,
  SEMESTERS,
  type BranchId,
  type SemesterId,
} from '@/lib/data/study-catalog'
import { getLiveAllBranchDetails } from '@/lib/api/catalog-adapter'
import {
  breadcrumbSchema,
  buildMetadata,
  itemListSchema,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'
import { buildStudyUrl } from '@/lib/study-navigation'

const RGPV_TITLE =
  'RGPV B.Tech Previous Year Papers, Important Questions & Notes'

export const revalidate = 300

export const metadata: Metadata = buildMetadata({
  title: RGPV_TITLE,
  description:
    'RGPV B.Tech directory for all 9 branches plus 1st year — repeat-ranked important questions, solved PYQs, syllabus weightage and revision notes.',
  path: '/rgpv',
  keywords: [
    'RGPV B.Tech PYQ',
    'RGPV important questions',
    'RGPV previous year question papers',
    'RGPV syllabus',
    'RGPV CSE notes',
    'RGPV AIML',
    'RGPV ECE',
    'lastoption',
  ],
  socialTitle: `${RGPV_TITLE} | LastOption`,
  socialDescription:
    'RGPV B.Tech directory for all 9 branches plus 1st year — repeat-ranked important questions, solved PYQs, syllabus weightage and revision notes.',
})

export default async function RgpvDirectoryPage() {
  const liveBranchDetails = await getLiveAllBranchDetails()
  const branchCountMap = new Map<string, number>()
  const allSubjects: Array<{
    slug: string
    code: string
    title: string
    branchId: BranchId
    semId: SemesterId
    papersChecked: number
    repeatRatePercent: number
  }> = []

  for (const detail of liveBranchDetails) {
    let count = 0
    for (const sem of detail.semesters) {
      count += sem.subjects.length
      for (const s of sem.subjects) {
        allSubjects.push({
          slug: s.slug,
          code: s.code,
          title: s.title,
          branchId: s.canonicalBranchSlug as BranchId,
          semId: `sem-${s.canonicalSemester}` as SemesterId,
          papersChecked: s.papersChecked,
          repeatRatePercent: s.repeatRatePercent,
        })
      }
    }
    branchCountMap.set(detail.branch.slug, count)
  }

  const curatedSubjects = allSubjects.filter((s) => s.papersChecked > 0 || s.repeatRatePercent > 0)
  const curatedCount = curatedSubjects.length
  const totalCount = allSubjects.length
  const fullyAnalyzed = (curatedSubjects.length > 0 ? curatedSubjects : allSubjects).slice(0, 6)
  const description = `RGPV B.Tech directory for all 9 branches plus 1st year — ${totalCount} published subjects with repeat-ranked important questions, solved PYQs, syllabus weightage and revision notes.`

  const directoryJsonLd = jsonLdGraph([
    webPageSchema({
      path: '/rgpv',
      name: RGPV_TITLE,
      description,
      type: 'CollectionPage',
    }),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'RGPV B.Tech Directory', path: '/rgpv' },
    ]),
    itemListSchema({
      name: 'Published RGPV B.Tech subjects, PYQs and important questions',
      path: '/rgpv',
      items: allSubjects.slice(0, 30).map((subject) => {
        const branch = BRANCHES.find((b) => b.id === subject.branchId)
        const sem = SEMESTERS[subject.semId]
        return {
          name: `${subject.code} ${subject.title} — RGPV ${branch?.shortLabel ?? subject.branchId} ${sem?.shortLabel ?? subject.semId}`,
          path: buildStudyUrl({
            branch: subject.branchId,
            sem: subject.semId,
            subject: subject.slug,
            tab: 'questions',
          }),
        }
      }),
    }),
  ])

  return (
    <main className="min-h-screen bg-background pb-20 pt-24">
      <JsonLd data={directoryJsonLd} />
      <Container className="max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-kicker text-primary">RGPV · B.Tech Directory</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/60 px-3 py-1 font-mono text-[11px] text-muted-foreground">
            <CalendarCheck2 aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
            Last verified: Dec 2026
          </span>
        </div>

        <h1 className="mt-2 max-w-4xl text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
          {RGPV_TITLE}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Pick a resource hub or browse all 9 B.Tech branches plus canonical 1st
          year. Fully analyzed subjects render repeat-ranked answers, unit
          weightage, and technical diagrams directly in SSR HTML; remaining
          subject pages are honest index entries while analysis is in progress.
        </p>

        {/* 4 Direct Intent Shortcut Cards */}
        <ObsidianCardGroup className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INTENT_NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href} className="block h-full">
                <ObsidianCard
                  tone="coral"
                  interactive
                  showGridTexture
                  className="h-full"
                  innerClassName="flex h-full flex-col justify-between gap-4 p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      {item.label}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </ObsidianCard>
              </Link>
            )
          })}
        </ObsidianCardGroup>

        {/* All 9 Branches + Canonical 1st Year */}
        <section className="mt-14" aria-labelledby="branches-heading">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 pb-3">
            <h2
              id="branches-heading"
              className="font-display text-2xl font-bold tracking-[-0.02em] text-foreground"
            >
              All 9 Branches + 1st Year
            </h2>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {curatedCount} analyzed · {totalCount} published
            </span>
          </div>

          <ObsidianCardGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRANCHES.map((branch) => {
              const count = branchCountMap.get(branch.id) ?? 0
              return (
                <Link
                  key={branch.id}
                  href={`/rgpv/${branch.id}`}
                  className="block h-full"
                >
                  <ObsidianCard
                    tone={branch.id === 'cse' || branch.id === 'first-year' ? 'coral' : 'neutral'}
                    interactive
                    className="h-full"
                    innerClassName="flex h-full flex-col justify-between p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                          {branch.shortLabel}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {count} {count === 1 ? 'subject' : 'subjects'}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-semibold text-foreground">
                        {branch.label}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {branch.description}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-medium text-primary">
                      Browse {branch.semesters.length}{' '}
                      {branch.id === 'first-year' ? 'cycles' : 'semesters'}
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </ObsidianCard>
                </Link>
              )
            })}
          </ObsidianCardGroup>
        </section>

        {/* Fully Analyzed Subjects */}
        <section className="mt-14" aria-labelledby="recent-heading">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 pb-3">
            <h2
              id="recent-heading"
              className="font-display text-2xl font-bold tracking-[-0.02em] text-foreground"
            >
              Fully Analyzed Subjects
            </h2>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Includes diagrams &amp; solved PYQs
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fullyAnalyzed.map((subject) => (
              <Link
                key={subject.code}
                href={buildStudyUrl({
                  branch: subject.branchId,
                  sem: subject.semId,
                  subject: subject.slug,
                  tab: 'questions',
                })}
                className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-surface/50 p-4 transition-colors hover:border-primary/40 hover:bg-surface"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <FileText
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                    />
                    <span className="font-mono text-xs font-semibold text-primary">
                      {subject.code}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {subject.repeatRatePercent}% repeat
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-medium text-foreground">
                    {subject.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {subject.papersChecked} {subject.papersChecked === 1 ? 'paper' : 'papers'} checked
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            ))}
          </div>
        </section>
      </Container>
    </main>
  )
}
