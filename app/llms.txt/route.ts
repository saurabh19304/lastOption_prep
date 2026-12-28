import { getLiveSitemapManifest } from '@/lib/api/catalog-adapter'
import type { BranchId, SemesterId } from '@/lib/data/study-catalog'
import { SITE_URL } from '@/lib/site'
import { getCanonicalSubjectPath } from '@/lib/study-navigation'

export const revalidate = 300

export async function GET() {
  const manifest = await getLiveSitemapManifest()

  const lines = [
    '# LastOption',
    '',
    '> Independent, free, no-login exam prep tool for RGPV (Rajiv Gandhi Proudyogiki Vishwavidyalaya) B.Tech students. Previous-year questions (PYQs) are ranked by repeat count, marks weightage, and study time — with structured SSR answers, technical diagrams, and solved PYQ papers.',
    '',
    '## Coverage',
    `- Branches (${manifest.branches.length}): ${manifest.branches.map((b) => `${b.code} (${b.slug})`).join(', ')}`,
    `- Published Subject Pages: ${manifest.subjects.length} canonical subjects (common 1st-year BT-101..BT-206 codes always canonicalize under /rgpv/first-year/sem-1 or /sem-2).`,
    '- Methodology: Every question in a fully analyzed subject is tagged to a syllabus unit and counted across verified RGPV sessions.',
    '- Diagrams & Solutions: High-repeat answers and solved PYQs include inline vector schematics and structured step-by-step solutions rendered directly in SSR HTML.',
    '',
    '## Canonical URL Patterns',
    `- Master Directory: ${SITE_URL}/rgpv`,
    `- Important Questions: ${SITE_URL}/rgpv/[branch]/[sem]/[subject]`,
    `- PYQ Papers & Solutions: ${SITE_URL}/rgpv/[branch]/[sem]/[subject]/pyq`,
    `- Syllabus & Unit Weightage: ${SITE_URL}/rgpv/[branch]/[sem]/[subject]/syllabus`,
    `- Revision Notes: ${SITE_URL}/rgpv/[branch]/[sem]/[subject]/notes`,
    '',
    '## Resource Hubs',
    `- [Important Questions Hub](${SITE_URL}/rgpv/important-questions)`,
    `- [Previous Year Papers Hub](${SITE_URL}/rgpv/previous-year-papers)`,
    `- [Syllabus & Weightage Hub](${SITE_URL}/rgpv/syllabus)`,
    `- [Revision Notes Hub](${SITE_URL}/rgpv/notes)`,
    '',
    '## Published Subjects',
    ...manifest.subjects.map((s) => {
      const branchId = s.canonicalBranchSlug as BranchId
      const semId = `sem-${s.canonicalSemester}` as SemesterId
      const flags = [s.hasPyqs ? 'PYQs' : null, s.hasNotes ? 'Notes' : null]
        .filter(Boolean)
        .join(' · ')
      return `- [${s.code} ${s.title}](${SITE_URL}${getCanonicalSubjectPath(branchId, semId, s.slug, 'questions')})${flags ? ` — ${flags}` : ''}`
    }),
    '',
    '## Sitemap',
    `- ${SITE_URL}/sitemap.xml`,
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=3600',
    },
  })
}
