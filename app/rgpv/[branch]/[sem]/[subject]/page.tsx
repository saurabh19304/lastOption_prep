import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SubjectQuestionsClient } from '@/components/study/subject-questions-client'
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
  buildSubjectFaqJsonLd,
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
    'questions',
  )
}

export default async function SubjectImportantQuestionsPage({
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
  const canonicalPath = getCanonicalSubjectPath(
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
        { name: subject.code, path: canonicalPath },
      ]),
      buildLearningResourceJsonLd(
        subject.branchId,
        subject.semId,
        subject,
        'questions',
      ),
      buildSubjectFaqJsonLd(subject),
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <Suspense fallback={null}>
        <SubjectQuestionsClient
          subjectCode={subject.code}
          questions={subject.questions}
        />
      </Suspense>
    </>
  )
}
