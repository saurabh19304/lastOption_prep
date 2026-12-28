/**
 * Subject index for the landing page, global search palette and /search page.
 *
 * Single source of truth is `lib/data/study-catalog.ts` — codes, titles,
 * branches and semesters are derived from it so links can never drift away
 * from the canonical Study Mode routes.
 */

import {
  STUDY_SUBJECTS,
  getSubjectBySlug,
  isSubjectCurated,
  type BranchId,
  type SemesterId,
} from '@/lib/data/study-catalog'
import { buildStudyUrl } from '@/lib/study-navigation'

export interface DemoSubject {
  code: string
  name: string
  branch: string
  semester: number
  /** How many of the last papers covered the top topic (0 for index stubs). */
  topRepeat: number
  /** Papers analyzed; 0 until a subject is fully curated. */
  papers: number
  /** True when the subject has fully analyzed papers rather than stub data. */
  curated: boolean
  /** Pre-guarded repeat label so UI never prints `0/0 papers`. */
  subjectRepeatLabel?: string
}

const BRANCH_LABELS: Record<BranchId, string> = {
  'first-year': 'First Year',
  cse: 'CSE',
  it: 'IT',
  aiml: 'AIML',
  ad: 'AD',
  cy: 'CY',
  ece: 'ECE',
  ex: 'EX',
  me: 'ME',
  ce: 'CE',
}

const SEMESTER_NUMBERS: Record<SemesterId, number> = {
  'sem-1': 1,
  'sem-2': 2,
  'sem-3': 3,
  'sem-4': 4,
  'sem-5': 5,
  'sem-6': 6,
  'sem-7': 7,
  'sem-8': 8,
}

/** Shorthand students actually type into search. */
const SUBJECT_ALIASES: Record<string, string> = {
  dbms: 'database management systems',
  cn: 'computer networks',
  os: 'operating systems',
  se: 'software engineering',
  ml: 'machine learning',
  toc: 'theory of computation',
  daa: 'analysis & design of algorithm',
  ds: 'data structure',
  cd: 'compiler design',
  dsp: 'digital signal processing',
  iot: 'internet of things',
}

const POPULAR_CODES = ['CS-701', 'CS-702', 'CS-703', 'CS-704'] as const

export const demoSubjects: DemoSubject[] = STUDY_SUBJECTS.map((subject) => {
  const curated = isSubjectCurated(subject)
  const papers = curated && subject.paperCount > 0 ? subject.paperCount : 0
  const topRepeat =
    curated && papers > 0
      ? Math.max(
          1,
          Math.min(papers, Math.round((subject.repeatRate / 100) * papers)),
        )
      : 0
  return {
    code: subject.code,
    name: subject.title,
    branch: BRANCH_LABELS[subject.branchId],
    semester: SEMESTER_NUMBERS[subject.semId],
    topRepeat,
    papers,
    curated,
    subjectRepeatLabel:
      papers > 0 ? `${topRepeat}/${papers} papers` : 'Analysis in progress',
  }
})

export const popularSubjects: DemoSubject[] = POPULAR_CODES.map((code) =>
  demoSubjects.find((subject) => subject.code === code),
).filter((subject): subject is DemoSubject => Boolean(subject))

function compact(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function subjectHref(code: string) {
  const subject = getSubjectBySlug(code)
  if (!subject) {
    return `/search?q=${encodeURIComponent(code.trim())}`
  }
  return buildStudyUrl({
    branch: subject.branchId,
    sem: subject.semId,
    subject: subject.slug,
    tab: 'questions',
  })
}

export function searchSubjects(query: string, limit = 5): DemoSubject[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const qCompact = compact(q)
  const aliasTarget = SUBJECT_ALIASES[qCompact]

  return demoSubjects
    .map((subject) => {
      const code = subject.code.toLowerCase()
      const name = subject.name.toLowerCase()
      let score = 0
      if (code === q) score = 100
      else if (compact(code) === qCompact) score = 95
      else if (compact(code).includes(qCompact)) score = 80
      else if (name.startsWith(q)) score = 60
      else if (name.includes(q)) score = 40
      else if (aliasTarget && name.includes(aliasTarget)) score = 35
      else if (subject.branch.toLowerCase() === q) score = 20
      return { subject, score }
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.subject.code.localeCompare(b.subject.code))
    .slice(0, limit)
    .map((entry) => entry.subject)
}

export interface SampleQuestion {
  id: string
  subjectCode: string
  question: string
  askedCount: number
  marks: string
}

export const sampleQuestions: SampleQuestion[] = [
  {
    id: 'q-cs701-1',
    subjectCode: 'CS-701',
    question: 'Explain the phases of a compiler with a neat diagram.',
    askedCount: 9,
    marks: '14m',
  },
  {
    id: 'q-cs701-2',
    subjectCode: 'CS-701',
    question: 'Construct an LL(1) parsing table and check ambiguity.',
    askedCount: 7,
    marks: '7m',
  },
  {
    id: 'q-cs702-1',
    subjectCode: 'CS-702',
    question: 'Explain Lamport logical clocks and vector timestamps.',
    askedCount: 8,
    marks: '7m',
  },
  {
    id: 'q-cs703-1',
    subjectCode: 'CS-703',
    question: 'Compare Waterfall, Spiral, and Agile SDLC models.',
    askedCount: 7,
    marks: '14m',
  },
  {
    id: 'q-cs704-1',
    subjectCode: 'CS-704',
    question: 'Explain Banker’s algorithm for deadlock avoidance.',
    askedCount: 8,
    marks: '7m',
  },
  {
    id: 'q-cs602-1',
    subjectCode: 'CS-602',
    question: 'Differentiate between TCP and UDP with header format.',
    askedCount: 8,
    marks: '7m',
  },
  {
    id: 'q-cs502-1',
    subjectCode: 'CS-502',
    question: 'Explain normalization (1NF to BCNF) with an example.',
    askedCount: 9,
    marks: '14m',
  },
]

function questionMatches(item: SampleQuestion, q: string, qCompact: string) {
  const question = item.question.toLowerCase()
  const code = item.subjectCode.toLowerCase()
  if (
    question.includes(q) ||
    code.includes(q) ||
    compact(code).includes(qCompact) ||
    (qCompact.length > 0 && compact(question).includes(qCompact))
  ) {
    return true
  }
  const aliasTarget = SUBJECT_ALIASES[qCompact]
  const subject = demoSubjects.find((entry) => entry.code === item.subjectCode)
  const subjectName = subject?.name.toLowerCase() ?? ''
  return (
    subjectName.includes(q) ||
    Boolean(aliasTarget && subjectName.includes(aliasTarget))
  )
}

export function searchQuestions(query: string, limit = 3): SampleQuestion[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const qCompact = compact(q)

  const curated = sampleQuestions.filter((item) => questionMatches(item, q, qCompact))
  const seen = new Set(curated.map((item) => item.id))
  const fromCatalog: (SampleQuestion & { textMatch: boolean })[] = []

  if (qCompact.length >= 2) {
    const aliasTarget = SUBJECT_ALIASES[qCompact]
    for (const subject of STUDY_SUBJECTS) {
      const codeCompact = compact(subject.code)
      const title = subject.title.toLowerCase()
      const subjectMatch =
        codeCompact.includes(qCompact) ||
        title.includes(q) ||
        Boolean(aliasTarget && title.includes(aliasTarget))
      for (const item of subject.questions) {
        if (seen.has(item.id)) continue
        const textMatch = item.question.toLowerCase().includes(q)
        if (!textMatch && !subjectMatch) continue
        seen.add(item.id)
        fromCatalog.push({
          id: item.id,
          subjectCode: subject.code,
          question: item.question,
          askedCount: item.repeatCount,
          marks: `${item.marks}m`,
          textMatch,
        })
      }
    }
  }

  fromCatalog.sort(
    (a, b) => Number(b.textMatch) - Number(a.textMatch) || b.askedCount - a.askedCount,
  )

  // Stub subjects across branches share the same generic question text — show
  // the question once (the subject list above still links every branch).
  const catalogHits: SampleQuestion[] = fromCatalog.map(
    ({ textMatch: _textMatch, ...item }) => item,
  )
  const seenText = new Set<string>()
  return [...curated, ...catalogHits]
    .filter((item) => {
      const key = item.question.toLowerCase().replace(/\s+/g, ' ').trim()
      if (seenText.has(key)) return false
      seenText.add(key)
      return true
    })
    .slice(0, limit)
}
