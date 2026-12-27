import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { JsonLd } from '@/components/seo/json-ld'
import { Container } from '@/components/ui/section'
import { ObsidianCard, ObsidianCardGroup } from '@/components/ui/obsidian-surface'
import {
  getLiveSemesterDetail,
  mapApiSubjectListItemToStub,
} from '@/lib/api/catalog-adapter'
import {
  BRANCHES,
  SEMESTERS,
  getBranchById,
  isSubjectCurated,
} from '@/lib/data/study-catalog'
import { buildMetadata, jsonLdGraph, webPageSchema } from '@/lib/seo'
import { buildBreadcrumbJsonLd } from '@/lib/seo/rgpv-schema'
import {
  buildStudyUrl,
  normalizeBranchSlug,
  normalizeSemSlug,
} from '@/lib/study-navigation'

export const revalidate = 300
export const dynamicParams = true

export function generateStaticParams() {
  return BRANCHES.flatMap((branch) =>
    branch.semesters.map((sem) => ({
      branch: branch.id,
      sem,
    })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ branch: string; sem: string }>
}): Promise<Metadata> {
  const { branch: rawBranch, sem: rawSem } = await params
  const branchId = normalizeBranchSlug(rawBranch)
  const semId = normalizeSemSlug(rawSem)
  const branch = branchId ? getBranchById(branchId) : undefined
  const sem = semId ? SEMESTERS[semId] : undefined
  if (!branch || !sem) return { title: 'Semester Not Found | LastOption' }

  const title = `RGPV ${branch.shortLabel} ${sem.label} — Subjects, PYQs & Important Questions`
  const liveSem = await getLiveSemesterDetail(branch.id, sem.id)
  const subjects = liveSem ? liveSem.subjects.map(mapApiSubjectListItemToStub) : []
  const empty = subjects.length === 0
  const description = empty
    ? `RGPV ${branch.shortLabel} ${sem.label} papers are being indexed — no analyzed subjects are published for this semester yet. Request priority or send papers via feedback.`
    : `Subject directory for RGPV ${branch.shortLabel} ${sem.label}: ${subjects.length} subject pages, with fully analyzed repeat-ranked questions, solved PYQs, syllabus weightage and revision notes where available.`

  return buildMetadata({
    title,
    description,
    path: `/rgpv/${branch.id}/${sem.id}`,
    noIndex: empty,
    keywords: [
      `RGPV ${branch.shortLabel} ${sem.shortLabel}`,
      `RGPV ${branch.shortLabel} ${sem.shortLabel} PYQ`,
      `RGPV ${branch.shortLabel} ${sem.shortLabel} important questions`,
    ],
  })
}

export default async function RgpvSemesterDirectoryPage({
  params,
}: {
  params: Promise<{ branch: string; sem: string }>
}) {
  const { branch: rawBranch, sem: rawSem } = await params
  const branchId = normalizeBranchSlug(rawBranch)
  const semId = normalizeSemSlug(rawSem)
  if (!branchId || !semId) notFound()

  const branch = getBranchById(branchId)
  const sem = SEMESTERS[semId]
  if (!branch || !sem || !branch.semesters.includes(semId)) notFound()

  const liveSem = await getLiveSemesterDetail(branchId, semId)
  const subjects = liveSem ? liveSem.subjects.map(mapApiSubjectListItemToStub) : []

  const jsonLd = jsonLdGraph([
    webPageSchema({
      path: `/rgpv/${branch.id}/${sem.id}`,
      name: `RGPV ${branch.shortLabel} ${sem.label}`,
      description: `Subject directory for RGPV ${branch.label} ${sem.label}.`,
      type: 'CollectionPage',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'RGPV', path: '/rgpv' },
      { name: branch.shortLabel, path: `/rgpv/${branch.id}` },
      { name: sem.shortLabel, path: `/rgpv/${branch.id}/${sem.id}` },
    ]),
  ])

  return (
    <main className="min-h-screen bg-background pb-20 pt-24">
      <JsonLd data={jsonLd} />
      <Container className="max-w-5xl">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1 font-mono text-[11px] text-muted-foreground"
        >
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight aria-hidden="true" className="h-3 w-3" />
          <Link href="/rgpv" className="hover:text-foreground">
            RGPV
          </Link>
          <ChevronRight aria-hidden="true" className="h-3 w-3" />
          <Link href={`/rgpv/${branch.id}`} className="hover:text-foreground">
            {branch.shortLabel}
          </Link>
          <ChevronRight aria-hidden="true" className="h-3 w-3" />
          <span className="font-semibold text-primary">{sem.shortLabel}</span>
        </nav>

        <h1 className="mt-3 text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
          RGPV {branch.shortLabel} · {sem.label}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Choose a subject to open its repeat-ranked important questions, solved
          PYQ papers, unit weightage syllabus, and printable revision notes.
          Subjects marked “Analysis in progress” are honest index entries until
          their papers are checked.
        </p>

        {subjects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-border bg-surface/50 p-8 text-center">
            <p className="text-base font-medium text-foreground">
              Papers indexing for {branch.shortLabel} {sem.label}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Help us prioritize this semester by requesting it on the feedback
              page.
            </p>
            <Link
              href={`/feedback?category=missing-pyq&subject=${encodeURIComponent(`${branch.shortLabel}-${sem.shortLabel}`)}`}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Request via /feedback
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <ObsidianCardGroup className="mt-8 grid gap-4 sm:grid-cols-2">
            {subjects.map((subject) => {
              const curated = isSubjectCurated(subject)
              return (
              <ObsidianCard
                key={subject.code}
                tone={curated ? 'coral' : 'neutral'}
                interactive
                innerClassName="flex h-full flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                      {subject.code}
                    </span>
                    <span
                      className={
                        curated
                          ? 'font-mono text-[11px] tabular-nums text-repeat-400'
                          : 'font-mono text-[11px] text-muted-foreground'
                      }
                    >
                      {curated
                        ? `${subject.repeatRatePercent}% repeat · ${subject.papersChecked} papers`
                        : 'Analysis in progress'}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-foreground">
                    {subject.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {subject.entitySummary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11px]">
                  <Link
                    href={buildStudyUrl({
                      branch: branch.id,
                      sem: sem.id,
                      subject: subject.slug,
                      tab: 'questions',
                    })}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Important Qs
                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                  </Link>
                  <Link
                    href={buildStudyUrl({
                      branch: branch.id,
                      sem: sem.id,
                      subject: subject.slug,
                      tab: 'pyq',
                    })}
                    className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-muted-foreground hover:text-foreground"
                  >
                    PYQs
                  </Link>
                  <Link
                    href={buildStudyUrl({
                      branch: branch.id,
                      sem: sem.id,
                      subject: subject.slug,
                      tab: 'syllabus',
                    })}
                    className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-muted-foreground hover:text-foreground"
                  >
                    Syllabus
                  </Link>
                  <Link
                    href={buildStudyUrl({
                      branch: branch.id,
                      sem: sem.id,
                      subject: subject.slug,
                      tab: 'revision',
                    })}
                    className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-muted-foreground hover:text-foreground"
                  >
                    Notes
                  </Link>
                </div>
              </ObsidianCard>
              )
            })}
          </ObsidianCardGroup>
        )}
      </Container>
    </main>
  )
}
