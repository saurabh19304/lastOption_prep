import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DiagramFigure } from '@/components/study/diagram-figure'
import { PrintNotesButton } from '@/components/study/print-notes-button'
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
    'revision',
  )
}

export default async function SubjectNotesPage({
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
        { name: 'Revision Notes', path: `${basePath}/notes` },
      ]),
      buildLearningResourceJsonLd(
        subject.branchId,
        subject.semId,
        subject,
        'revision',
      ),
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--world-muted)]">
            {subject.revisionBlocks.length} quick-revision{' '}
            {subject.revisionBlocks.length === 1 ? 'sheet' : 'sheets'}
          </p>
          <PrintNotesButton />
        </div>

        {subject.revisionBlocks.map((block) => (
          <section
            key={block.title}
            className="study-surface rounded-2xl border p-5 sm:p-6"
          >
            <h2 className="font-display text-lg font-semibold text-[var(--world-text)]">
              {block.title}
            </h2>

            {block.formula ? (
              <div className="mt-3 rounded-xl border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-3.5 py-2.5 font-mono text-xs font-semibold text-[var(--world-accent)] sm:text-sm">
                {block.formula}
              </div>
            ) : null}

            <ul className="mt-4 list-disc space-y-2 pl-5 font-reading text-[15.5px] leading-relaxed text-[var(--world-text)]">
              {block.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>

            {block.diagrams && block.diagrams.length > 0 ? (
              <div className="mt-4 space-y-3">
                {block.diagrams.map((diagram) => (
                  <DiagramFigure key={diagram.id} diagram={diagram} />
                ))}
              </div>
            ) : null}
          </section>
        ))}
      </div>
    </>
  )
}
