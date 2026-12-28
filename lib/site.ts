/* Central site constants shared by pages, forms, metadata and JSON-LD.
   Update the env vars in `.env.local` (see `.env.example`) or edit the
   fallback values below before launch. */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://lastoption.in'
).replace(/\/+$/, '')

export const SITE_NAME = 'LastOption'

export const SITE_DESCRIPTION =
  'RGPV previous-year questions ranked by repeat count, marks and study time. Free, no login.'

export const SITE_TAGLINE = 'RGPV PYQs & repeated important questions'
export const SITE_LOCALE = 'en_IN'

/* Used for canonical/OG image resolution; the route lives at app/opengraph-image.tsx. */
export const SITE_OG_IMAGE_PATH = '/opengraph-image'

/* Raster brand icon generated from public/favicon.svg (512px, used in JSON-LD). */
export const SITE_LOGO_PATH = '/icons/icon-512.png'

/* Shared freshness date for sitemap + JSON-LD. Override at deploy time with
   NEXT_PUBLIC_SITE_UPDATED_AT (ISO date) whenever content changes. */
const FALLBACK_UPDATED_AT = '2026-12-24T00:00:00.000Z'
const parsedUpdatedAt = new Date(
  process.env.NEXT_PUBLIC_SITE_UPDATED_AT || FALLBACK_UPDATED_AT,
)
export const SITE_LAST_MODIFIED = Number.isNaN(parsedUpdatedAt.getTime())
  ? new Date(FALLBACK_UPDATED_AT)
  : parsedUpdatedAt

export interface SiteLink {
  label: string
  href: string
  /** Opens in a new tab with rel="noreferrer" */
  external?: boolean
}

/* Two inboxes, two jobs. Keeping them separate means paper submissions do not
   get lost between partnership threads. */
export const CONTACT_EMAILS = {
  general:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@lastoption.in',
  papers: process.env.NEXT_PUBLIC_PAPERS_EMAIL || 'papers@lastoption.in',
} as const

export const REPO_URL = 'https://github.com/saurabh19304/lastOption_prep'

/* Checkable community links only. Add LinkedIn / Instagram / WhatsApp channel
   URLs here once those accounts are live — cards render whatever is in this
   list, so nothing needs touching in components. */
export const SOCIAL_LINKS: SiteLink[] = [
  { label: 'GitHub', href: REPO_URL, external: true },
  {
    label: 'Report an issue',
    href: `${REPO_URL}/issues`,
    external: true,
  },
]
