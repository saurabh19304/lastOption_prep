import { SITE_URL } from '@/lib/site'
import {
  BRANCHES,
  STUDY_SUBJECTS,
  getCuratedSubjects,
} from '@/lib/data/study-catalog'
import { getCanonicalSubjectPath } from '@/lib/study-navigation'

export async function GET() {
  const flagship = getCuratedSubjects()
  const inProgress = STUDY_SUBJECTS.length - flagship.length

  const lines = [
    '# LastOption',
    '',
    '> Independent, free, no-login exam prep tool for RGPV (Rajiv Gandhi Proudyogiki Vishwavidyalaya) B.Tech students. Previous-year questions (PYQs) are ranked by repeat count, marks weightage, and study time — with structured SSR answers, technical diagrams, and solved PYQ papers.',
    '',
    '## Coverage',
    `- Branches (${BRANCHES.length}): ${BRANCHES.map((b) => `${b.shortLabel} (${b.id})`).join(', ')}`,
    `- Indexed Subject Pages: ${STUDY_SUBJECTS.length} canonical subjects (common 1st-year BT-101..BT-206 codes always canonicalize under /rgpv/first-year/sem-1 or /sem-2). ${flagship.length} are fully analyzed flagship subjects; the other ${inProgress} are honest index entries marked “Analysis in progress” (noindex,follow) until their papers are checked.`,
    '- Methodology: Every question in a fully analyzed subject is tagged to a syllabus unit and counted across verified RGPV sessions (2022–2024).',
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
    '## Flagship Subjects (Fully Analyzed: 2022–2024 Papers, Solved PYQs & Diagrams)',
    ...flagship.map(
      (s) =>
        `- [${s.code} ${s.title}](${SITE_URL}${getCanonicalSubjectPath(s.branchId, s.semId, s.slug, 'questions')}) — ${s.papersChecked} papers checked, ${s.repeatRatePercent}% repeat rate`,
    ),
    '',
    '## Sitemap',
    `- ${SITE_URL}/sitemap.xml`,
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
