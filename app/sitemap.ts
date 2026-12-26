import type { MetadataRoute } from 'next'
import {
  BRANCHES,
  STUDY_SUBJECTS,
} from '@/lib/data/study-catalog'
import { SITE_LAST_MODIFIED, SITE_URL } from '@/lib/site'
import { getCanonicalSubjectPath } from '@/lib/study-navigation'

const BASE_URL = SITE_URL

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = SITE_LAST_MODIFIED

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/rgpv`, lastModified, changeFrequency: 'weekly', priority: 0.95 },
    {
      url: `${BASE_URL}/rgpv/important-questions`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/rgpv/previous-year-papers`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/rgpv/syllabus`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/rgpv/notes`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    { url: `${BASE_URL}/about`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/feedback`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/contact`, lastModified, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${BASE_URL}/terms`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/privacy`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const branchRoutes: MetadataRoute.Sitemap = BRANCHES.map((branch) => ({
    url: `${BASE_URL}/rgpv/${branch.id}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: branch.id === 'cse' || branch.id === 'first-year' ? 0.85 : 0.75,
  }))

  const semesterRoutes: MetadataRoute.Sitemap = BRANCHES.flatMap((branch) =>
    branch.semesters.map((semId) => ({
      url: `${BASE_URL}/rgpv/${branch.id}/${semId}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: branch.id === 'cse' || branch.id === 'first-year' ? 0.8 : 0.7,
    })),
  )

  const seen = new Set<string>()
  const subjectRoutes: MetadataRoute.Sitemap = []
  const tabs = ['questions', 'pyq', 'syllabus', 'revision'] as const

  for (const subject of STUDY_SUBJECTS) {
    for (const tab of tabs) {
      const path = getCanonicalSubjectPath(
        subject.branchId,
        subject.semId,
        subject.slug,
        tab,
      )
      if (seen.has(path)) continue
      seen.add(path)
      subjectRoutes.push({
        url: `${BASE_URL}${path}`,
        lastModified,
        changeFrequency: 'monthly',
        priority:
          tab === 'questions'
            ? 0.85
            : tab === 'pyq'
              ? 0.8
              : tab === 'syllabus'
                ? 0.7
                : 0.65,
      })
    }
  }

  return [...staticRoutes, ...branchRoutes, ...semesterRoutes, ...subjectRoutes]
}
