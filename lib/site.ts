/* Central site constants shared by pages, forms, metadata and JSON-LD.
   Update the env vars in `.env.local` (see `.env.example`) or edit the
   fallback values below before launch. */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://lastoption.in'
).replace(/\/+$/, '')

export const SITE_NAME = 'LastOption'

export const SITE_DESCRIPTION =
  'RGPV previous-year questions ranked by repeat count, marks and study time. Free, no login.'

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
