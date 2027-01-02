export interface ApiUniversitySummary {
  slug: string
  code: string
  name: string
  city: string | null
  status: 'draft' | 'published' | 'archived'
  isDefault: boolean
  sortOrder: number
  courseCount: number
  branchCount: number
  publishedSubjectCount: number
}

export interface ApiCourseSummary {
  slug: string
  universitySlug: string
  code: string
  name: string
  termType: 'semester' | 'year'
  totalTerms: number
  status: 'draft' | 'published' | 'archived'
  isDefault: boolean
  sortOrder: number
  branchCount: number
}

export interface ApiBranchSummary {
  slug: string
  universitySlug?: string
  courseSlug?: string
  status?: 'draft' | 'published' | 'archived'
  code: string
  name: string
  sortOrder: number
  isCanonicalFirstYear: boolean
  publishedSubjectCount: number
}

export interface ApiSubjectListItem {
  slug: string
  code: string
  title: string
  canonicalBranchSlug: string
  canonicalSemester: number
  groupTag: 'A' | 'B' | null
  isElective: boolean
  credits: number
  papersChecked: number
  repeatRatePercent: number
  lastVerifiedAt: string | null
}

export interface ApiBranchDetail {
  branch: {
    slug: string
    code: string
    name: string
    sortOrder: number
    isCanonicalFirstYear: boolean
  }
  semesters: Array<{
    semester: number
    subjects: ApiSubjectListItem[]
  }>
}

export interface ApiSemesterDetail {
  branch: {
    slug: string
    code: string
    name: string
    isCanonicalFirstYear: boolean
  }
  semester: number
  scheme: {
    totalCredits: number
    subjectCount: number
  }
  subjects: ApiSubjectListItem[]
}

export interface ApiDiagram {
  id: string
  title: string
  caption: string
  alt: string
  publicUrl: string | null
  svgMarkup: string | null
  renderMode: 'line-art' | 'framed-paper' | 'themed-svg'
  aspectRatio: string | null
  sortOrder: number
}

export interface ApiSubjectDetail {
  subject: {
    id: string
    slug: string
    code: string
    title: string
    canonicalBranchSlug: string
    canonicalSemester: number
    groupTag: 'A' | 'B' | null
    isElective: boolean
    electiveGroup: string | null
    credits: number
    schemeTheoryMarks: number
    schemeMidSemMarks: number
    schemeQuizMarks: number
    papersChecked: number
    repeatRatePercent: number
    entitySummary: string
    lastVerifiedAt: string | null
    publishedAt: string | null
    updatedAt: string
  }
  unitWeightages: Array<{
    id: string
    unitNumber: number
    title: string
    marksAsked: number
    weightPercent: number
    repeatPercent: number
    estStudyMinutes: number
    mstTag: 'MST-1' | 'MST-2' | 'End-Sem'
    syllabusTopics: string[]
    highRepeatTopics: string[]
  }>
  questions: Array<{
    id: string
    unitNumber: number
    marks: number
    askedCount: number
    estMinutes: number
    sessions: string[]
    questionText: string
    answerPoints: string[]
    hinglishPoints: string[]
    examFormulaOrKey: string | null
    sortOrder: number
    diagrams: ApiDiagram[]
  }>
  pyqPapers: Array<{
    id: string
    sessionSlug: string
    sessionLabel: string
    year: number
    paperCode: string
    pdfPublicUrl: string | null
    pageImages: Array<{
      pageNumber: number
      url?: string
      alt: string
      caption?: string
    }>
    solvedItems: Array<{
      id: string
      qNo: string
      unitNumber: number
      marks: number
      questionText: string
      solutionSteps: string[]
      examTip: string | null
      sortOrder: number
      diagrams: ApiDiagram[]
    }>
  }>
  revisionBlocks: Array<{
    id: string
    unitNumber: number
    heading: string
    bullets: string[]
    formulas: string[]
    sortOrder: number
  }>
  siblingSubjects: Array<{
    slug: string
    code: string
    title: string
    papersChecked: number
    repeatRatePercent: number
  }>
}

export interface ApiSearchResponse {
  query: string
  results: ApiSubjectListItem[]
}

export interface ApiSitemapManifest {
  branches: Array<{
    slug: string
    code: string
    name: string
  }>
  semesters: Array<{
    branchSlug: string
    semester: number
  }>
  subjects: Array<{
    slug: string
    code: string
    title: string
    canonicalBranchSlug: string
    canonicalSemester: number
    updatedAt: string
    lastVerifiedAt: string | null
    hasPyqs: boolean
    hasNotes: boolean
  }>
}

export interface ApiListingItem {
  id: string
  slot: 'popular_now' | 'recently_indexed' | 'featured_hub'
  customBadge: string | null
  sortOrder: number
  subject: {
    slug: string
    code: string
    title: string
    canonicalBranchSlug: string
    canonicalSemester: number
    papersChecked: number
    repeatRatePercent: number
    lastVerifiedAt: string | null
  }
}

export interface ApiListingsResponse {
  popularNow: ApiListingItem[]
  recentlyIndexed: ApiListingItem[]
  featuredHub: ApiListingItem[]
}

export interface ApiCgpaPresetsResponse {
  branch: string
  semester: number
  gradingRules: {
    scale: number
    percentageMultiplier: number
    distinctionMinCgpa: number
    firstDivisionMinCgpa: number
    passMinCgpa: number
  }
  totalCredits: number
  subjects: Array<{
    slug: string
    code: string
    title: string
    credits: number
    schemeTheoryMarks: number
    schemeMidSemMarks: number
    schemeQuizMarks: number
    isElective: boolean
  }>
}

export interface ApiTimetableResponse {
  entries: Array<{
    id: string
    branchSlug: string
    semester: number
    subjectCode: string
    subjectTitle: string
    examDate: string
    sessionTime: string
    examCycle: string
    subjectSlug: string | null
    canonicalBranchSlug: string | null
    canonicalSemester: number | null
  }>
}
