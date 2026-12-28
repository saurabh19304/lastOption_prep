import type { Metadata } from 'next'
import { PanicCockpit, type PanicMode } from '@/components/panic/panic-cockpit'
import { JsonLd } from '@/components/seo/json-ld'
import { getLivePanicSubjects } from '@/lib/api/catalog-adapter'
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdGraph,
  webApplicationSchema,
  webPageSchema,
} from '@/lib/seo'

const VALID_MODES: readonly PanicMode[] = ['panic', 'safe-pass', 'mst']

const PANIC_TITLE = 'Panic Mode — Last-Minute RGPV Exam Revision Planner'
const PANIC_DESCRIPTION =
  'Exam tomorrow? Enter your RGPV subject, hours left and units to skip — Panic Mode ranks important questions by marks per minute so you study what scores first. Free, no login.'

export const metadata: Metadata = {
  ...buildMetadata({
    title: PANIC_TITLE,
    description: PANIC_DESCRIPTION,
    path: '/panic',
    keywords: [
      'RGPV panic mode',
      'RGPV last minute revision',
      'RGPV important questions',
      'RGPV exam tomorrow',
      'RGPV study planner',
      'RGPV marks per minute',
      'lastoption panic mode',
    ],
    socialTitle: `${PANIC_TITLE} | LastOption`,
    socialDescription:
      'Hours left, units to skip, marks on the table — Panic Mode turns RGPV PYQs into a ranked last-minute revision queue.',
  }),
}

const PANIC_JSON_LD = jsonLdGraph([
  webPageSchema({
    path: '/panic',
    name: PANIC_TITLE,
    description: PANIC_DESCRIPTION,
  }),
  webApplicationSchema({
    path: '/panic',
    name: 'LastOption Panic Mode',
    description: PANIC_DESCRIPTION,
    featureList: [
      'ROI-ranked revision queue by marks per minute',
      'Panic, Safe-Pass and MST revision modes',
      'Time budget from 3 to 12 hours',
      'Skip-unit filters for targeted revision',
      'Shareable study plan URL',
    ],
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Panic Mode', path: '/panic' },
  ]),
])

export const revalidate = 300

export default async function PanicPage({
  searchParams,
}: {
  searchParams: Promise<{
    course?: string
    mode?: string
    h?: string
    hours?: string
    skip?: string
  }>
}) {
  const [sp, liveSubjects] = await Promise.all([
    searchParams,
    getLivePanicSubjects(),
  ])
  const initialCourse = sp.course ?? liveSubjects[0]?.slug ?? 'cs-701'
  const initialMode: PanicMode = VALID_MODES.includes(sp.mode as PanicMode)
    ? (sp.mode as PanicMode)
    : 'panic'
  const parsedHours = Number(sp.h ?? sp.hours ?? 6)
  const initialHours = Number.isFinite(parsedHours) ? parsedHours : 6
  const initialSkipUnits = sp.skip
    ? sp.skip
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
    : []

  return (
    <>
      <JsonLd data={PANIC_JSON_LD} />
      <PanicCockpit
        subjects={liveSubjects}
        initialCourse={initialCourse}
        initialMode={initialMode}
        initialHours={initialHours}
        initialSkipUnits={initialSkipUnits}
      />
    </>
  )
}
