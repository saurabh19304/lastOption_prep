import { NextResponse, type NextRequest } from 'next/server'

/* Study URLs are strictly lower-case and use one canonical tab slug per tab.
   Case variants are redirected at the edge with a real 308 + Location header
   so crawlers never index duplicate casing. Lower-case alias tab slugs
   (/questions, /revision) are handled by next.config.mjs redirects. */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  let target = pathname.toLowerCase()

  // Fold case variants of the alias tab slugs straight onto the canonical tab
  // so even `/Questions` resolves in a single permanent redirect.
  if (target.endsWith('/questions')) {
    target = `${target.slice(0, -'/questions'.length)}/important-questions`
  } else if (target.endsWith('/revision')) {
    target = `${target.slice(0, -'/revision'.length)}/notes`
  }

  if (target === pathname) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = target
  return NextResponse.redirect(url, 308)
}

export const config = {
  matcher: ['/study/:path*'],
}
