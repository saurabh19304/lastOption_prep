import type { Metadata } from 'next'
import { NotFoundGlitch } from '@/components/ui/not-found-glitch'
import { DEFAULT_OG_IMAGE, absoluteUrl } from '@/lib/seo'
import { SITE_LOCALE, SITE_NAME } from '@/lib/site'

const NOT_FOUND_TITLE = 'Page Not Found (404) | LastOption'
const NOT_FOUND_DESCRIPTION =
  'The page you opened is out of syllabus. Browse RGPV subjects, PYQs and repeat-ranked important questions on LastOption.'

const NOT_FOUND_IMAGE = {
  url: absoluteUrl(DEFAULT_OG_IMAGE.url),
  width: DEFAULT_OG_IMAGE.width,
  height: DEFAULT_OG_IMAGE.height,
  alt: DEFAULT_OG_IMAGE.alt,
}

/* Next automatically emits `<meta name="robots" content="noindex">` for this
   boundary, so no robots override is needed here (and the root layout must not
   emit a conflicting global robots tag). */
export const metadata: Metadata = {
  title: { absolute: NOT_FOUND_TITLE },
  description: NOT_FOUND_DESCRIPTION,
  openGraph: {
    title: NOT_FOUND_TITLE,
    description: NOT_FOUND_DESCRIPTION,
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    type: 'website',
    images: [NOT_FOUND_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: NOT_FOUND_TITLE,
    description: NOT_FOUND_DESCRIPTION,
    images: [NOT_FOUND_IMAGE.url],
  },
}

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background pt-16">
      <NotFoundGlitch />
    </main>
  )
}
