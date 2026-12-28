import type { Metadata } from 'next'
import {
  BRANCHES,
  SEMESTERS,
  isSubjectCurated,
  type BranchId,
  type SemesterId,
  type StudySubject,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { buildMetadata } from '@/lib/seo'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { getCanonicalSubjectPath } from '@/lib/study-navigation'

/** Human-facing resource labels (tabs, JSON-LD names, headings). */
export const TAB_TITLE_LABEL: Record<StudyTab, string> = {
  questions: 'Important Questions',
  pyq: 'PYQ Papers & Solutions',
  syllabus: 'Syllabus & Unit Weightage',
  revision: 'Revision Notes & Formulas',
}

const TAB_META_SUFFIX: Record<StudyTab, string> = {
  questions: 'RGPV Important Questions',
  pyq: 'RGPV PYQ Papers & Solutions',
  syllabus: 'RGPV Syllabus & Unit Weightage',
  revision: 'RGPV Revision Notes & Formulas',
}

/** Suffix labels for the Study Mode resource tabs. */
export const TAB_SHORT_LABEL: Record<StudyTab, string> = {
  questions: 'Important Qs',
  pyq: 'PYQ Papers',
  syllabus: 'Syllabus',
  revision: 'Notes',
}

const SUBJECT_TITLE_MAX = 60

export interface BreadcrumbItem {
  name: string
  path: string
}

export interface SubjectFaqItem {
  question: string
  answer: string
}

/**
 * Builds a metadata title that never truncates the core `CODE Subject` name.
 * Tries the full label + brand first, then progressively shorter suffixes,
 * always landing on a string <= 60 characters where the core name allows it.
 */
export function buildSubjectTitle(
  subject: Pick<StudySubject, 'code' | 'title'>,
  tab: StudyTab,
): string {
  const core = `${subject.code} ${subject.title}`
  const candidates = [
    `${core} ${TAB_META_SUFFIX[tab]} | ${SITE_NAME}`,
    `${core} ${TAB_SHORT_LABEL[tab]} | ${SITE_NAME}`,
    `${core} ${TAB_SHORT_LABEL[tab]}`,
    `${core} | ${SITE_NAME}`,
    core,
  ]
  return (
    candidates.find((candidate) => candidate.length <= SUBJECT_TITLE_MAX) ??
    core
  )
}

export function buildSubjectMetadata(
  branchId: BranchId,
  semId: SemesterId,
  subject: StudySubject,
  tab: StudyTab,
): Metadata {
  const canonicalPath = getCanonicalSubjectPath(
    branchId,
    semId,
    subject.slug,
    tab,
  )
  const baseCanonicalPath = getCanonicalSubjectPath(
    branchId,
    semId,
    subject.slug,
    'questions',
  )
  const tabLabel = TAB_TITLE_LABEL[tab]
  const branchShort =
    BRANCHES.find((b) => b.id === branchId)?.shortLabel ?? branchId.toUpperCase()
  const semShort = SEMESTERS[semId]?.shortLabel ?? semId
  const curated = isSubjectCurated(subject)

  const title = buildSubjectTitle(subject, tab)
  const description = curated
    ? `${subject.code} ${subject.title} (${branchShort} ${semShort}) — ${subject.papersChecked} RGPV papers (2022–2024) analyzed, ${subject.repeatRatePercent}% repeat rate. Repeat-ranked answers, diagrams, and solved PYQs.`
    : `${subject.code} ${subject.title} (${branchShort} ${semShort}) RGPV B.Tech subject — full repeat-ranked analysis, solved PYQs, syllabus, and revision notes are in progress.`

  return buildMetadata({
    title,
    absoluteTitle: true,
    description,
    path: canonicalPath,
    keywords: [
      `${subject.code} ${subject.title}`,
      `${subject.code} RGPV`,
      `RGPV ${subject.title} ${tabLabel}`,
      `RGPV ${branchShort} ${semShort}`,
      'RGPV PYQ',
      'RGPV important questions',
      SITE_NAME,
    ],
    type: 'article',
    image: {
      url: `${SITE_URL}${baseCanonicalPath}/opengraph-image`,
      width: 1200,
      height: 630,
      alt: `${subject.code} ${subject.title} — ${tabLabel} | ${SITE_NAME}`,
    },
    noIndex: !curated,
  })
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http') ? item.path : `${SITE_URL}${item.path}`,
    })),
  }
}

export function buildLearningResourceJsonLd(
  branchId: BranchId,
  semId: SemesterId,
  subject: StudySubject,
  tab: StudyTab,
) {
  const canonicalPath = getCanonicalSubjectPath(
    branchId,
    semId,
    subject.slug,
    tab,
  )
  const branchLabel =
    BRANCHES.find((b) => b.id === branchId)?.label ?? branchId.toUpperCase()
  const semLabel = SEMESTERS[semId]?.label ?? semId

  return {
    '@type': 'LearningResource',
    name: `${subject.code} ${subject.title} — ${TAB_TITLE_LABEL[tab]}`,
    description: subject.entitySummary,
    url: `${SITE_URL}${canonicalPath}`,
    educationalLevel: 'Undergraduate B.Tech',
    learningResourceType: TAB_TITLE_LABEL[tab],
    inLanguage: 'en',
    isAccessibleForFree: true,
    ...(subject.lastVerified ? { dateModified: subject.lastVerified } : {}),
    provider: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: {
      '@type': 'Course',
      name: `${subject.code} ${subject.title}`,
      courseCode: subject.code,
      description: `RGPV ${branchLabel} ${semLabel} curriculum subject.`,
    },
  }
}

/**
 * Single source of truth for subject FAQ content. The same items power the
 * visible FAQ accordion and the FAQPage JSON-LD so they can never drift.
 */
export function buildSubjectFaqItems(subject: StudySubject): SubjectFaqItem[] {
  if (!isSubjectCurated(subject)) return []

  const topUnit = [...subject.unitWeightage].sort(
    (a, b) => b.marksAsked - a.marksAsked,
  )[0]
  const hasDiagrams = subject.questions.some(
    (q) => q.diagrams && q.diagrams.length > 0,
  )

  return [
    {
      question: `Which unit carries the highest marks weightage in ${subject.code} RGPV?`,
      answer: topUnit
        ? `Unit ${topUnit.unit} (${topUnit.title}) carries the highest historical weightage in ${subject.code}, with approximately ${topUnit.marksAsked} marks (${topUnit.weightPercent}% of analyzed questions).`
        : `All 5 units in ${subject.code} contribute equally across the RGPV question paper.`,
    },
    {
      question: `How many previous year papers are analyzed for ${subject.code}?`,
      answer: `${subject.papersChecked} RGPV previous-year exam papers (2022–2024) are analyzed for ${subject.code} ${subject.title}, showing an overall repeat rate of ${subject.repeatRatePercent}%.`,
    },
    {
      question: `Are diagram-based solutions included for ${subject.code}?`,
      answer: hasDiagrams
        ? `Yes. High-repeat ${subject.code} answers and solved PYQs include crisp inline technical diagrams with exam-drawing captions and zoom view.`
        : `${subject.code} includes structured step-by-step exam answers and comparison tables tailored for 7-mark and 14-mark RGPV questions.`,
    },
  ]
}

export function buildSubjectFaqJsonLd(subject: StudySubject) {
  return {
    '@type': 'FAQPage',
    mainEntity: buildSubjectFaqItems(subject).map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}
