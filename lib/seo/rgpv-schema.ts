import type { Metadata } from 'next'
import {
  BRANCHES,
  SEMESTERS,
  type BranchId,
  type SemesterId,
  type StudySubject,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { getCanonicalSubjectPath } from '@/lib/study-navigation'

const TAB_TITLE_LABEL: Record<StudyTab, string> = {
  questions: 'Important Questions',
  pyq: 'PYQ Papers & Solutions',
  syllabus: 'Syllabus & Unit Weightage',
  revision: 'Revision Notes & Formulas',
}

export interface BreadcrumbItem {
  name: string
  path: string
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
  const canonicalUrl = `${SITE_URL}${canonicalPath}`
  const tabLabel = TAB_TITLE_LABEL[tab]
  const branchShort =
    BRANCHES.find((b) => b.id === branchId)?.shortLabel ?? branchId.toUpperCase()
  const semShort = SEMESTERS[semId]?.shortLabel ?? semId

  const title = `${subject.code} ${subject.title} RGPV ${tabLabel} (2019–2026) | ${SITE_NAME}`
  const description = `${subject.code} ${subject.title} (${branchShort} ${semShort}) — ${subject.papersChecked} RGPV papers analyzed (${subject.repeatRatePercent}% repeat rate). Repeat-ranked answers, technical diagrams, and solved PYQs.`

  return {
    title: { absolute: title },
    description,
    keywords: [
      `${subject.code} ${subject.title}`,
      `${subject.code} RGPV`,
      `RGPV ${subject.title} ${tabLabel}`,
      `RGPV ${branchShort} ${semShort}`,
      'RGPV PYQ',
      'RGPV important questions',
      SITE_NAME,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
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
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: `${subject.code} ${subject.title} — ${TAB_TITLE_LABEL[tab]}`,
    description: subject.entitySummary,
    url: `${SITE_URL}${canonicalPath}`,
    educationalLevel: 'Undergraduate B.Tech',
    learningResourceType: TAB_TITLE_LABEL[tab],
    inLanguage: 'en',
    isAccessibleForFree: true,
    dateModified: subject.lastVerified,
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

export function buildSubjectFaqJsonLd(subject: StudySubject) {
  const topUnit = [...subject.unitWeightage].sort(
    (a, b) => b.marksAsked - a.marksAsked,
  )[0]
  const hasDiagrams = subject.questions.some(
    (q) => q.diagrams && q.diagrams.length > 0,
  )

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Which unit carries the highest marks weightage in ${subject.code} RGPV?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: topUnit
            ? `Unit ${topUnit.unit} (${topUnit.title}) carries the highest historical weightage in ${subject.code}, with approximately ${topUnit.marksAsked} marks (${topUnit.weightPercent}% of analyzed questions).`
            : `All 5 units in ${subject.code} contribute equally across the RGPV question paper.`,
        },
      },
      {
        '@type': 'Question',
        name: `How many previous year papers are analyzed for ${subject.code}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${subject.papersChecked} RGPV previous-year exam papers are analyzed for ${subject.code} ${subject.title}, showing an overall repeat rate of ${subject.repeatRatePercent}%.`,
        },
      },
      {
        '@type': 'Question',
        name: `Are diagram-based solutions included for ${subject.code}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: hasDiagrams
            ? `Yes. High-repeat ${subject.code} answers and solved PYQs include crisp inline technical diagrams with exam-drawing captions and zoom view.`
            : `${subject.code} includes structured step-by-step exam answers and comparison tables tailored for 7-mark and 14-mark RGPV questions.`,
        },
      },
    ],
  }
}
