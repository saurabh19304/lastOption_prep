import {
  BRANCHES,
  SEMESTERS,
  getSubjectsFor,
  type SemesterId,
} from '@/lib/data/study-catalog'
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgImage,
} from '@/lib/og-image'
import { SLUG_TO_TAB } from '@/lib/study-navigation'

/* Dynamic social card for every subject/tab page. The page metadata points at
   this route so WhatsApp/X/LinkedIn previews show the exact paper + tab. */

export const alt =
  'LastOption — RGPV subject important questions, PYQ papers, syllabus and revision notes'
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE

const TAB_LABELS: Record<string, string> = {
  questions: 'Important Questions',
  pyq: 'PYQ Papers (2019–2025)',
  syllabus: 'Syllabus & Repeat %',
  revision: 'Revision Notes & Formulas',
}

export default async function SubjectOpengraphImage({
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
  const branchObj = BRANCHES.find((b) => b.id === branch)
  const semObj =
    branchObj && branchObj.semesters.includes(sem as SemesterId)
      ? SEMESTERS[sem as SemesterId]
      : null
  const resolvedTab = SLUG_TO_TAB[tab]
  const matched =
    branchObj && semObj
      ? getSubjectsFor(branchObj.id, semObj.id).find(
          (s) =>
            s.slug === subject.toLowerCase() ||
            s.code.toLowerCase() === subject.toLowerCase(),
        )
      : undefined

  const eyebrow = branchObj && semObj
    ? `${uni.toUpperCase()} ${branchObj.shortLabel} · ${semObj.label.toUpperCase()}`
    : 'RGPV B.TECH · EXAM PREP DESK'

  const title = matched ? `${matched.code} ${matched.title}` : 'RGPV B.Tech PYQs'
  const highlight = matched
    ? TAB_LABELS[resolvedTab ?? 'questions']
    : 'Important Questions & PYQs'

  return renderOgImage({
    eyebrow,
    title,
    highlight,
    subtitle: matched
      ? `${matched.paperCount} past papers mapped · ${matched.repeatRate}% repeat rate · marks, repeat count & answers ready before your exam.`
      : 'Repeat-ranked PYQs, syllabus and revision notes for RGPV B.Tech.',
    chips: matched
      ? [
          `${matched.questions.length} ranked questions`,
          `${matched.units.length} units`,
          'Free · No login',
        ]
      : ['Repeat-ranked', 'Free · No login'],
  })
}
