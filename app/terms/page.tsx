import type { Metadata } from 'next'
import { TermsDocument } from '@/components/legal/legal-content'
import { JsonLd } from '@/components/seo/json-ld'
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

const TERMS_TITLE = 'Terms of Use'
const TERMS_DESCRIPTION =
  'The plain-English terms for using LastOption: academic fair use, no login, local progress storage, acceptable use, accuracy, and takedowns.'

export const metadata: Metadata = buildMetadata({
  title: TERMS_TITLE,
  description: TERMS_DESCRIPTION,
  path: '/terms',
  keywords: ['LastOption terms of use', 'RGPV study app terms'],
  socialTitle: 'Terms of Use — LastOption',
  socialDescription:
    'Academic fair use, local-first progress, no login, and honest disclaimers.',
})

const TERMS_JSON_LD = jsonLdGraph([
  webPageSchema({
    path: '/terms',
    name: `${TERMS_TITLE} — LastOption`,
    description: TERMS_DESCRIPTION,
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: TERMS_TITLE, path: '/terms' },
  ]),
])

export default function TermsPage() {
  return (
    <>
      <JsonLd data={TERMS_JSON_LD} />
      <TermsDocument />
    </>
  )
}
