import type { Metadata } from 'next'
import { RgpvIntentHub, getIntentMeta } from '@/components/study/rgpv-intent-hub'
import { JsonLd } from '@/components/seo/json-ld'
import { breadcrumbSchema, buildMetadata, jsonLdGraph, webPageSchema } from '@/lib/seo'

const meta = getIntentMeta('syllabus')

export const revalidate = 86400

export const metadata: Metadata = buildMetadata({
  title: meta.title,
  description: meta.description,
  path: meta.href,
  keywords: ['RGPV syllabus', 'RGPV B.Tech unit weightage', 'RGPV semester syllabus'],
})

const jsonLd = jsonLdGraph([
  webPageSchema({ path: meta.href, name: meta.title, description: meta.description, type: 'CollectionPage' }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'RGPV', path: '/rgpv' },
    { name: 'Syllabus', path: meta.href },
  ]),
])

export default function RgpvSyllabusHubPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <RgpvIntentHub intent="syllabus" />
    </>
  )
}
