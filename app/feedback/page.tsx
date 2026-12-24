import type { Metadata } from 'next'
import Link from 'next/link'
import { Flag } from 'lucide-react'
import { JsonLd } from '@/components/seo/json-ld'
import { Container, Eyebrow } from '@/components/ui/section'
import {
  FeedbackForm,
  type FeedbackPrefill,
} from '@/components/feedback/feedback-form'
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_SOURCES,
  type FeedbackCategory,
  type FeedbackSource,
} from '@/lib/validation'

const FEEDBACK_TITLE = 'Feedback & RGPV Paper Requests'
const FEEDBACK_DESCRIPTION =
  'Report a wrong answer, request a missing RGPV paper, flag a UI bug or suggest a feature. No login, email optional, takes about 15 seconds.'

export const metadata: Metadata = buildMetadata({
  title: FEEDBACK_TITLE,
  description: FEEDBACK_DESCRIPTION,
  path: '/feedback',
  keywords: [
    'request RGPV question paper',
    'report wrong answer RGPV',
    'RGPV PYQ missing paper',
    'LastOption feedback',
  ],
  socialTitle: 'Feedback & paper requests — LastOption',
  socialDescription:
    'Wrong answer, missing PYQ, bug or feature idea? Send it in 15 seconds — no account needed.',
})

const FEEDBACK_JSON_LD = jsonLdGraph([
  webPageSchema({
    path: '/feedback',
    name: `${FEEDBACK_TITLE} — LastOption`,
    description: FEEDBACK_DESCRIPTION,
    type: 'ContactPage',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Feedback & Paper Requests', path: '/feedback' },
  ]),
])

type SearchParamValue = string | string[] | undefined

function pick(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchParamValue>>
}) {
  const params = await searchParams

  const rawCategory = pick(params.category)
  const category = (FEEDBACK_CATEGORIES as readonly string[]).includes(
    rawCategory ?? '',
  )
    ? (rawCategory as FeedbackCategory)
    : undefined

  const rawSource = pick(params.source)
  const source = (FEEDBACK_SOURCES as readonly string[]).includes(
    rawSource ?? '',
  )
    ? (rawSource as FeedbackSource)
    : 'feedback-page'

  const subjectCode = pick(params.subject)?.trim().slice(0, 30).toUpperCase()
  const questionId = pick(params.question)?.trim().slice(0, 80)

  const prefill: FeedbackPrefill = {
    category,
    source,
    ...(subjectCode ? { subjectCode } : {}),
    ...(questionId ? { questionId } : {}),
  }

  return (
    <main className="page-enter w-full overflow-x-clip pb-24 lg:pb-0">
      <JsonLd data={FEEDBACK_JSON_LD} />
      <section className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,rgba(255,90,54,0.13),transparent_65%)]"
        />

        <Container className="relative max-w-3xl pb-16 pt-28 sm:pt-36 lg:pb-24 lg:pt-40">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>Feedback desk</Eyebrow>
            <h1 className="mt-4 text-balance font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-foreground sm:text-5xl">
              Report it in{' '}
              <span className="font-editorial text-[1.1em] font-normal italic tracking-normal text-primary">
                15 seconds.
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">
              A wrong answer, a missing paper, a broken button, or an idea worth
              building. No account and no email required — every report lands on
              a real desk.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-muted-foreground">
              {['No login', 'Email optional', 'Reviewed by a person'].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-border bg-surface/50 px-2.5 py-1"
                  >
                    {item}
                  </span>
                ),
              )}
            </div>
          </div>

          <div className="mt-10">
            <FeedbackForm prefill={prefill} />
          </div>

          <p className="mx-auto mt-6 max-w-xl text-center text-xs leading-relaxed text-muted-foreground">
            Mid-study? Tap{' '}
            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-surface/60 px-1.5 py-0.5 align-middle font-mono text-[10px] text-foreground/85">
              <Flag aria-hidden="true" className="h-2.5 w-2.5" />
              Report error
            </span>{' '}
            on any question in Study Mode or Panic Mode — the subject code and
            question ID are attached automatically. For anything else,{' '}
            <Link
              href="/contact"
              className="font-medium text-primary underline decoration-primary/30 underline-offset-2 transition-colors hover:decoration-primary"
            >
              talk to the team
            </Link>
            .
          </p>
        </Container>
      </section>
    </main>
  )
}
