import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getSubject } from '@/lib/admin-export'
import { SubjectQuestionsClient } from '@/components/study/subject-questions-client'
import { SubjectStubState } from '@/components/study/subject-stub-state'
import { StudyCockpitShell } from '@/components/study/study-cockpit-shell'
import { BRANCHES, SEMESTERS, STUDY_SUBJECTS, isSubjectCurated, type BranchId, type SemesterId } from '@/lib/data/study-catalog'
import { normalizeSubjectSlug } from '@/lib/study-navigation'

export const revalidate = 0 // No static generation - always fetch from admin

export const dynamic = 'force-dynamic'

// Helper to safely normalize branch/sem params
function safeParseBranch(val: string): BranchId {
  const norm = val.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return (norm as BranchId) || 'cse'
}

function safeParseSem(val: string): SemesterId {
  const lower = val.trim().toLowerCase()
  if (lower === 'group-a' || lower === 'grp-a') return 'sem-1'
  if (lower === 'group-b' || lower === 'grp-b') return 'sem-2'
  if (/^[1-8]$/.test(lower)) return `sem-${lower}` as SemesterId
  return (lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') as SemesterId) || 'sem-7'
}

export async function generateStaticParams() {
  // We don't pre-generate - admin will provide data on-demand
  return []
}

export default async function SubjectImportantQuestionsPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const subject = await getSubject(slug)
  if (!subject) notFound()

  // Normalize branch/sem from the subject data
  const branchId = safeParseBranch(subject.branchId)
  const semId = safeParseSem(subject.semId)

  const curated = isSubjectCurated(subject)

  return (
    <StudyCockpitShell
      branchId={branchId}
      semId={semId}
      subject={subject}
      activeTab="questions"
    >
      {curated ? (
        <>
          <SubjectQuestionsClient
            subjectCode={subject.code}
            questions={subject.questions}
          />
          <p className="mt-4 text-sm text-[var(--lo-muted)]">
            Data loaded from admin panel
          </p>
        </>
      ) : (
        <SubjectStubState
          branchId={branchId}
          semId={semId}
          subject={subject}
          tab="questions"
        />
      )}
    </StudyCockpitShell>
  )
}