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
  const subject = demoSubjects.find((s) => s.code === code)
  const semester = subject?.semester ?? 7
  return `/rgpv/cse/${semester}/${code.toLowerCase()}`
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
