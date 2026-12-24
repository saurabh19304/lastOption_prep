import type { MetadataRoute } from 'next'
import { STUDY_SUBJECTS } from '@/lib/data/study-catalog'
import { TAB_TO_SLUG } from '@/lib/study-navigation'
import { SITE_URL } from '@/lib/site'

const BASE_URL = SITE_URL

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/rgpv`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/panic`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/feedback`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/contact`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${BASE_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const resourceTabs = Object.values(TAB_TO_SLUG)
  const subjectRoutes: MetadataRoute.Sitemap = STUDY_SUBJECTS.flatMap((s) =>
    resourceTabs.map((tabSlug) => ({
      url: `${BASE_URL}/study/rgpv/${s.branchId}/${s.semId}/${s.slug}/${tabSlug}`,
      changeFrequency: 'monthly' as const,
      priority: tabSlug === 'important-questions' ? 0.85 : 0.75,
    })),
  )

  return [...staticRoutes, ...subjectRoutes]
}
