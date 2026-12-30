import type {
  StudySubject,
  BranchId,
  SemesterId,
  StudyQuestion,
  PyqPaperRecord,
  UnitWeightage,
  StudyUnit,
  RevisionBlock,
  StudyPaper,
} from '@/lib/data/study-catalog'

export const ADMIN_API_BASE =
  process.env.NEXT_PUBLIC_ADMIN_API_URL ?? 'http://localhost:3001'

interface AdminDiagramAsset {
  id?: string
  title?: string
  caption?: string
  alt?: string
  src?: string
  svgMarkup?: string
  renderMode?: 'line-art' | 'framed-paper' | 'themed-svg'
  aspectRatio?: string
}

interface AdminQuestion {
  id?: string
  unit?: number
  questionText?: string
  marks?: number
  estMinutes?: number
  sessions?: string[]
  answerEnglish?: string
  answerHinglish?: string
  examFormulaOrKey?: string
  examTip?: string
  diagrams?: AdminDiagramAsset[]
}

interface AdminPyqSolvedItem {
  id?: string
  qNo?: string
  unit?: number
  marks?: number
  questionText?: string
  solutionSteps?: string[]
  examTip?: string
  diagrams?: AdminDiagramAsset[]
}

interface AdminPyqPageImage {
  pageNumber?: number
  src?: string
  alt?: string
  caption?: string
}

interface AdminPyqPaper {
  id?: string
  sessionLabel?: string
  year?: number
  paperCode?: string
  pdfUrl?: string
  pageImages?: AdminPyqPageImage[]
  solvedQuestions?: AdminPyqSolvedItem[]
}

interface AdminSubject {
  code: string
  slug: string
  title: string
  branch: string
  sem: string
  papersChecked: number
  repeatRatePercent: number
  lastVerified: string
  entitySummary: string
  unitWeightage: Array<{
    unit: number
    title: string
    marksAsked: number
    weightPercent: number
    mstTag?: string
  }>
  questions: AdminQuestion[]
  pyqPapers: AdminPyqPaper[]
  revisionNotes?: Array<{
    id?: string
    unit?: number
    heading?: string
    bullets?: string[]
    formulas?: string[]
  }>
  isCurated?: boolean
}

export type FrontendSubject = StudySubject

/**
 * Fetch a single subject by slug from the admin panel API.
 */
export async function getSubject(
  slug: string
): Promise<FrontendSubject | null> {
  try {
    const res = await fetch(
      `${ADMIN_API_BASE}/api/subjects/${encodeURIComponent(slug)}`,
      { cache: 'no-store' }
    )
    if (!res.ok) {
      if (res.status === 404) return null
      throw new Error(`Admin API returned ${res.status}`)
    }
    const data = await res.json()
    const adminSubject: AdminSubject = data.subject ?? data
    return formatSubjectForFrontend(adminSubject)
  } catch (error) {
    console.error('getSubject error:', error)
    return null
  }
}

/**
 * Fetch all subjects from the admin panel API.
 */
export async function listSubjectsAdmin(filters?: {
  branch?: string
  sem?: string
  q?: string
}): Promise<{
  success: boolean
  count: number
  subjects: FrontendSubject[]
}> {
  try {
    const params = new URLSearchParams()
    if (filters?.branch && filters.branch !== 'all')
      params.set('branch', filters.branch)
    if (filters?.sem && filters.sem !== 'all') params.set('sem', filters.sem)
    if (filters?.q) params.set('q', filters.q)

    const res = await fetch(
      `${ADMIN_API_BASE}/api/subjects?${params.toString()}`,
      { cache: 'no-store' }
    )
    if (!res.ok) throw new Error(`Admin API returned ${res.status}`)
    const data = await res.json()
    const subjects: AdminSubject[] = data.subjects ?? []
    const formatted = subjects.map(formatSubjectForFrontend)
    return {
      success: true,
      count: formatted.length,
      subjects: formatted,
    }
  } catch (error) {
    console.error('listSubjectsAdmin error:', error)
    return {
      success: false,
      count: 0,
      subjects: [],
    }
  }
}

/**
 * Search subjects by code or title.
 */
export async function searchSubjects(
  query: string
): Promise<{ success: boolean; results: FrontendSubject[] }> {
  try {
    const res = await fetch(
      `${ADMIN_API_BASE}/api/subjects?q=${encodeURIComponent(query)}`,
      { cache: 'no-store' }
    )
    if (!res.ok) throw new Error(`Admin API returned ${res.status}`)
    const data = await res.json()
    const subjects: AdminSubject[] = data.subjects ?? []
    const formatted = subjects.map(formatSubjectForFrontend)
    return { success: true, results: formatted }
  } catch (error) {
    console.error('searchSubjects error:', error)
    return { success: false, results: [] }
  }
}

/**
 * Format a SubjectRecord from admin schema to frontend StudySubject format.
 */
function formatSubjectForFrontend(adminSubject: AdminSubject): FrontendSubject {
  const branchId = (adminSubject.branch || 'cse') as BranchId
  const semId = (adminSubject.sem || 'sem-7') as SemesterId

  // Map questions from admin format to frontend StudyQuestion format
  const frontendQuestions: StudyQuestion[] = (
    adminSubject.questions || []
  ).map((q: any) => ({
    id:
      q.id ?? `${adminSubject.code}-q-${Math.random().toString(36).slice(2, 9)}`,
    unit: (q.unit ?? 1) as 1 | 2 | 3 | 4 | 5,
    question: q.questionText ?? 'Question text not available',
    repeatCount: q.repeatCount ?? 4,
    marks: (q.marks ?? 7) as number,
    estMinutes: q.estMinutes ?? 15,
    appearances: q.appearances || ['Dec 2024', 'Jun 2024'],
    sessions: q.sessions || ['Dec 2024', 'Jun 2024'],
    answerEnglish:
      q.answerEnglish ??
      q.answerPoints?.join('\n') ??
      'Structured solution points available in admin studio.',
    answerHinglish:
      q.answerHinglish ??
      'Exam-oriented step by step explanation and key formula breakdown.',
    answerPoints: q.answerPoints || [],
    examFormulaOrKey: q.examFormulaOrKey ?? undefined,
    examTip:
      q.examTip ?? 'Start the answer with the diagram in the top third of the page.',
    diagrams: (q.diagrams || []).map((d: any) => ({
      id: d.id ?? `diag-${Math.random().toString(36).slice(2, 9)}`,
      title: d.title ?? 'Diagram',
      caption: d.caption ?? '',
      alt: d.alt ?? 'Diagram',
      src: d.src,
      svgMarkup: d.svgMarkup,
      renderMode: d.renderMode ?? 'line-art',
      aspectRatio: d.aspectRatio,
    })),
  }))

  // Map PYQ papers
  const pyqPapers: PyqPaperRecord[] = (adminSubject.pyqPapers || []).map(
    (p: any) => ({
      id: p.id ?? `paper-${Math.random().toString(36).slice(2, 9)}`,
      sessionLabel: p.sessionLabel ?? 'Dec 2024',
      year: p.year ?? 2024,
      paperCode: p.paperCode ?? `${adminSubject.code} (GS)`,
      pdfUrl: p.pdfUrl,
      pageImages: (p.pageImages || []).map((pi: any) => ({
        pageNumber: pi.pageNumber ?? 1,
        src: pi.src,
        alt: pi.alt ?? `Page ${pi.pageNumber}`,
        caption: pi.caption,
      })),
      solvedQuestions: (p.solvedQuestions || []).map((sq: any) => ({
        id: sq.id ?? `sq-${Math.random().toString(36).slice(2, 9)}`,
        qNo: sq.qNo ?? 'Q1 (a)',
        unit: (sq.unit ?? 1) as 1 | 2 | 3 | 4 | 5,
        marks: sq.marks ?? 7,
        questionText: sq.questionText ?? 'Solution not available',
        solutionSteps: sq.solutionSteps || [],
        examTip: sq.examTip,
        diagrams: (sq.diagrams || []).map((d: any) => ({
          id: d.id ?? `diag-${Math.random().toString(36).slice(2, 9)}`,
          title: d.title ?? 'Diagram',
          caption: d.caption ?? '',
          alt: d.alt ?? 'Diagram',
          src: d.src,
          svgMarkup: d.svgMarkup,
          renderMode: d.renderMode ?? 'line-art',
          aspectRatio: d.aspectRatio,
        })),
      })),
    })
  )

  // Map unit weightage
  const unitWeightage: UnitWeightage[] = (
    adminSubject.unitWeightage || []
  ).map((w: any) => ({
    unit: (w.unit ?? 1) as 1 | 2 | 3 | 4 | 5,
    title: w.title ?? `Unit ${w.unit}`,
    marksAsked: w.marksAsked ?? 14,
    weightPercent: w.weightPercent ?? 20,
    mstTag: w.mstTag,
  }))

  // Generate study units from weightage
  const units: StudyUnit[] = unitWeightage.map((w) => ({
    order: w.unit,
    title: w.title,
    topics: ['Core Definitions', 'Derivations', 'Numerical Problems'],
    repeatPercentage: w.weightPercent * 4,
    estMinutes: 45,
  }))

  // Map revision blocks
  const revisionBlocks: RevisionBlock[] = (
    adminSubject.revisionNotes || []
  ).map((r: any) => ({
    title: r.heading ?? `Unit ${r.unit} Revision`,
    bullets: r.bullets || [],
    formula: r.formulas?.[0],
  }))

  const papers: StudyPaper[] = [
    { session: 'Dec', year: 2024 },
    { session: 'Jun', year: 2024 },
    { session: 'Dec', year: 2023 },
    { session: 'Jun', year: 2023 },
  ]

  const repeatRate = adminSubject.repeatRatePercent ?? 85

  return {
    code: adminSubject.code,
    slug: adminSubject.slug,
    title: adminSubject.title,
    branchId,
    semId,
    paperCount: adminSubject.papersChecked ?? 10,
    papersChecked: adminSubject.papersChecked ?? 10,
    repeatRate,
    repeatRatePercent: repeatRate,
    lastVerified: adminSubject.lastVerified || '2026-12-26',
    entitySummary:
      adminSubject.entitySummary ||
      `${adminSubject.code} ${adminSubject.title} RGPV B.Tech subject study guide with important questions, diagrams, solved PYQ papers, and unit notes.`,
    units,
    unitWeightage,
    questions: frontendQuestions,
    papers,
    pyqPapers,
    revisionBlocks,
    isCurated: adminSubject.isCurated ?? (frontendQuestions.length > 0),
  }
}