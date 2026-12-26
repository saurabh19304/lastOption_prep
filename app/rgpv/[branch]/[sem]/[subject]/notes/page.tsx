import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DiagramFigure } from '@/components/study/diagram-figure'
import { PrintNotesButton } from '@/components/study/print-notes-button'
import { SubjectStubState } from '@/components/study/subject-stub-state'
import { StudyCockpitShell } from '@/components/study/study-cockpit-shell'
import { JsonLd } from '@/components/seo/json-ld'
import { getLiveSubject } from '@/lib/api/catalog-adapter'
import {
  BRANCHES,
  SEMESTERS,
  STUDY_SUBJECTS,
  isSubjectCurated,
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
    'revision',
  )
}

export default async function SubjectNotesPage({
  params,
}: {
  params: Promise<{ branch: string; sem: string; subject: string }>
}) {
  const { branch, sem, subject: rawSubject } = await params
  const subject = await getLiveSubject(normalizeSubjectSlug(rawSubject))
  if (!subject || subject.branchId !== branch || subject.semId !== sem) notFound()

  const curated = isSubjectCurated(subject)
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
    <StudyCockpitShell
      branchId={subject.branchId}
      semId={subject.semId}
      subject={subject}
      activeTab="revision"
    >
      <JsonLd data={jsonLd} />
      {curated ? (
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
              className="study-surface rounded-[20px] border p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-bold text-[var(--world-text)] sm:text-[22px]">
                {block.title}
              </h2>

              {block.formula ? (
                <div className="mt-4 rounded-xl border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-4 py-3 font-mono text-sm font-semibold text-[var(--world-accent)]">
                  {block.formula}
                </div>
              ) : null}

              <ul className="mt-5 max-w-[68ch] list-disc space-y-2.5 pl-6 font-reading text-[18px] leading-[1.7] text-[var(--world-text)] sm:text-[19px]">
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
      ) : (
        <SubjectStubState
          branchId={subject.branchId}
          semId={subject.semId}
          subject={subject}
          tab="revision"
        />
      )}
    </StudyCockpitShell>
  )
}
