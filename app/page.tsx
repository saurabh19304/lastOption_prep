import type { Metadata } from 'next'
import { Hero } from '@/components/hero'
import { InteractivePreview } from '@/components/interactive-preview'
import { ScrollStory } from '@/components/scroll-story'
import { RepeatCounts } from '@/components/repeat-counts'
import { BentoGrid } from '@/components/bento-grid'
import { PanicModeDemo } from '@/components/panic-mode-demo'
import { TrustBlock } from '@/components/trust-block'
import { UniCards } from '@/components/uni-cards'
import { FAQ } from '@/components/faq'
import { FinalCTA } from '@/components/final-cta'
import { TeamRoster } from '@/components/about/team-roster'
import { JsonLd } from '@/components/seo/json-ld'
import {
  ScrollTextReveal,
  type ScrollTextSegment,
} from '@/components/ui/scroll-text-reveal'
import { getLiveTeam } from '@/lib/api/team-adapter'
import { popularSubjects, subjectHref } from '@/lib/subjects'
import {
  STUDY_SUBJECTS,
  getCuratedSubjects,
} from '@/lib/data/study-catalog'
import {
  buildMetadata,
  itemListSchema,
  jsonLdGraph,
  webApplicationSchema,
  webPageSchema,
} from '@/lib/seo'

const HOME_TITLE =
  'LastOption — RGPV PYQs, Repeated Important Questions & Study Notes'
const HOME_DESCRIPTION =
  'Previous-year RGPV B.Tech exam questions (PYQs) ranked by repeat count, marks, and study time. Important questions, syllabus and revision notes — free, no login.'

export const metadata: Metadata = buildMetadata({
  title: HOME_TITLE,
  absoluteTitle: true,
  description: HOME_DESCRIPTION,
  path: '/',
  keywords: [
    'RGPV PYQ',
    'RGPV previous year question papers',
    'RGPV important questions',
    'most repeated questions RGPV',
    'RGPV B.Tech CSE',
    'RGPV syllabus',
    'lastoption',
  ],
  socialTitle: HOME_TITLE,
})

const HOME_JSON_LD = jsonLdGraph([
  webPageSchema({
    path: '/',
    name: HOME_TITLE,
    description: HOME_DESCRIPTION,
  }),
  webApplicationSchema({
    path: '/',
    name: 'LastOption',
    description: HOME_DESCRIPTION,
    featureList: [
      'Repeat-ranked RGPV important questions',
      'Previous-year question papers (2022–2024)',
      'Unit-wise syllabus with repeat percentages',
      'One-page revision notes and formulas',
      'Panic Mode last-minute study planner',
    ],
  }),
  itemListSchema({
    name: 'Popular RGPV B.Tech subjects on LastOption',
    path: '/',
    items: popularSubjects.map((subject) => ({
      name: `${subject.code} ${subject.name}`,
      path: subjectHref(subject.code),
    })),
  }),
])

const CURATED_SUBJECTS = getCuratedSubjects()
const REPEAT_STATS = {
  papersChecked: CURATED_SUBJECTS.reduce(
    (total, subject) => total + subject.papersChecked,
    0,
  ),
  curatedSubjects: CURATED_SUBJECTS.length,
  indexedSubjects: STUDY_SUBJECTS.length,
  sessionsCovered: new Set(
    CURATED_SUBJECTS.flatMap((subject) =>
      subject.papers.map((paper) => `${paper.session} ${paper.year}`),
    ),
  ).size,
}

const MANIFESTO_SEGMENTS: readonly ScrollTextSegment[] = [
  { text: 'Stop digging through dead PDF groups. Stop guessing what to' },
  { text: 'skip.', accent: true },
  { text: 'Open your subject and study what' },
  { text: 'counts.', accent: true },
]

export const revalidate = 300

export default async function HomePage() {
  const liveTeam = await getLiveTeam()

  return (
    <main className="relative min-h-screen bg-background pb-16 lg:pb-0">
      <JsonLd data={HOME_JSON_LD} />
      <Hero />

      <section
        aria-label="LastOption manifesto"
        className="w-full bg-background"
      >
        <div className="mx-auto max-w-4xl px-6 py-24 text-center md:py-32">
          <p className="text-kicker mb-6 text-muted-foreground">
            The night before
          </p>
          <ScrollTextReveal
            segments={MANIFESTO_SEGMENTS}
            as="p"
            className="text-balance font-display text-[clamp(1.75rem,3.8vw,3.15rem)] font-semibold leading-[1.2] tracking-[-0.035em]"
          />
        </div>
      </section>

      <BentoGrid />
      <UniCards />
      <InteractivePreview />
      <ScrollStory />
      <RepeatCounts stats={REPEAT_STATS} />
      <PanicModeDemo />
      <TrustBlock />
      <FAQ />
      <section
        id="team"
        className="relative scroll-mt-24 border-t border-border/60"
      >
        <TeamRoster members={liveTeam} />
      </section>
      <FinalCTA />
    </main>
  )
}
