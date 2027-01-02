import 'server-only'
import {
  BRANCHES,
  type Branch,
  type BranchId,
  type DiagramAsset,
  type PyqPaperRecord,
  type RevisionBlock,
  type SemesterId,
  STUDY_SUBJECTS,
  type StudyQuestion,
  type StudySubject,
  type StudyUnit,
  type UnitWeightage,
  getCuratedSubjects,
  getSubjectBySlug,
  getSubjectsFor,
} from '@/lib/data/study-catalog'
import { normalizeSubjectSlug } from '@/lib/study-navigation'
import { deriveUnitWeightages } from '@/lib/study-weightage'
import { fetchBackend } from './backend-client'
import type {
  ApiBranchDetail,
  ApiBranchSummary,
  ApiCgpaPresetsResponse,
  ApiCourseSummary,
  ApiDiagram,
  ApiListingsResponse,
  ApiSemesterDetail,
  ApiSitemapManifest,
  ApiSubjectDetail,
  ApiSubjectListItem,
  ApiTimetableResponse,
  ApiUniversitySummary,
} from './backend-types'

function toUnitNumber(value: number): 1 | 2 | 3 | 4 | 5 {
  if (value <= 1) return 1
  if (value === 2) return 2
  if (value === 3) return 3
  if (value === 4) return 4
  return 5
}

function toSemesterId(sem: number): SemesterId {
  const clamped = Math.min(8, Math.max(1, Math.round(sem)))
  return `sem-${clamped}` as SemesterId
}

function toSemesterNumber(semId: SemesterId): number {
  const parsed = Number.parseInt(semId.replace('sem-', ''), 10)
  return Number.isFinite(parsed) ? parsed : 1
}

function toBranchId(slug: string): BranchId {
  const known = BRANCHES.find((b) => b.id === slug)
  return known ? known.id : 'cse'
}

function mapDiagram(d: ApiDiagram): DiagramAsset {
  return {
    id: d.id,
    title: d.title,
    caption: d.caption,
    alt: d.alt,
    src: d.publicUrl ?? undefined,
    svgMarkup: d.svgMarkup ?? undefined,
    renderMode: d.renderMode,
    aspectRatio: d.aspectRatio ?? undefined,
  }
}

export function mapApiSubjectDetailToStudySubject(payload: ApiSubjectDetail): StudySubject {
  const s = payload.subject
  const branchId = toBranchId(s.canonicalBranchSlug)
  const semId = toSemesterId(s.canonicalSemester)

  const unitWeightage: UnitWeightage[] = deriveUnitWeightages(
    payload.unitWeightages.map((u) => ({
      unit: toUnitNumber(u.unitNumber),
      title: u.title,
      marksAsked: u.marksAsked,
      weightPercent: u.weightPercent,
      mstTag: u.mstTag,
    })),
    payload.questions.map((q) => ({
      unit: toUnitNumber(q.unitNumber),
      marks: q.marks,
      repeatCount: q.askedCount,
    })),
  )

  const units: StudyUnit[] = payload.unitWeightages.map((u) => ({
    order: toUnitNumber(u.unitNumber),
    title: u.title,
    topics: u.syllabusTopics,
    repeatPercentage: u.repeatPercent,
    estMinutes: u.estStudyMinutes,
  }))

  const questions: StudyQuestion[] = payload.questions.map((q) => ({
    id: q.id,
    unit: toUnitNumber(q.unitNumber),
    question: q.questionText,
    repeatCount: q.askedCount,
    marks: q.marks,
    estMinutes: q.estMinutes,
    appearances: q.sessions,
    sessions: q.sessions,
    answerEnglish: q.answerPoints.join('\n'),
    answerHinglish: q.hinglishPoints.length > 0 ? q.hinglishPoints.join('\n') : q.answerPoints.join('\n'),
    answerPoints: q.answerPoints,
    examFormulaOrKey: q.examFormulaOrKey ?? undefined,
    examTip: q.examFormulaOrKey ?? 'Write key points cleanly with labeled diagrams where relevant.',
    diagrams: q.diagrams.map(mapDiagram),
  }))

  const pyqPapers: PyqPaperRecord[] = payload.pyqPapers.map((p) => ({
    id: p.id,
    sessionLabel: p.sessionLabel,
    year: p.year,
    paperCode: p.paperCode,
    pdfUrl: p.pdfPublicUrl ?? undefined,
    pageImages: p.pageImages.map((img) => ({
      pageNumber: img.pageNumber,
      src: img.url,
      alt: img.alt,
      caption: img.caption,
    })),
    solvedQuestions: p.solvedItems.map((item) => ({
      id: item.id,
      qNo: item.qNo,
      unit: toUnitNumber(item.unitNumber),
      marks: item.marks,
      questionText: item.questionText,
      solutionSteps: item.solutionSteps,
      examTip: item.examTip ?? undefined,
      diagrams: item.diagrams.map(mapDiagram),
    })),
  }))

  const revisionBlocks: RevisionBlock[] = payload.revisionBlocks.map((r) => ({
    title: r.heading,
    bullets: r.bullets,
    formula: r.formulas.length > 0 ? r.formulas.join(' · ') : undefined,
  }))

  const lastVerified = s.lastVerifiedAt ? s.lastVerifiedAt.slice(0, 10) : ''

  const hasContent =
    questions.length > 0 || pyqPapers.length > 0 || revisionBlocks.length > 0

  return {
    code: s.code,
    slug: s.slug,
    title: s.title,
    branchId,
    semId,
    paperCount: s.papersChecked,
    papersChecked: s.papersChecked,
    repeatRate: s.repeatRatePercent,
    repeatRatePercent: s.repeatRatePercent,
    lastVerified,
    entitySummary: s.entitySummary,
    units,
    unitWeightage,
    questions,
    papers: pyqPapers.map((p) => ({
      session: p.sessionLabel,
      year: p.year,
      pdfUrl: p.pdfUrl,
    })),
    pyqPapers,
    revisionBlocks,
    isCurated: hasContent,
  }
}

export function mapApiSubjectListItemToStub(item: ApiSubjectListItem): StudySubject {
  const branchId = toBranchId(item.canonicalBranchSlug)
  const semId = toSemesterId(item.canonicalSemester)
  return {
    code: item.code,
    slug: item.slug,
    title: item.title,
    branchId,
    semId,
    paperCount: item.papersChecked,
    papersChecked: item.papersChecked,
    repeatRate: item.repeatRatePercent,
    repeatRatePercent: item.repeatRatePercent,
    lastVerified: item.lastVerifiedAt ? item.lastVerifiedAt.slice(0, 10) : '',
    entitySummary: `${item.code} ${item.title}`,
    units: [],
    unitWeightage: [],
    questions: [],
    papers: [],
    pyqPapers: [],
    revisionBlocks: [],
    isCurated: item.papersChecked > 0,
  }
}

export async function getLiveUniversities(): Promise<ApiUniversitySummary[]> {
  const res = await fetchBackend<{ universities: ApiUniversitySummary[] }>(
    '/v1/catalog/universities',
    { tags: ['catalog'] },
  )
  if (res.ok) {
    return res.data.universities
  }
  return []
}

export async function getLiveCourses(universitySlug?: string): Promise<ApiCourseSummary[]> {
  const qs = universitySlug ? `?university=${encodeURIComponent(universitySlug.trim().toLowerCase())}` : ''
  const res = await fetchBackend<{ courses: ApiCourseSummary[] }>(
    `/v1/catalog/courses${qs}`,
    { tags: ['catalog'] },
  )
  if (res.ok) {
    return res.data.courses
  }
  return []
}

export async function getLiveBranches(): Promise<ApiBranchSummary[]> {
  const res = await fetchBackend<{ branches: ApiBranchSummary[] }>('/v1/catalog/branches', {
    tags: ['catalog'],
  })
  if (res.ok) {
    return res.data.branches
  }
  return BRANCHES.map((branch: Branch, index: number) => ({
    slug: branch.id,
    code: branch.shortLabel.toUpperCase(),
    name: branch.label,
    sortOrder: index,
    isCanonicalFirstYear: branch.id === 'first-year',
    publishedSubjectCount: branch.semesters.reduce(
      (sum, semId) => sum + getSubjectsFor(branch.id, semId).length,
      0,
    ),
  }))
}

export async function getLiveBranchDetail(branchSlug: string): Promise<ApiBranchDetail | null> {
  const normalized = branchSlug.trim().toLowerCase()
  const res = await fetchBackend<ApiBranchDetail>(`/v1/catalog/branches/${encodeURIComponent(normalized)}`, {
    tags: ['catalog', `branch:${normalized}`],
  })
  if (res.ok) {
    return res.data
  }
  // Strict 404 rule: never resurrect a missing branch from static data.
  if (res.status === 404) {
    return null
  }
  const branch = BRANCHES.find((b) => b.id === normalized)
  if (!branch) return null
  return {
    branch: {
      slug: branch.id,
      code: branch.shortLabel.toUpperCase(),
      name: branch.label,
      sortOrder: BRANCHES.indexOf(branch),
      isCanonicalFirstYear: branch.id === 'first-year',
    },
    semesters: branch.semesters.map((semId) => ({
      semester: toSemesterNumber(semId),
      subjects: getSubjectsFor(branch.id, semId).map((s) => ({
        slug: s.slug,
        code: s.code,
        title: s.title,
        canonicalBranchSlug: s.branchId,
        canonicalSemester: toSemesterNumber(s.semId),
        groupTag: null,
        isElective: false,
        credits: 4,
        papersChecked: s.papersChecked,
        repeatRatePercent: s.repeatRatePercent,
        lastVerifiedAt: s.lastVerified || null,
      })),
    })),
  }
}

export async function getLiveSemesterDetail(
  branchSlug: string,
  sem: number | SemesterId,
): Promise<ApiSemesterDetail | null> {
  const normalized = branchSlug.trim().toLowerCase()
  const semNum = typeof sem === 'number' ? sem : toSemesterNumber(sem)
  const res = await fetchBackend<ApiSemesterDetail>(
    `/v1/catalog/branches/${encodeURIComponent(normalized)}/semesters/${semNum}`,
    {
      tags: ['catalog', `branch:${normalized}`],
    },
  )
  if (res.ok) {
    return res.data
  }
  if (res.status === 404) {
    return null
  }
  const branch = BRANCHES.find((b) => b.id === normalized)
  if (!branch) return null
  const semId = toSemesterId(semNum)
  const staticSubjects = getSubjectsFor(branch.id, semId)
  return {
    branch: {
      slug: branch.id,
      code: branch.shortLabel.toUpperCase(),
      name: branch.label,
      isCanonicalFirstYear: branch.id === 'first-year',
    },
    semester: semNum,
    scheme: {
      totalCredits: staticSubjects.length * 4,
      subjectCount: staticSubjects.length,
    },
    subjects: staticSubjects.map((s) => ({
      slug: s.slug,
      code: s.code,
      title: s.title,
      canonicalBranchSlug: s.branchId,
      canonicalSemester: toSemesterNumber(s.semId),
      groupTag: null,
      isElective: false,
      credits: 4,
      papersChecked: s.papersChecked,
      repeatRatePercent: s.repeatRatePercent,
      lastVerifiedAt: s.lastVerified || null,
    })),
  }
}

export async function getLiveSubject(slug: string): Promise<StudySubject | null> {
  const normalized = normalizeSubjectSlug(slug)
  const res = await fetchBackend<ApiSubjectDetail>(
    `/v1/catalog/subjects/${encodeURIComponent(normalized)}`,
    {
      tags: ['catalog', `subject:${normalized}`],
    },
  )
  if (res.ok) {
    return mapApiSubjectDetailToStudySubject(res.data)
  }
  // Strict 404 rule: a drafted/unpublished subject in backend MUST stay hidden.
  if (res.status === 404) {
    return null
  }
  return getSubjectBySlug(normalized) ?? null
}

export async function getLiveSitemapManifest(): Promise<ApiSitemapManifest> {
  const res = await fetchBackend<ApiSitemapManifest>('/v1/catalog/sitemap', {
    tags: ['catalog'],
    revalidate: 600,
  })
  if (res.ok) {
    return res.data
  }
  const semesters: Array<{ branchSlug: string; semester: number }> = []
  for (const branch of BRANCHES) {
    for (const semId of branch.semesters) {
      if (getSubjectsFor(branch.id, semId).length > 0) {
        semesters.push({ branchSlug: branch.id, semester: toSemesterNumber(semId) })
      }
    }
  }
  return {
    branches: BRANCHES.filter((b) =>
      b.semesters.some((semId) => getSubjectsFor(b.id, semId).length > 0),
    ).map((b) => ({
      slug: b.id,
      code: b.shortLabel.toUpperCase(),
      name: b.label,
    })),
    semesters,
    subjects: getCuratedSubjects().map((s) => ({
      slug: s.slug,
      code: s.code,
      title: s.title,
      canonicalBranchSlug: s.branchId,
      canonicalSemester: toSemesterNumber(s.semId),
      updatedAt: s.lastVerified || new Date().toISOString(),
      lastVerifiedAt: s.lastVerified || null,
      hasPyqs: s.pyqPapers.length > 0,
      hasNotes: s.revisionBlocks.length > 0,
    })),
  }
}

export async function getLivePublicListings(): Promise<ApiListingsResponse> {
  const res = await fetchBackend<ApiListingsResponse>('/v1/listings', {
    tags: ['listings'],
    revalidate: 180,
  })
  if (res.ok) {
    return res.data
  }
  const flagship = getCuratedSubjects().slice(0, 4)
  return {
    popularNow: flagship.map((s, idx) => ({
      id: `static-popular-${s.slug}`,
      slot: 'popular_now' as const,
      customBadge: `${s.repeatRatePercent}% repeat`,
      sortOrder: idx + 1,
      subject: {
        slug: s.slug,
        code: s.code,
        title: s.title,
        canonicalBranchSlug: s.branchId,
        canonicalSemester: toSemesterNumber(s.semId),
        papersChecked: s.papersChecked,
        repeatRatePercent: s.repeatRatePercent,
        lastVerifiedAt: s.lastVerified || null,
      },
    })),
    recentlyIndexed: [],
    featuredHub: [],
  }
}

export async function getLiveCgpaPresets(
  branchSlug: string,
  sem: number,
): Promise<ApiCgpaPresetsResponse | null> {
  const normalized = branchSlug.trim().toLowerCase()
  const res = await fetchBackend<ApiCgpaPresetsResponse>(
    `/v1/utilities/cgpa-presets?branch=${encodeURIComponent(normalized)}&sem=${sem}`,
    {
      tags: ['catalog'],
      revalidate: 600,
    },
  )
  if (res.ok) {
    return res.data
  }
  return null
}

export async function getLiveTimetable(
  branchSlug?: string,
  sem?: number,
): Promise<ApiTimetableResponse> {
  const params = new URLSearchParams()
  if (branchSlug) params.set('branch', branchSlug.trim().toLowerCase())
  if (sem !== undefined) params.set('sem', String(sem))
  const qs = params.toString()
  const res = await fetchBackend<ApiTimetableResponse>(
    `/v1/utilities/timetable${qs ? `?${qs}` : ''}`,
    {
      tags: ['timetable'],
      revalidate: 300,
    },
  )
  if (res.ok) {
    return res.data
  }
  return { entries: [] }
}

export async function getLivePanicSubjects(): Promise<StudySubject[]> {
  const manifest = await getLiveSitemapManifest()
  if (manifest.subjects.length === 0) {
    return []
  }
  const results = await Promise.all(
    manifest.subjects.map((item) => getLiveSubject(item.slug)),
  )
  return results.filter(
    (subject): subject is StudySubject =>
      subject !== null && subject.questions.length > 0,
  )
}

export async function getLiveAllBranchDetails(): Promise<ApiBranchDetail[]> {
  const branches = await getLiveBranches()
  const details = await Promise.all(
    branches.map((branch) => getLiveBranchDetail(branch.slug)),
  )
  return details.filter((d): d is ApiBranchDetail => d !== null)
}

export { STUDY_SUBJECTS }
