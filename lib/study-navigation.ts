import type { BranchId, SemesterId, StudyTab } from '@/lib/data/study-catalog'

const STUDY_PREF_KEY = 'lastoption_study_pref'

export const TAB_TO_SLUG: Record<StudyTab, string> = {
  questions: 'important-questions',
  pyq: 'pyq',
  syllabus: 'syllabus',
  revision: 'notes',
}

export const SLUG_TO_TAB: Record<string, StudyTab> = {
  'important-questions': 'questions',
  questions: 'questions',
  pyq: 'pyq',
  syllabus: 'syllabus',
  notes: 'revision',
  revision: 'revision',
}

export interface StudyPref {
  branch: BranchId
  sem: SemesterId
}

export interface BuildStudyUrlParams {
  uni?: string
  branch: BranchId
  sem: SemesterId
  subject?: string
  tab?: StudyTab
}

export interface BuildPanicUrlParams {
  course: string
  mode?: string
  hours?: number
}

export function buildStudyUrl({
  uni = 'rgpv',
  branch,
  sem,
  subject,
  tab = 'questions',
}: BuildStudyUrlParams): string {
  const base = `/study/${encodeURIComponent(uni)}/${encodeURIComponent(branch)}/${encodeURIComponent(sem)}`
  if (subject) {
    const slug = subject.toLowerCase()
    const tabSlug = TAB_TO_SLUG[tab]
    return `${base}/${encodeURIComponent(slug)}/${encodeURIComponent(tabSlug)}`
  }
  return tab !== 'questions' ? `${base}?tab=${encodeURIComponent(tab)}` : base
}

export function buildPanicUrl({
  course,
  mode,
  hours,
}: BuildPanicUrlParams): string {
  const params = new URLSearchParams()
  params.set('course', course.toLowerCase())
  if (mode) params.set('mode', mode)
  if (typeof hours === 'number' && Number.isFinite(hours)) {
    params.set('hours', String(hours))
  }
  return `/panic?${params.toString()}`
}

export function getSavedStudyPref(): StudyPref | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STUDY_PREF_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StudyPref> | null
    if (
      parsed &&
      typeof parsed.branch === 'string' &&
      typeof parsed.sem === 'string'
    ) {
      return {
        branch: parsed.branch as BranchId,
        sem: parsed.sem as SemesterId,
      }
    }
    return null
  } catch {
    return null
  }
}

export function saveStudyPref(pref: StudyPref): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STUDY_PREF_KEY, JSON.stringify(pref))
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}
