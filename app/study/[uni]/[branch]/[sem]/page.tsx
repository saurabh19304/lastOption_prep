import { notFound } from 'next/navigation'
import {
  BRANCHES,
  SEMESTERS,
  getSubjectsFor,
  type BranchId,
  type SemesterId,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { StudyWorkspace } from '@/components/study/study-workspace'

const VALID_TABS: readonly StudyTab[] = [
  'questions',
  'pyq',
  'syllabus',
  'revision',
]

export default async function StudyPage({
  params,
  searchParams,
}: {
  params: Promise<{ uni: string; branch: string; sem: string }>
  searchParams: Promise<{ subject?: string; tab?: string }>
}) {
  const { uni, branch, sem } = await params
  const sp = await searchParams

  const validBranch = BRANCHES.find((b) => b.id === branch)
  const validSem =
    validBranch && validBranch.semesters.includes(sem as SemesterId)
      ? SEMESTERS[sem as SemesterId]
      : null

  if (!validBranch || !validSem) {
    notFound()
  }

  const subjects = getSubjectsFor(
    validBranch.id as BranchId,
    validSem.id as SemesterId,
  )

  const initialTab: StudyTab = VALID_TABS.includes(sp.tab as StudyTab)
    ? (sp.tab as StudyTab)
    : 'questions'

  const matchedSubject = sp.subject
    ? subjects.find(
        (s) =>
          s.slug === sp.subject?.toLowerCase() ||
          s.code.toLowerCase() === sp.subject?.toLowerCase(),
      )
    : undefined

  return (
    <StudyWorkspace
      uni={uni}
      branchId={validBranch.id}
      semId={validSem.id}
      subjects={subjects}
      initialSubjectSlug={matchedSubject?.slug ?? subjects[0]?.slug ?? ''}
      initialTab={initialTab}
    />
  )
}
