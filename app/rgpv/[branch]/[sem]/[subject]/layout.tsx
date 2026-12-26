import { Suspense, type ReactNode } from 'react'
import { notFound, permanentRedirect } from 'next/navigation'
import { StudyCockpitShell } from '@/components/study/study-cockpit-shell'
import {
  getSubjectBySlug,
  getSubjectsFor,
} from '@/lib/data/study-catalog'
import {
  getFirstYearCanonicalSem,
  normalizeBranchSlug,
  normalizeSemSlug,
  normalizeSubjectSlug,
} from '@/lib/study-navigation'

export default async function SubjectCockpitLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ branch: string; sem: string; subject: string }>
}) {
  const { branch: rawBranch, sem: rawSem, subject: rawSubject } = await params
  const branchId = normalizeBranchSlug(rawBranch)
  const semId = normalizeSemSlug(rawSem)
  const subjectSlug = normalizeSubjectSlug(rawSubject)

  if (!branchId || !semId || !subjectSlug) notFound()

  // Canonicalize 1st-year BT-101..BT-206 codes and normalized slugs cleanly.
  const firstYearSem = getFirstYearCanonicalSem(subjectSlug)
  const canonicalBranch = firstYearSem ? 'first-year' : branchId
  const canonicalSem = firstYearSem ?? semId

  if (
    rawBranch !== canonicalBranch ||
    rawSem !== canonicalSem ||
    rawSubject !== subjectSlug
  ) {
    permanentRedirect(`/rgpv/${canonicalBranch}/${canonicalSem}/${subjectSlug}`)
  }

  const subject = getSubjectBySlug(subjectSlug)
  if (!subject) notFound()

  const siblingSubjects = getSubjectsFor(subject.branchId, subject.semId)

  return (
    <Suspense fallback={<div data-world="study" className="min-h-screen" />}>
      <StudyCockpitShell
        branchId={subject.branchId}
        semId={subject.semId}
        subject={subject}
        siblingSubjects={siblingSubjects}
      >
        {children}
      </StudyCockpitShell>
    </Suspense>
  )
}
