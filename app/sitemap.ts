import type { MetadataRoute } from 'next'
import {
  BRANCHES,
  SEMESTERS,
  STUDY_SUBJECTS,
  getSubjectsFor,
} from '@/lib/data/study-catalog'
import { TAB_TO_SLUG } from '@/lib/study-navigation'
import { SITE_LAST_MODIFIED, SITE_URL } from '@/lib/site'

const BASE_URL = SITE_URL

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = SITE_LAST_MODIFIED

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/rgpv`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/panic`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/feedback`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  // Semester landing pages (canonical directory URLs such as
  // /study/rgpv/cse/sem-7) — each lists every subject in that semester.
  const semesterRoutes: MetadataRoute.Sitemap = BRANCHES.flatMap((branch) =>
    branch.semesters.flatMap((semId) => {
      const sem = SEMESTERS[semId]
      if (getSubjectsFor(branch.id, semId).length === 0) return []
      return [
        {
          url: `${BASE_URL}/study/rgpv/${branch.id}/${sem.id}`,
          lastModified,
          changeFrequency: 'monthly' as const,
          priority: branch.id === 'cse' ? 0.8 : 0.7,
        },
      ]
    }),
  )

  const resourceTabs = Object.values(TAB_TO_SLUG)
  const subjectRoutes: MetadataRoute.Sitemap = STUDY_SUBJECTS.flatMap((s) =>
    resourceTabs.map((tabSlug) => ({
      url: `${BASE_URL}/study/rgpv/${s.branchId}/${s.semId}/${s.slug}/${tabSlug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority:
        tabSlug === 'important-questions'
          ? 0.85
          : tabSlug === 'pyq'
            ? 0.75
            : tabSlug === 'syllabus'
              ? 0.7
              : 0.65,
    })),
  )

  return [...staticRoutes, ...semesterRoutes, ...subjectRoutes]
}
