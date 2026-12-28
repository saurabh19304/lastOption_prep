import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { getLiveSubject } from '@/lib/api/catalog-adapter'
import { normalizeSubjectSlug } from '@/lib/study-navigation'

// Allow newly published backend subjects to resolve on demand via ISR.
export const dynamicParams = true

export default async function SubjectRouteLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ branch: string; sem: string; subject: string }>
}) {
  const { branch, sem, subject: rawSubject } = await params
  const subject = await getLiveSubject(normalizeSubjectSlug(rawSubject))

  if (
    !subject ||
    subject.branchId !== branch ||
    subject.semId !== sem
  ) {
    notFound()
  }

  return children
}
