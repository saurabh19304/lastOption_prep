import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/seo/json-ld'
import {
  BRANCHES,
  SEMESTERS,
  getSubjectsFor,
  type BranchId,
  type SemesterId,
  type StudyTab,
} from '@/lib/data/study-catalog'
import {
  breadcrumbSchema,
  buildMetadata,
  itemListSchema,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'
import { buildStudyUrl } from '@/lib/study-navigation'
import { StudyWorkspace } from '@/components/study/study-workspace'

const VALID_TABS: readonly StudyTab[] = [
  'questions',
  'pyq',
  'syllabus',
  'revision',
]

interface SemesterParams {
  uni: string
  branch: string
  sem: string
}

function resolveSemester({ uni, branch, sem }: SemesterParams) {
  const uniSlug = uni.toLowerCase()
  const branchObj = BRANCHES.find((b) => b.id === branch)
  const semObj =
    branchObj && branchObj.semesters.includes(sem as SemesterId)
      ? SEMESTERS[sem as SemesterId]
      : null

  if (!branchObj || !semObj || uniSlug !== 'rgpv') return null

  const subjects = getSubjectsFor(branchObj.id, semObj.id)
  if (subjects.length === 0) return null

  const uniUpper = uniSlug.toUpperCase()
  // First-year groups read better as "1st Year Group A (Physics Cycle)" than
  // "1st Yr Grp A" in titles, H1s and keywords.
  const shortContext =
    branchObj.id === 'first-year'
      ? `1st Year ${semObj.shortLabel.replace('Grp', 'Group')}`
      : `${branchObj.shortLabel} ${semObj.shortLabel}`
  const longContext =
    branchObj.id === 'first-year'
      ? `1st Year ${semObj.label}`
      : `${branchObj.shortLabel} ${semObj.label}`
  const path = `/study/${uniSlug}/${branchObj.id}/${semObj.id}`
  const title = `${uniUpper} ${longContext} Important Questions, PYQs & Notes`
  const subjectList = subjects
    .map((subject) => `${subject.code} ${subject.title}`)
    .join(', ')
  const description = `Study ${uniUpper} ${branchObj.label} ${semObj.label} on LastOption: repeat-ranked important questions, PYQ papers (2019–2025), syllabus and revision notes for ${subjectList}. Free, no login.`

  return {
    uniSlug,
    uniUpper,
    branchObj,
    semObj,
    subjects,
    path,
    title,
    description,
    shortContext,
    longContext,
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<SemesterParams>
}): Promise<Metadata> {
  const resolved = resolveSemester(await params)

  if (!resolved) {
    return {
      title: { absolute: 'Semester not found | LastOption' },
      robots: { index: false, follow: true },
    }
  }

  const {
    uniUpper,
    branchObj,
    semObj,
    subjects,
    path,
    title,
    description,
    shortContext,
    longContext,
  } = resolved
  const shortLabel = `${uniUpper} ${shortContext}`

  return buildMetadata({
    title,
    description,
    path,
    keywords: [
      `${shortLabel} important questions`,
      `${shortLabel} PYQ`,
      `${shortLabel} previous year question papers`,
      `${shortLabel} syllabus`,
      `${shortLabel} notes`,
      `${uniUpper} ${longContext} study material`,
      ...subjects.flatMap((subject) => [
        `${subject.code} important questions`,
        `${subject.code} PYQ`,
      ]),
      'lastoption',
    ],
    socialTitle: `${title} — LastOption`,
    socialDescription: `Repeat-ranked important questions, PYQs, syllabus and revision notes for ${shortLabel}: ${subjects
      .map((subject) => subject.code)
      .join(', ')}.`,
  })
}

export default async function StudyPage({
  params,
  searchParams,
}: {
  params: Promise<SemesterParams>
  searchParams: Promise<{ subject?: string; tab?: string }>
}) {
  const [{ uni, branch, sem }, sp] = await Promise.all([params, searchParams])
  const resolved = resolveSemester({ uni, branch, sem })

  if (!resolved) {
    notFound()
  }

  const {
    uniSlug,
    uniUpper,
    branchObj,
    semObj,
    subjects,
    path,
    title,
    description,
    longContext,
  } = resolved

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

  const jsonLd = jsonLdGraph([
    webPageSchema({
      path,
      name: title,
      description,
      type: 'CollectionPage',
    }),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'RGPV B.Tech Directory', path: '/rgpv' },
      {
        name: `${uniUpper} ${branchObj.label} · ${semObj.label}`,
        path,
      },
    ]),
    itemListSchema({
      name: `${uniUpper} ${branchObj.label} ${semObj.label} subjects`,
      path,
      items: subjects.map((subject) => ({
        name: `${subject.code} ${subject.title}`,
        path: buildStudyUrl({
          uni: uniSlug,
          branch: branchObj.id,
          sem: semObj.id,
          subject: subject.slug,
          tab: 'questions',
        }),
      })),
    }),
  ])

  return (
    <>
      <JsonLd data={jsonLd} />
      <StudyWorkspace
        uni={uniSlug}
        branchId={branchObj.id}
        semId={semObj.id}
        subjects={subjects}
        initialSubjectSlug={matchedSubject?.slug ?? subjects[0]?.slug ?? ''}
        initialTab={initialTab}
        pageHeading={`${uniUpper} ${longContext} Study Desk`}
      />
    </>
  )
}
