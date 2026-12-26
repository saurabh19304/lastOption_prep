import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Clock } from 'lucide-react'
import { JsonLd } from '@/components/seo/json-ld'
import {
  BRANCHES,
  SEMESTERS,
  STUDY_SUBJECTS,
  getSubjectBySlug,
} from '@/lib/data/study-catalog'
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
  buildSubjectMetadata,
} from '@/lib/seo/rgpv-schema'
import {
  getCanonicalSubjectPath,
  normalizeSubjectSlug,
} from '@/lib/study-navigation'

export const revalidate = 86400

export function generateStaticParams() {
  return STUDY_SUBJECTS.map((subject) => ({
    branch: subject.branchId,
    sem: subject.semId,
    subject: subject.slug,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ branch: string; sem: string; subject: string }>
}): Promise<Metadata> {
  const { subject: rawSubject } = await params
  const subject = getSubjectBySlug(normalizeSubjectSlug(rawSubject))
  if (!subject) return { title: 'Subject Not Found | LastOption' }
  return buildSubjectMetadata(
    subject.branchId,
    subject.semId,
    subject,
    'syllabus',
  )
}

export default async function SubjectSyllabusPage({
  params,
}: {
  params: Promise<{ branch: string; sem: string; subject: string }>
}) {
  const { subject: rawSubject } = await params
  const subject = getSubjectBySlug(normalizeSubjectSlug(rawSubject))
  if (!subject) notFound()

  const branchShort =
    BRANCHES.find((b) => b.id === subject.branchId)?.shortLabel ??
    subject.branchId.toUpperCase()
  const semShort = SEMESTERS[subject.semId]?.shortLabel ?? subject.semId
  const basePath = getCanonicalSubjectPath(
    subject.branchId,
    subject.semId,
    subject.slug,
    'questions',
  )

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'RGPV', path: '/rgpv' },
        { name: branchShort, path: `/rgpv/${subject.branchId}` },
        { name: semShort, path: `/rgpv/${subject.branchId}/${subject.semId}` },
        { name: subject.code, path: basePath },
        { name: 'Syllabus', path: `${basePath}/syllabus` },
      ]),
      buildLearningResourceJsonLd(
        subject.branchId,
        subject.semId,
        subject,
        'syllabus',
      ),
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="space-y-4">
        {subject.units.map((unit) => {
          const weight = subject.unitWeightage.find(
            (w) => w.unit === unit.order,
          )
          return (
            <section
              key={unit.order}
              className="study-surface rounded-2xl border p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="rounded bg-[var(--world-accent-soft)] px-2 py-0.5 font-semibold text-[var(--world-accent)]">
                      Unit {unit.order}
                    </span>
                    <span className="study-repeat-badge rounded px-2 py-0.5 font-semibold tabular-nums">
                      {unit.repeatPercentage}% repeat
                    </span>
                    {weight ? (
                      <span className="rounded border border-[var(--world-border)] px-2 py-0.5 tabular-nums text-[var(--world-muted)]">
                        ~{weight.marksAsked} marks · {weight.mstTag ?? 'End-Sem'}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-2.5 text-base font-semibold text-[var(--world-text)] sm:text-lg">
                    {unit.title}
                  </h2>
                </div>

                <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--world-muted)]">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                  ~{unit.estMinutes} min
                </span>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--world-border)]">
                <div
                  className="h-full rounded-full bg-[var(--world-accent)]"
                  style={{ width: `${unit.repeatPercentage}%` }}
                />
              </div>

              <ul className="mt-4 flex flex-wrap gap-2">
                {unit.topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-lg border border-[var(--world-border)] bg-[var(--world-bg)]/60 px-2.5 py-1 text-xs text-[var(--world-text)]"
                  >
                    {topic}
                  </li>
                ))}
              </ul>

              <div className="mt-4 border-t border-[var(--world-border)] pt-3">
                <Link
                  href={`${basePath}?unit=${unit.order}`}
                  className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--world-accent)] hover:opacity-80"
                >
                  Open Unit {unit.order} important questions
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
