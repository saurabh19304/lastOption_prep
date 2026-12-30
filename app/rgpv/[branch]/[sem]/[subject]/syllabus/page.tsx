import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { PrecisionTickMeter } from '@/components/study/precision-tick-meter'
import { SubjectStubState } from '@/components/study/subject-stub-state'
import { StudyCockpitShell } from '@/components/study/study-cockpit-shell'
import { JsonLd } from '@/components/seo/json-ld'
import { getLiveSubject } from '@/lib/api/catalog-adapter'
import {
  BRANCHES,
  SEMESTERS,
  STUDY_SUBJECTS,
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

export const revalidate = 300
export const dynamicParams = true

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
  const subject = await getLiveSubject(normalizeSubjectSlug(rawSubject))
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
  const { branch, sem, subject: rawSubject } = await params
  const subject = await getLiveSubject(normalizeSubjectSlug(rawSubject))
  if (!subject || subject.branchId !== branch || subject.semId !== sem) notFound()

  const curated = subject.units.some(
    (unit) =>
      unit.topics.length > 0 || unit.title.trim() !== `Unit ${unit.order}`,
  )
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
    <StudyCockpitShell
      branchId={subject.branchId}
      semId={subject.semId}
      subject={subject}
      activeTab="syllabus"
    >
      <JsonLd data={jsonLd} />
      {curated ? (
        <section
          aria-label="Unit-wise syllabus ledger"
          className="overflow-hidden rounded-xl border border-[var(--world-border)] bg-[var(--world-elevated)] divide-y divide-[var(--world-border)]"
        >
          {subject.units.map((unit) => {
            const weight = subject.unitWeightage.find(
              (w) => w.unit === unit.order,
            )
            const mstLabel =
              weight?.mstTag && weight.mstTag !== 'End-Sem'
                ? weight.mstTag.toUpperCase()
                : null
            const numeral = String(unit.order).padStart(2, '0')
            return (
              <div
                key={unit.order}
                className="group grid grid-cols-1 gap-4 px-5 py-5 transition-colors hover:bg-[var(--world-surface)] sm:px-6 sm:py-6 md:grid-cols-[72px_1fr_210px] md:gap-6"
              >
                {/* Left Index Gutter */}
                <div className="flex flex-row items-baseline gap-3 md:flex-col md:gap-1.5">
                  <span className="font-editorial text-3xl italic leading-none text-[var(--world-muted)]/60 transition-colors group-hover:text-[var(--world-accent)]">
                    {numeral}
                  </span>
                  {mstLabel ? (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--world-muted)]">
                      {mstLabel}
                    </span>
                  ) : null}
                </div>

                {/* Center Editorial Column */}
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold tracking-tight text-[var(--world-text)]">
                    {unit.title}
                  </h3>

                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {unit.topics.map((topic, topicIdx) => {
                      const isHighYield =
                        unit.repeatPercentage >= 80 && topicIdx === 0
                      return (
                        <li
                          key={topic}
                          className="inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--world-surface)] px-2.5 py-0.5 text-xs text-[var(--world-muted)]"
                        >
                          {isHighYield ? (
                            <span
                              aria-hidden="true"
                              className="h-1 w-1 rounded-full bg-[var(--world-accent)]"
                            />
                          ) : null}
                          {topic}
                        </li>
                      )
                    })}
                  </ul>

                  <div className="mt-4">
                    <Link
                      href={`${basePath}?unit=${unit.order}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--world-accent)] transition-opacity hover:opacity-80"
                    >
                      Open Unit {unit.order} questions
                      <ArrowRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </div>

                {/* Right Telemetry Column */}
                <div className="flex flex-row items-center justify-between gap-3 md:flex-col md:items-start md:justify-center md:border-l md:border-[var(--world-border)] md:pl-5">
                  <PrecisionTickMeter value={unit.repeatPercentage} />
                  <p className="font-mono text-xs tabular-nums text-[var(--world-muted)]">
                    {weight ? `~${weight.marksAsked} marks` : '—'} · ~
                    {unit.estMinutes} min
                  </p>
                </div>
              </div>
            )
          })}
          <div className="flex flex-wrap gap-x-4 gap-y-1 px-5 py-2.5 font-mono text-[10px] text-[var(--world-muted)] sm:px-6">
            <span>MST-1: Units 1–2</span>
            <span>MST-2: Units 3–4</span>
            <span>End-Sem: all 5 units</span>
          </div>
        </section>
      ) : (
        <SubjectStubState
          branchId={subject.branchId}
          semId={subject.semId}
          subject={subject}
          tab="syllabus"
        />
      )}
    </StudyCockpitShell>
  )
}
