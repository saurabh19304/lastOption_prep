import {
  BRANCHES,
  SEMESTERS,
  STUDY_SUBJECTS,
  getSubjectBySlug,
  isSubjectCurated,
} from '@/lib/data/study-catalog'
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgImage,
} from '@/lib/og-image'
import { normalizeSubjectSlug } from '@/lib/study-navigation'

/* Dynamic social card shared by every tab of a subject. Page metadata points
   at this route so WhatsApp/X/LinkedIn previews always show the subject. */

export const alt =
  'LastOption — RGPV subject important questions, PYQ papers, syllabus and revision notes'
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE

export function generateStaticParams() {
  return STUDY_SUBJECTS.map((subject) => ({
    branch: subject.branchId,
    sem: subject.semId,
    subject: subject.slug,
  }))
}

export default async function SubjectOpengraphImage({
  params,
}: {
  params: Promise<{ branch: string; sem: string; subject: string }>
}) {
  const { branch, sem, subject: rawSubject } = await params
  const subject = getSubjectBySlug(normalizeSubjectSlug(rawSubject))
  const branchObj = BRANCHES.find((b) => b.id === branch)
  const semObj = SEMESTERS[sem as keyof typeof SEMESTERS]
  const matched =
    subject && subject.branchId === branch && subject.semId === sem
      ? subject
      : undefined

  const eyebrow =
    branchObj && semObj
      ? `RGPV ${branchObj.shortLabel} · ${semObj.shortLabel.toUpperCase()}`
      : 'RGPV B.TECH · EXAM PREP DESK'

  if (!matched) {
    return renderOgImage({
      eyebrow,
      title: 'RGPV B.Tech PYQs',
      highlight: 'Important Questions & Notes',
      subtitle:
        'Repeat-ranked PYQs, syllabus and revision notes for RGPV B.Tech.',
      chips: ['Repeat-ranked', 'Free · No login'],
    })
  }

  const curated = isSubjectCurated(matched)

  return renderOgImage({
    eyebrow,
    title: `${matched.code} ${matched.title}`,
    highlight: curated
      ? 'Important Questions, PYQs & Notes'
      : 'Analysis in Progress',
    subtitle: curated
      ? `${matched.papersChecked} RGPV papers (2022–2024) analyzed · ${matched.repeatRatePercent}% repeat rate · repeat-ranked questions, solved PYQs and revision notes.`
      : 'Index entry for this RGPV B.Tech subject — full repeat-ranked analysis, solved PYQs and revision notes are in progress.',
    chips: curated
      ? [
          '2022–2024 papers',
          `${matched.papersChecked} papers checked`,
          'Free · No login',
        ]
      : ['Analysis in progress', 'Free · No login'],
  })
}
