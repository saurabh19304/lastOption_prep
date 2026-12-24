import type { Metadata } from 'next'
import { PrivacyDocument } from '@/components/legal/legal-content'
import { JsonLd } from '@/components/seo/json-ld'
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

const PRIVACY_TITLE = 'Privacy Policy'
const PRIVACY_DESCRIPTION =
  'How LastOption handles your data: no login, local-first progress, no ad trackers or data selling, and exactly what the contact and feedback forms send.'

export const metadata: Metadata = buildMetadata({
  title: PRIVACY_TITLE,
  description: PRIVACY_DESCRIPTION,
  path: '/privacy',
  keywords: ['LastOption privacy policy', 'RGPV study app privacy'],
  socialTitle: 'Privacy Policy — LastOption',
  socialDescription:
    'No login, local-first progress, no ad trackers, and no selling of student data.',
})

const PRIVACY_JSON_LD = jsonLdGraph([
  webPageSchema({
    path: '/privacy',
    name: `${PRIVACY_TITLE} — LastOption`,
    description: PRIVACY_DESCRIPTION,
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: PRIVACY_TITLE, path: '/privacy' },
  ]),
])

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={PRIVACY_JSON_LD} />
      <PrivacyDocument />
    </>
  )
}
