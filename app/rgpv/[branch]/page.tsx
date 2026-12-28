import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { JsonLd } from '@/components/seo/json-ld'
import { Container } from '@/components/ui/section'
import {
  getLiveBranchDetail,
  mapApiSubjectListItemToStub,
} from '@/lib/api/catalog-adapter'
import {
  BRANCHES,
  SEMESTERS,
  getBranchById,
  isSubjectCurated,
  type SemesterId,
} from '@/lib/data/study-catalog'
import { buildMetadata, jsonLdGraph, webPageSchema } from '@/lib/seo'
import { buildBreadcrumbJsonLd } from '@/lib/seo/rgpv-schema'
import { buildStudyUrl, normalizeBranchSlug } from '@/lib/study-navigation'

export const revalidate = 300
export const dynamicParams = true

export function generateStaticParams() {
  return BRANCHES.map((branch) => ({ branch: branch.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ branch: string }>
}): Promise<Metadata> {
  const { branch: rawBranch } = await params
  const branchId = normalizeBranchSlug(rawBranch)
  const branch = branchId ? getBranchById(branchId) : undefined
  if (!branch) return { title: 'Branch Not Found | LastOption' }

  const title = `RGPV B.Tech ${branch.label} — PYQs, Important Questions & Syllabus`
  return buildMetadata({
    title,
    description: branch.description,
    path: `/rgpv/${branch.id}`,
    keywords: [
      `RGPV ${branch.shortLabel}`,
      `RGPV ${branch.shortLabel} PYQ`,
      `RGPV ${branch.shortLabel} important questions`,
      `RGPV ${branch.shortLabel} syllabus`,
    ],
  })
}

export default async function RgpvBranchHubPage({
  params,
}: {
  params: Promise<{ branch: string }>
}) {
  const { branch: rawBranch } = await params
  const branchId = normalizeBranchSlug(rawBranch)
  if (!branchId) notFound()

  const branch = getBranchById(branchId)
  if (!branch) notFound()

  const liveBranch = await getLiveBranchDetail(branchId)
  const subjectsBySem = new Map<SemesterId, ReturnType<typeof mapApiSubjectListItemToStub>[]>()
  if (liveBranch) {
    for (const semGroup of liveBranch.semesters) {
      subjectsBySem.set(
        `sem-${semGroup.semester}` as SemesterId,
        semGroup.subjects.map(mapApiSubjectListItemToStub),
      )
    }
  }

  const jsonLd = jsonLdGraph([
    webPageSchema({
      path: `/rgpv/${branch.id}`,
      name: `RGPV B.Tech ${branch.label}`,
      description: branch.description,
      type: 'CollectionPage',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'RGPV', path: '/rgpv' },
      { name: branch.shortLabel, path: `/rgpv/${branch.id}` },
    ]),
  ])

  return (
    <main className="min-h-screen bg-background pb-20 pt-24">
      <JsonLd data={jsonLd} />
      <Container className="max-w-6xl">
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
          <span className="font-semibold text-primary">{branch.shortLabel}</span>
        </nav>

        <h1 className="mt-3 text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
          RGPV B.Tech {branch.label}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {branch.description}
        </p>

        {/* Quick semester jump pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {branch.semesters.map((semId) => (
            <Link
              key={semId}
              href={`/rgpv/${branch.id}/${semId}`}
              className="rounded-full border border-border bg-surface/60 px-3 py-1 font-mono text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {SEMESTERS[semId].shortLabel}
            </Link>
          ))}
        </div>

        {/* Semester-wise crawlable HTML subject tables */}
        <div className="mt-10 space-y-10">
          {branch.semesters.map((semId) => {
            const sem = SEMESTERS[semId]
            const subjects = subjectsBySem.get(semId) ?? []

            return (
              <section key={semId} id={semId}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
                    {sem.label}
                  </h2>
                  <Link
                    href={`/rgpv/${branch.id}/${semId}`}
                    className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary"
                  >
                    Open semester →
                  </Link>
                </div>

                {subjects.length === 0 ? (
                  <div className="rounded-xl border border-border bg-surface/40 p-5 text-sm text-muted-foreground">
                    Papers indexing for {branch.shortLabel} {sem.shortLabel} —{' '}
                    <Link
                      href={`/feedback?category=missing-pyq&subject=${encodeURIComponent(`${branch.shortLabel}-${sem.shortLabel}`)}`}
                      className="font-medium text-primary underline underline-offset-2"
                    >
                      request via /feedback
                    </Link>
                    .
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-border bg-surface/30">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead className="border-b border-border bg-surface/60 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3 font-medium">Code</th>
                          <th className="px-4 py-3 font-medium">Subject</th>
                          <th className="px-4 py-3 font-medium">Papers</th>
                          <th className="px-4 py-3 font-medium">Repeat Rate</th>
                          <th className="px-4 py-3 text-right font-medium">
                            Resources
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70">
                        {subjects.map((subject) => {
                          const curated = isSubjectCurated(subject)
                          return (
                          <tr
                            key={subject.code}
                            className="transition-colors hover:bg-surface/60"
                          >
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">
                              {subject.code}
                            </td>
                            <td className="px-4 py-3 font-medium text-foreground">
                              <Link
                                href={buildStudyUrl({
                                  branch: branch.id,
                                  sem: semId,
                                  subject: subject.slug,
                                  tab: 'questions',
                                })}
                                className="hover:text-primary"
                              >
                                {subject.title}
                              </Link>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted-foreground">
                              {curated ? subject.papersChecked : '—'}
                            </td>
                            <td
                              className={
                                curated
                                  ? 'px-4 py-3 font-mono text-xs tabular-nums text-repeat-400'
                                  : 'px-4 py-3 font-mono text-[11px] text-muted-foreground'
                              }
                            >
                              {curated
                                ? `${subject.repeatRatePercent}%`
                                : 'In progress'}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex flex-wrap justify-end gap-1.5 font-mono text-[11px]">
                                <Link
                                  href={buildStudyUrl({
                                    branch: branch.id,
                                    sem: semId,
                                    subject: subject.slug,
                                    tab: 'questions',
                                  })}
                                  className="rounded border border-primary/35 bg-primary/10 px-2 py-0.5 text-primary hover:bg-primary/20"
                                >
                                  Important Qs
                                </Link>
                                <Link
                                  href={buildStudyUrl({
                                    branch: branch.id,
                                    sem: semId,
                                    subject: subject.slug,
                                    tab: 'pyq',
                                  })}
                                  className="rounded border border-border px-2 py-0.5 text-muted-foreground hover:text-foreground"
                                >
                                  PYQ
                                </Link>
                                <Link
                                  href={buildStudyUrl({
                                    branch: branch.id,
                                    sem: semId,
                                    subject: subject.slug,
                                    tab: 'syllabus',
                                  })}
                                  className="rounded border border-border px-2 py-0.5 text-muted-foreground hover:text-foreground"
                                >
                                  Syllabus
                                </Link>
                                <Link
                                  href={buildStudyUrl({
                                    branch: branch.id,
                                    sem: semId,
                                    subject: subject.slug,
                                    tab: 'revision',
                                  })}
                                  className="rounded border border-border px-2 py-0.5 text-muted-foreground hover:text-foreground"
                                >
                                  Notes
                                </Link>
                              </div>
                            </td>
                          </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )
          })}
        </div>
      </Container>
    </main>
  )
}
