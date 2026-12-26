import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { getSubjectBySlug } from '@/lib/data/study-catalog'
import { normalizeSubjectSlug } from '@/lib/study-navigation'

// Only generated branch/semester/subject params exist; anything else 404s.
export const dynamicParams = false

export default async function SubjectRouteLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ branch: string; sem: string; subject: string }>
}) {
  const { branch, sem, subject: rawSubject } = await params
  const subject = getSubjectBySlug(normalizeSubjectSlug(rawSubject))

  if (
    !subject ||
    subject.branchId !== branch ||
    subject.semId !== sem
  ) {
    notFound()
  }

  return children
}
