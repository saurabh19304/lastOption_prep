/**
 * Demo subject catalogue for the landing page and search.
 * Placeholder until the real RGPV dataset is loaded (see plan, section 10).
 */

export interface DemoSubject {
  code: string
  name: string
  branch: string
  semester: number
  /** How many of the last 10 papers covered the top topic. */
  topRepeat: number
  papers: number
}

export const demoSubjects: DemoSubject[] = [
  {
    code: 'CS-701',
    name: 'Compiler Design',
    branch: 'CSE',
    semester: 7,
    topRepeat: 9,
    papers: 10,
  },
  {
    code: 'CS-702',
    name: 'Distributed Systems',
    branch: 'CSE',
    semester: 7,
    topRepeat: 8,
    papers: 9,
  },
  {
    code: 'CS-703',
    name: 'Software Engineering',
    branch: 'CSE',
    semester: 7,
    topRepeat: 7,
    papers: 10,
  },
  {
    code: 'CS-704',
    name: 'Operating Systems',
    branch: 'CSE',
    semester: 5,
    topRepeat: 8,
    papers: 9,
  },
  {
    code: 'CS-705',
    name: 'Computer Networks',
    branch: 'CSE',
    semester: 6,
    topRepeat: 8,
    papers: 10,
  },
  {
    code: 'CS-706',
    name: 'Database Management Systems',
    branch: 'CSE',
    semester: 5,
    topRepeat: 9,
    papers: 10,
  },
]

export const popularSubjects = demoSubjects.slice(0, 4)

export function subjectHref(code: string) {
  const normalized = code.toLowerCase()
  const branch = normalized.startsWith('it')
    ? 'it'
    : normalized.startsWith('ec')
      ? 'ec'
      : normalized.startsWith('me')
        ? 'me'
        : normalized.startsWith('bt')
          ? 'first-year'
          : 'cse'
  return `/study/rgpv/${branch}/sem-7?subject=${encodeURIComponent(normalized)}&tab=questions`
}

export function searchSubjects(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return demoSubjects
    .map((subject) => {
      const code = subject.code.toLowerCase()
      const name = subject.name.toLowerCase()
      let score = 0
      if (code === q) score = 100
      else if (code.replace('-', '').includes(q.replace('-', ''))) score = 80
      else if (name.startsWith(q)) score = 60
      else if (name.includes(q)) score = 40
      return { subject, score }
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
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
    id: 'q-cs705-1',
    subjectCode: 'CS-705',
    question: 'Differentiate between TCP and UDP with header format.',
    askedCount: 8,
    marks: '7m',
  },
  {
    id: 'q-cs706-1',
    subjectCode: 'CS-706',
    question: 'Explain normalization (1NF to BCNF) with an example.',
    askedCount: 9,
    marks: '14m',
  },
]

export function searchQuestions(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return sampleQuestions
    .filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.subjectCode.toLowerCase().includes(q) ||
        item.subjectCode.toLowerCase().replace('-', '').includes(q.replace('-', '')),
    )
    .slice(0, 3)
}
