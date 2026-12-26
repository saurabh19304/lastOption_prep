import type { MetadataRoute } from 'next'
import {
  BRANCHES,
  getCuratedSubjects,
  getSubjectsFor,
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
    { url: `${BASE_URL}/panic`, lastModified, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/about`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/feedback`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/contact`, lastModified, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${BASE_URL}/terms`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/privacy`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const branchRoutes: MetadataRoute.Sitemap = BRANCHES.filter(
    (branch) =>
      branch.semesters.some(
        (semId) => getSubjectsFor(branch.id, semId).length > 0,
      ),
  ).map((branch) => ({
    url: `${BASE_URL}/rgpv/${branch.id}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: branch.id === 'cse' || branch.id === 'first-year' ? 0.85 : 0.75,
  }))

  // Only semesters with at least one subject page are indexable.
  const semesterRoutes: MetadataRoute.Sitemap = BRANCHES.flatMap((branch) =>
    branch.semesters
      .filter((semId) => getSubjectsFor(branch.id, semId).length > 0)
      .map((semId) => ({
        url: `${BASE_URL}/rgpv/${branch.id}/${semId}`,
        lastModified,
        changeFrequency: 'monthly' as const,
        priority: branch.id === 'cse' || branch.id === 'first-year' ? 0.8 : 0.7,
      })),
  )

  // Only fully analyzed (curated) subjects are indexable; index stubs are
  // deliberately noindex,follow and excluded here.
  const seen = new Set<string>()
  const subjectRoutes: MetadataRoute.Sitemap = []
  const tabs = ['questions', 'pyq', 'syllabus', 'revision'] as const

  for (const subject of getCuratedSubjects()) {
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
