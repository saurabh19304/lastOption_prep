import Link from 'next/link'
import { BookOpen, FileText, ListChecks, Sparkles } from 'lucide-react'
import { Container } from '@/components/ui/section'
import {
  RgpvIntentFilter,
  type HubBranchGroup,
} from '@/components/study/rgpv-intent-filter'
import {
  BRANCHES,
  SEMESTERS,
  type SemesterId,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { getLiveAllBranchDetails } from '@/lib/api/catalog-adapter'
import { cn } from '@/lib/utils'

const INTENT_META: Record<
  StudyTab,
  {
    eyebrow: string
    title: string
    description: string
    href: string
    label: string
    icon: typeof Sparkles
  }
> = {
  questions: {
    eyebrow: 'RGPV · Important Questions',
    title: 'RGPV B.Tech Important Questions (Branch & Sem Wise)',
    description:
      'Repeat-ranked 7-mark and 14-mark RGPV exam questions with structured answers, key formulas, and inline technical diagrams.',
    href: '/rgpv/important-questions',
    label: 'Important Qs',
    icon: Sparkles,
  },
  pyq: {
    eyebrow: 'RGPV · Previous Year Papers',
    title: 'RGPV B.Tech Previous Year Question Papers (2022–2024)',
    description:
      'Browse session-wise RGPV question papers with archival sheet previews and step-by-step solved answers.',
    href: '/rgpv/previous-year-papers',
    label: 'PYQ Papers',
    icon: FileText,
  },
  syllabus: {
    eyebrow: 'RGPV · Syllabus & Weightage',
    title: 'RGPV B.Tech Syllabus Overlaid With Repeat %',
    description:
      'All 5 units for every branch and semester paired with historical marks weightage and MST tags.',
    href: '/rgpv/syllabus',
    label: 'Syllabus',
    icon: ListChecks,
  },
  revision: {
    eyebrow: 'RGPV · Revision Notes',
    title: 'RGPV B.Tech One-Page Revision Notes & Formulas',
    description:
      'Concise exam-eve cheat sheets, formula summaries, and printable schematics across all B.Tech branches.',
    href: '/rgpv/notes',
    label: 'Revision Notes',
    icon: BookOpen,
  },
}

export const INTENT_NAV_ITEMS = (
  ['questions', 'pyq', 'syllabus', 'revision'] as const
).map((id) => INTENT_META[id])

export function getIntentMeta(intent: StudyTab) {
  return INTENT_META[intent]
}

export async function RgpvIntentHub({ intent }: { intent: StudyTab }) {
  const meta = INTENT_META[intent]
  const liveBranchDetails = await getLiveAllBranchDetails()
  const detailBySlug = new Map(liveBranchDetails.map((d) => [d.branch.slug, d]))

  const hubBranches: HubBranchGroup[] = []
  for (const branch of BRANCHES) {
    const branchDetail = detailBySlug.get(branch.id)
    if (!branchDetail) continue
    const semesters = branchDetail.semesters
      .filter((semRow) => semRow.subjects.length > 0)
      .map((semRow) => {
        const semId = `sem-${semRow.semester}` as SemesterId
        const sem = SEMESTERS[semId]
        return {
          semId,
          semester: semRow.semester,
          label: sem?.label ?? `Semester ${semRow.semester}`,
          subjects: [...semRow.subjects]
            .sort((a, b) => Number(b.papersChecked > 0) - Number(a.papersChecked > 0))
            .map((s) => ({
              slug: s.slug,
              code: s.code,
              title: s.title,
              papersChecked: s.papersChecked,
              repeatRatePercent: s.repeatRatePercent,
            })),
        }
      })

    if (semesters.length > 0) {
      hubBranches.push({
        id: branch.id,
        shortLabel: branch.shortLabel,
        label: branch.label,
        semesters,
      })
    }
  }

  return (
    <main className="min-h-screen bg-background pb-20 pt-24">
      <Container className="max-w-6xl">
        <p className="text-kicker text-primary">{meta.eyebrow}</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
          {meta.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {meta.description}
        </p>

        {/* Intent hub navigation */}
        <nav
          aria-label="Resource hubs"
          className="mt-7 flex flex-wrap gap-2 border-b border-border pb-4"
        >
          {INTENT_NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = item.href === meta.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors',
                  isActive
                    ? 'border-primary/50 bg-primary/10 font-semibold text-primary'
                    : 'border-border bg-surface/50 text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <RgpvIntentFilter branches={hubBranches} intent={intent} />
      </Container>
    </main>
  )
}
