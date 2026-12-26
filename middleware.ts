import { NextResponse, type NextRequest } from 'next/server'
import type { StudyTab } from '@/lib/data/study-catalog'
import {
  getCanonicalSubjectPath,
  normalizeBranchSlug,
  normalizeSemSlug,
  normalizeSubjectSlug,
} from '@/lib/study-navigation'

/* Single edge entry point for every canonical / legacy Study URL.
   All redirects are real 308s with a Location header, issued before any
   HTML streams:
   - case normalization and legacy `/study/...` paths -> canonical `/rgpv/...`
   - branch/semester/subject/tab aliases -> their one canonical slug
   - 1st-year BT-101..BT-206 always fold onto /rgpv/first-year/sem-1|sem-2
   - hub `?tab=` queries -> canonical static resource hub paths
   Invalid branch/semester/subject/tab paths fall through (lower-cased) to the
   normal router so they render a real 404 instead of an infinite redirect. */

const HUB_PATHS = new Set([
  'important-questions',
  'previous-year-papers',
  'syllabus',
  'notes',
])

const HUB_TAB_MAP: Record<string, string> = {
  questions: '/rgpv/important-questions',
  important: '/rgpv/important-questions',
  'important-questions': '/rgpv/important-questions',
  pyq: '/rgpv/previous-year-papers',
  'previous-year-papers': '/rgpv/previous-year-papers',
  syllabus: '/rgpv/syllabus',
  revision: '/rgpv/notes',
  notes: '/rgpv/notes',
}

const SUBJECT_TAB_ALIASES: Record<string, StudyTab> = {
  questions: 'questions',
  important: 'questions',
  'important-questions': 'questions',
  pyq: 'pyq',
  syllabus: 'syllabus',
  notes: 'revision',
  revision: 'revision',
}

function splitPath(pathname: string): string[] {
  return pathname
    .toLowerCase()
    .split('/')
    .filter(Boolean)
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const lowerPath = pathname.toLowerCase()
  const isStudy = lowerPath === '/study' || lowerPath.startsWith('/study/')
  const isRgpv = lowerPath === '/rgpv' || lowerPath.startsWith('/rgpv/')

  if (!isStudy && !isRgpv) return NextResponse.next()

  const params = new URLSearchParams(request.nextUrl.search)
  const currentSearch = request.nextUrl.search.replace(/^\?/, '')

  let segments = splitPath(pathname)
  if (segments[0] === 'study') segments = segments.slice(1)
  while (segments[0] === 'rgpv') segments = segments.slice(1)

  const respond = (targetPath: string) => {
    const search = params.toString()
    if (targetPath === pathname && search === currentSearch) {
      return NextResponse.next()
    }
    const url = request.nextUrl.clone()
    url.pathname = targetPath
    url.search = search ? `?${search}` : ''
    return NextResponse.redirect(url, 308)
  }

  // Hub directory (`/rgpv`, `/study`, `/study/rgpv`) and the four static hubs.
  const isHubRoot = segments.length === 0
  const isHubPath = segments.length > 0 && HUB_PATHS.has(segments[0])

  if (isHubRoot || isHubPath) {
    if (segments.length > 1) {
      // Extra path after a hub slug can never match a route: normalize to 404.
      return respond(`/rgpv/${segments.join('/')}`)
    }

    let targetHub = isHubRoot ? '/rgpv' : `/rgpv/${segments[0]}`

    if (params.has('tab')) {
      const mappedHub = HUB_TAB_MAP[(params.get('tab') ?? '').toLowerCase()]
      if (mappedHub) targetHub = mappedHub
      params.delete('tab')
    }

    return respond(targetHub)
  }

  // `/rgpv/[branch]...`
  const branchId = normalizeBranchSlug(segments[0])

  if (!branchId) {
    // Unknown branch: keep the lower-cased legacy path so the router 404s.
    return respond(`/rgpv/${segments.join('/')}`)
  }

  // Branch hub.
  if (segments.length < 2) {
    params.delete('tab')
    return respond(`/rgpv/${branchId}`)
  }

  // Semester directory.
  const semId = normalizeSemSlug(segments[1])
  if (!semId) {
    return respond(`/rgpv/${branchId}/${segments.slice(1).join('/')}`)
  }

  // Optional query fallbacks: `?subject=` and `?tab=`.
  let subjectRaw: string | undefined = segments[2]
  let subjectFromQuery = false
  if (!subjectRaw && params.has('subject')) {
    subjectRaw = params.get('subject') ?? undefined
    subjectFromQuery = true
  }

  if (!subjectRaw) {
    params.delete('tab')
    return respond(`/rgpv/${branchId}/${semId}`)
  }

  const subjectSlug = normalizeSubjectSlug(subjectRaw)
  if (!subjectSlug) {
    const rest = segments.length > 2 ? `/${segments.slice(2).join('/')}` : ''
    return respond(`/rgpv/${branchId}/${semId}${rest}`)
  }

  if (subjectFromQuery) params.delete('subject')

  const baseSubjectPath = getCanonicalSubjectPath(
    branchId,
    semId,
    subjectSlug,
    'questions',
  )

  // Unknown tab slugs (or extra path segments) stay under the base subject so
  // they resolve to a real 404 instead of a stale alias.
  if (segments.length > 4) {
    return respond(`${baseSubjectPath}/${segments.slice(3).join('/')}`)
  }

  let tabRaw: string | undefined = segments[3]
  let tabFromQuery = false
  if (!tabRaw && params.has('tab')) {
    tabRaw = params.get('tab') ?? undefined
    tabFromQuery = true
  }

  if (!tabRaw) {
    return respond(baseSubjectPath)
  }

  if (tabFromQuery) params.delete('tab')

  const tab = SUBJECT_TAB_ALIASES[tabRaw.toLowerCase()]
  if (!tab) {
    const rawTail = segments.length > 3 ? segments.slice(3).join('/') : tabRaw
    return respond(`${baseSubjectPath}/${rawTail}`)
  }

  return respond(
    getCanonicalSubjectPath(branchId, semId, subjectSlug, tab),
  )
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icons/|api/|.*\\..*).*)',
  ],
}
