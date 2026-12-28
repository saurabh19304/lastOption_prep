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

const VALID_BRANCH_IDS: readonly BranchId[] = [
  'first-year',
  'cse',
  'it',
  'aiml',
  'ad',
  'cy',
  'ece',
  'ex',
  'me',
  'ce',
]

const VALID_SEM_IDS: readonly SemesterId[] = [
  'sem-1',
  'sem-2',
  'sem-3',
  'sem-4',
  'sem-5',
  'sem-6',
  'sem-7',
  'sem-8',
]

/** Normalizes legacy/shorthand branch slugs (e.g. `ec` → `ece`, `1st-year` → `first-year`). */
export function normalizeBranchSlug(raw: string): BranchId | null {
  const lower = raw.trim().toLowerCase()
  if (lower === 'ec') return 'ece'
  if (lower === '1st-year' || lower === 'first_year' || lower === 'fy') {
    return 'first-year'
  }
  if (VALID_BRANCH_IDS.includes(lower as BranchId)) {
    return lower as BranchId
  }
  return null
}

/** Normalizes legacy/shorthand semester slugs (e.g. `group-a` → `sem-1`, `7` → `sem-7`). */
export function normalizeSemSlug(raw: string): SemesterId | null {
  const lower = raw.trim().toLowerCase()
  if (lower === 'group-a' || lower === 'grp-a') return 'sem-1'
  if (lower === 'group-b' || lower === 'grp-b') return 'sem-2'
  if (/^[1-8]$/.test(lower)) return `sem-${lower}` as SemesterId
  if (VALID_SEM_IDS.includes(lower as SemesterId)) {
    return lower as SemesterId
  }
  return null
}

/** Normalizes subject slugs so both `CS-701` and `cs-701` resolve identically. */
export function normalizeSubjectSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Returns true for common 1st-year RGPV subject codes (BT-101..BT-206) so they
 * always canonicalize under `/rgpv/first-year/sem-1|sem-2/[code]`.
 */
export function getFirstYearCanonicalSem(subjectSlug: string): SemesterId | null {
  const normalized = normalizeSubjectSlug(subjectSlug)
  const match = normalized.match(/^bt-(10[1-9]|20[1-6])$/)
  if (!match) return null
  const codeNum = Number(match[1])
  return codeNum < 200 ? 'sem-1' : 'sem-2'
}

/**
 * Computes the single canonical SEO path for any RGPV subject or tab.
 * 1st-year BT-101..BT-206 codes always canonicalize to `/rgpv/first-year/...`.
 */
export function getCanonicalSubjectPath(
  branch: BranchId,
  sem: SemesterId,
  subject: string,
  tab: StudyTab = 'questions',
): string {
  const normalizedSubject = normalizeSubjectSlug(subject)
  const firstYearSem = getFirstYearCanonicalSem(normalizedSubject)
  const canonicalBranch: BranchId = firstYearSem ? 'first-year' : branch
  const canonicalSem: SemesterId = firstYearSem ?? sem

  const base = `/rgpv/${encodeURIComponent(canonicalBranch)}/${encodeURIComponent(canonicalSem)}/${encodeURIComponent(normalizedSubject)}`
  if (tab === 'questions') return base
  const tabSegment = tab === 'revision' ? 'notes' : tab
  return `${base}/${tabSegment}`
}

/**
 * Canonical Study Mode URL builder outputting the SEO/GEO `/rgpv/...` tree.
 * - questions (default): `/rgpv/{branch}/{sem}/{subject}`
 * - pyq: `/rgpv/{branch}/{sem}/{subject}/pyq`
 * - syllabus: `/rgpv/{branch}/{sem}/{subject}/syllabus`
 * - revision: `/rgpv/{branch}/{sem}/{subject}/notes`
 */
export function buildStudyUrl({
  branch,
  sem,
  subject,
  tab = 'questions',
}: BuildStudyUrlParams): string {
  if (subject) {
    return getCanonicalSubjectPath(branch, sem, subject, tab)
  }
  const base = `/rgpv/${encodeURIComponent(branch)}/${encodeURIComponent(sem)}`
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
      const branch = normalizeBranchSlug(parsed.branch)
      const sem = normalizeSemSlug(parsed.sem)
      if (branch && sem) return { branch, sem }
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
