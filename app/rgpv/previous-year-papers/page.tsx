import type { Metadata } from 'next'
import { RgpvIntentHub, getIntentMeta } from '@/components/study/rgpv-intent-hub'
import { JsonLd } from '@/components/seo/json-ld'
import { breadcrumbSchema, buildMetadata, jsonLdGraph, webPageSchema } from '@/lib/seo'

const meta = getIntentMeta('pyq')

export const revalidate = 86400

export const metadata: Metadata = buildMetadata({
  title: meta.title,
  description: meta.description,
  path: meta.href,
  keywords: ['RGPV PYQ papers', 'RGPV previous year question papers', 'RGPV solved papers'],
})

const jsonLd = jsonLdGraph([
  webPageSchema({ path: meta.href, name: meta.title, description: meta.description, type: 'CollectionPage' }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'RGPV', path: '/rgpv' },
    { name: 'Previous Year Papers', path: meta.href },
  ]),
])

export default function RgpvPyqHubPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <RgpvIntentHub intent="pyq" />
    </>
  )
}
