import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { JsonLd } from '@/components/seo/json-ld'
import {
  BRANCHES,
  SEMESTERS,
  STUDY_SUBJECTS,
  getSubjectsFor,
  type BranchId,
  type SemesterId,
  type StudyTab,
} from '@/lib/data/study-catalog'
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdGraph,
  learningResourceSchema,
  quizSchema,
  webPageSchema,
} from '@/lib/seo'
import { SLUG_TO_TAB, TAB_TO_SLUG } from '@/lib/study-navigation'
import { StudyWorkspace } from '@/components/study/study-workspace'

const TAB_SEO: Record<
  StudyTab,
  { label: string; descSuffix: string }
> = {
  questions: {
    label: 'Important Questions',
    descSuffix:
      'repeat-ranked important questions with marks, repeat count, session history, and English/Hinglish answers',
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

export const revalidate = 86400

const ALL_TAB_SLUGS = Object.values(TAB_TO_SLUG)

interface SubjectParams {
  uni: string
  branch: string
  sem: string
  subject: string
  tab: string
}

function resolveSubjectRoute({
  uni,
  branch,
  sem,
  subject,
  tab,
}: SubjectParams) {
  const uniSlug = uni.toLowerCase()
  const branchObj = BRANCHES.find((b) => b.id === branch)
  const semObj =
    branchObj && branchObj.semesters.includes(sem as SemesterId)
      ? SEMESTERS[sem as SemesterId]
      : null
  const resolvedTab = SLUG_TO_TAB[tab]

  if (uniSlug !== 'rgpv' || !branchObj || !semObj || !resolvedTab) return null

  const subjects = getSubjectsFor(branchObj.id, semObj.id)
  const matched = subjects.find(
    (s) =>
      s.slug === subject.toLowerCase() ||
      s.code.toLowerCase() === subject.toLowerCase(),
  )

  if (!matched) return null

  const seo = TAB_SEO[resolvedTab]
  const uniUpper = uniSlug.toUpperCase()
  // First-year groups read better as "1st Year Group A (Physics Cycle)" than
  // "1st Yr Grp A" in titles, keywords and machine-readable metadata.
  const shortContext =
    branchObj.id === 'first-year'
      ? `1st Year ${semObj.shortLabel.replace('Grp', 'Group')}`
      : `${branchObj.shortLabel} ${semObj.shortLabel}`
  const longContext =
    branchObj.id === 'first-year'
      ? `1st Year ${semObj.label}`
      : `${branchObj.shortLabel} ${semObj.label}`
  const canonicalTabSlug = TAB_TO_SLUG[resolvedTab]
  const path = `/study/${uniSlug}/${branchObj.id}/${semObj.id}/${matched.slug}/${canonicalTabSlug}`
  const semesterPath = `/study/${uniSlug}/${branchObj.id}/${semObj.id}`
  const title = `${matched.code} ${matched.title} ${seo.label} — ${uniUpper} ${shortContext}`
  const description = `${uniUpper} ${branchObj.label} ${semObj.label} — ${matched.code} ${matched.title}: ${seo.descSuffix}. Ranked from ${matched.paperCount} past papers (${matched.repeatRate}% repeat rate).`
  const keywords = [
    `${matched.code} ${seo.label}`,
    `${matched.code} important questions`,
    `${matched.code} PYQ`,
    `${matched.code} previous year question papers`,
    `${matched.title} ${uniUpper}`,
    `${matched.title} important questions`,
    `${uniUpper} ${longContext} ${matched.code}`,
    `${uniUpper} ${longContext} ${matched.title}`,
    'lastoption',
  ]

  return {
    uniSlug,
    uniUpper,
    branchObj,
    semObj,
    matched,
    resolvedTab,
    seo,
    canonicalTabSlug,
    path,
    semesterPath,
    title,
    description,
    keywords,
    shortContext,
    longContext,
  }
}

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
  params: Promise<SubjectParams>
}): Promise<Metadata> {
  const resolved = resolveSubjectRoute(await params)

  if (!resolved) {
    return {
      title: { absolute: 'Subject not found | LastOption' },
      robots: { index: false, follow: true },
    }
  }

  const {
    uniUpper,
    branchObj,
    semObj,
    matched,
    seo,
    path,
    title,
    description,
    keywords,
    longContext,
  } = resolved

  return buildMetadata({
    title,
    description,
    path,
    keywords,
    socialTitle: `${title} | LastOption`,
    socialDescription: `${matched.code} ${matched.title} for ${uniUpper} ${longContext}: ${seo.descSuffix}. Ranked from ${matched.paperCount} papers.`,
    image: {
      url: `${path}/opengraph-image`,
      width: 1200,
      height: 630,
      alt: `${matched.code} ${matched.title} ${seo.label} — RGPV ${longContext} | LastOption`,
    },
  })
}

export default async function SubjectSeoPage({
  params,
}: {
  params: Promise<SubjectParams>
}) {
  const raw = await params
  const resolved = resolveSubjectRoute(raw)

  if (!resolved) {
    notFound()
  }

  const {
    uniSlug,
    uniUpper,
    branchObj,
    semObj,
    matched,
    resolvedTab,
    seo,
    canonicalTabSlug,
    path,
    semesterPath,
    title,
    description,
    longContext,
  } = resolved

  // Consolidate duplicate aliases (e.g. /questions, /revision or code casing)
  // onto the single canonical tab URL.
  if (
    raw.uni !== uniSlug ||
    raw.subject !== matched.slug ||
    raw.tab !== canonicalTabSlug
  ) {
    permanentRedirect(path)
  }

  const pageName = `${matched.code} ${matched.title} ${seo.label} — ${uniUpper} ${branchObj.shortLabel} ${semObj.shortLabel}`
  const courseName = `${uniUpper} ${branchObj.label} ${semObj.label} — ${matched.code} ${matched.title}`
  const learningResource = learningResourceSchema({
    path,
    name: pageName,
    description,
    resourceType: seo.label,
    teaches: matched.units.map(
      (unit) => `Unit ${unit.order}: ${unit.title}`,
    ),
    aboutName: `${matched.code} ${matched.title}`,
    courseName,
    coursePath: semesterPath,
  })

  const jsonLd = jsonLdGraph([
    webPageSchema({
      path,
      name: pageName,
      description,
      type: 'CollectionPage',
    }),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'RGPV B.Tech Directory', path: '/rgpv' },
      {
        name: `${uniUpper} ${branchObj.label} · ${semObj.label}`,
        path: semesterPath,
      },
      {
        name: `${matched.code} ${matched.title} — ${seo.label}`,
        path,
      },
    ]),
    learningResource,
    ...(resolvedTab === 'questions'
      ? [
          quizSchema({
            path,
            name: `${pageName} — practice questions`,
            description,
            aboutName: `${matched.code} ${matched.title}`,
            questions: matched.questions.map((question) => ({
              question: question.question,
              answer: question.answerEnglish,
            })),
          }),
        ]
      : []),
  ])

  const subjects = getSubjectsFor(
    branchObj.id as BranchId,
    semObj.id as SemesterId,
  )

  return (
    <>
      <JsonLd data={jsonLd} />
      <StudyWorkspace
        uni={uniSlug}
        branchId={branchObj.id}
        semId={semObj.id}
        subjects={subjects}
        initialSubjectSlug={matched.slug}
        initialTab={resolvedTab}
        seoContext={`${seo.label} for ${uniUpper} ${longContext}`}
      />
    </>
  )
}
