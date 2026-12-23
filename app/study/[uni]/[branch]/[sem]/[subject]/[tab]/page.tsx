import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  BRANCHES,
  SEMESTERS,
  STUDY_SUBJECTS,
  getSubjectsFor,
  type BranchId,
  type SemesterId,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { SLUG_TO_TAB, TAB_TO_SLUG } from '@/lib/study-navigation'
import { StudyWorkspace } from '@/components/study/study-workspace'

const TAB_SEO: Record<
  StudyTab,
  { label: string; descSuffix: string }
> = {
  questions: {
    label: 'Important Questions',
    descSuffix:
      'repeat-ranked important questions with marks, session history, and English/Hinglish answers',
  },
  pyq: {
    label: 'PYQ Papers (2019–2025)',
    descSuffix:
      'previous year question papers (PYQs) organized session by session',
  },
  syllabus: {
    label: 'Syllabus & Repeat %',
    descSuffix:
      'complete 5-unit syllabus overlaid with historical repeat percentages',
  },
  revision: {
    label: 'Revision Notes & Formulas',
    descSuffix:
      '1-page exam revision cheat sheets, key bullets, and must-know formulas',
  },
}

const ALL_TAB_SLUGS = Object.values(TAB_TO_SLUG)

export function generateStaticParams() {
  const params: {
    uni: string
    branch: string
    sem: string
    subject: string
    tab: string
  }[] = []

  for (const s of STUDY_SUBJECTS) {
    for (const tab of ALL_TAB_SLUGS) {
      params.push({
        uni: 'rgpv',
        branch: s.branchId,
        sem: s.semId,
        subject: s.slug,
        tab,
      })
    }
  }
  return params
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    uni: string
    branch: string
    sem: string
    subject: string
    tab: string
  }>
}): Promise<Metadata> {
  const { uni, branch, sem, subject, tab } = await params
  const branchObj = BRANCHES.find((b) => b.id === branch)
  const semObj = SEMESTERS[sem as SemesterId]
  const resolvedTab = SLUG_TO_TAB[tab]
  const subj = STUDY_SUBJECTS.find(
    (s) => s.slug === subject.toLowerCase() && s.branchId === branch,
  )

  if (!branchObj || !semObj || !resolvedTab || !subj) {
    return { title: 'Subject not found — lastoption' }
  }

  const seo = TAB_SEO[resolvedTab]
  const uniUpper = uni.toUpperCase()
  const title = `${subj.code} ${subj.title} ${seo.label} | ${uniUpper} ${branchObj.shortLabel} ${semObj.shortLabel}`
  const description = `${uniUpper} ${branchObj.label} ${semObj.label} — ${subj.code} ${subj.title}: ${seo.descSuffix}. Ranked from ${subj.paperCount} past papers (${subj.repeatRate}% repeat rate).`

  return {
    title,
    description,
    keywords: [
      `${subj.code} ${seo.label}`,
      `${subj.code} PYQ`,
      `${subj.title} important questions`,
      `${uniUpper} ${branchObj.shortLabel} ${semObj.shortLabel}`,
      `${subj.title} previous year questions`,
      'lastoption',
    ],
  }
}

export default async function SubjectSeoPage({
  params,
}: {
  params: Promise<{
    uni: string
    branch: string
    sem: string
    subject: string
    tab: string
  }>
}) {
  const { uni, branch, sem, subject, tab } = await params
  const validBranch = BRANCHES.find((b) => b.id === branch)
  const validSem =
    validBranch && validBranch.semesters.includes(sem as SemesterId)
      ? SEMESTERS[sem as SemesterId]
      : null
  const resolvedTab = SLUG_TO_TAB[tab]

  if (!validBranch || !validSem || !resolvedTab) {
    notFound()
  }

  const subjects = getSubjectsFor(
    validBranch.id as BranchId,
    validSem.id as SemesterId,
  )

  const matched = subjects.find(
    (s) =>
      s.slug === subject.toLowerCase() ||
      s.code.toLowerCase() === subject.toLowerCase(),
  )

  if (!matched) {
    notFound()
  }

  return (
    <StudyWorkspace
      uni={uni}
      branchId={validBranch.id}
      semId={validSem.id}
      subjects={subjects}
      initialSubjectSlug={matched.slug}
      initialTab={resolvedTab}
    />
  )
}
