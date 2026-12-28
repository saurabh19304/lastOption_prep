import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PyqPaperViewer } from '@/components/study/pyq-paper-viewer'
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
  return buildSubjectMetadata(subject.branchId, subject.semId, subject, 'pyq')
}

export default async function SubjectPyqPage({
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
        { name: 'PYQ Papers', path: `${basePath}/pyq` },
      ]),
      buildLearningResourceJsonLd(
        subject.branchId,
        subject.semId,
        subject,
        'pyq',
      ),
    ],
  }

  return (
    <StudyCockpitShell
      branchId={subject.branchId}
      semId={subject.semId}
      subject={subject}
      activeTab="pyq"
    >
      <JsonLd data={jsonLd} />
      {curated ? (
        <PyqPaperViewer
          subjectCode={subject.code}
          subjectTitle={subject.title}
          papers={subject.pyqPapers}
        />
      ) : (
        <SubjectStubState
          branchId={subject.branchId}
          semId={subject.semId}
          subject={subject}
          tab="pyq"
        />
      )}
    </StudyCockpitShell>
  )
}
