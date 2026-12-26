import type { MetadataRoute } from 'next'
import { getLiveSitemapManifest } from '@/lib/api/catalog-adapter'
import type { BranchId, SemesterId } from '@/lib/data/study-catalog'
import { SITE_LAST_MODIFIED, SITE_URL } from '@/lib/site'
import { getCanonicalSubjectPath } from '@/lib/study-navigation'

const BASE_URL = SITE_URL

export const revalidate = 300

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = SITE_LAST_MODIFIED
  const manifest = await getLiveSitemapManifest()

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

  const branchRoutes: MetadataRoute.Sitemap = manifest.branches.map((branch) => ({
    url: `${BASE_URL}/rgpv/${branch.slug}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: branch.slug === 'cse' || branch.slug === 'first-year' ? 0.85 : 0.75,
  }))

  const semesterRoutes: MetadataRoute.Sitemap = manifest.semesters.map((entry) => ({
    url: `${BASE_URL}/rgpv/${entry.branchSlug}/sem-${entry.semester}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: entry.branchSlug === 'cse' || entry.branchSlug === 'first-year' ? 0.8 : 0.7,
  }))

  const seen = new Set<string>()
  const subjectRoutes: MetadataRoute.Sitemap = []
  const tabs = ['questions', 'pyq', 'syllabus', 'revision'] as const

  for (const subject of manifest.subjects) {
    const branchId = subject.canonicalBranchSlug as BranchId
    const semId = `sem-${subject.canonicalSemester}` as SemesterId
    const subjectModified = subject.lastVerifiedAt || subject.updatedAt || lastModified

    for (const tab of tabs) {
      const path = getCanonicalSubjectPath(branchId, semId, subject.slug, tab)
      if (seen.has(path)) continue
      seen.add(path)
      subjectRoutes.push({
        url: `${BASE_URL}${path}`,
        lastModified: subjectModified,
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
