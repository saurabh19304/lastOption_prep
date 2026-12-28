import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Search as SearchIcon,
  Sparkles,
} from 'lucide-react'
import { Container, Eyebrow } from '@/components/ui/section'
import { buildMetadata } from '@/lib/seo'
import {
  demoSubjects,
  popularSubjects,
  searchQuestions,
  searchSubjects,
  subjectHref,
  type DemoSubject,
  type SampleQuestion,
} from '@/lib/subjects'
import { cn } from '@/lib/utils'

export const metadata: Metadata = buildMetadata({
  title: 'Search RGPV Subjects, PYQs & Repeated Questions',
  description:
    'Search every RGPV B.Tech subject, previous-year paper, and repeated important question. Results open straight into Study Mode — free, no login.',
  path: '/search',
  noIndex: true,
  socialTitle: 'Search RGPV subjects, PYQs & repeated questions — LastOption',
})

const QUICK_QUERIES = ['CS-701', 'CS-602', 'DBMS', 'Compiler'] as const
const SUBJECT_NAMES = new Map(demoSubjects.map((subject) => [subject.code, subject.name]))

type SearchParamValue = string | string[] | undefined

function pick(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

function SubjectCard({ subject }: { subject: DemoSubject }) {
  const hasStats = subject.papers > 0
  const pct = hasStats
    ? Math.round((subject.topRepeat / subject.papers) * 100)
    : 0
  return (
    <Link
      href={subjectHref(subject.code)}
      className="lo-panel lo-panel-glow group flex h-full items-start gap-3 rounded-2xl p-4"
    >
      <span className="mt-0.5 shrink-0 rounded-lg border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-xs font-semibold tabular-nums text-primary">
        {subject.code}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-semibold tracking-[-0.02em] text-foreground">
          {subject.name}
        </span>
        <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          {subject.branch} · Semester {subject.semester}
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {hasStats ? (
            <>
              <span className="font-mono tabular-nums text-repeat-400">
                {subject.topRepeat}/{subject.papers} papers repeat
              </span>
              <span className="font-mono tabular-nums">{pct}%</span>
            </>
          ) : (
            <span className="font-mono text-[11px] text-muted-foreground">
              Analysis in progress
            </span>
          )}
        </span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
      />
    </Link>
  )
}

function QuestionRow({ item }: { item: SampleQuestion }) {
  return (
    <Link
      href={subjectHref(item.subjectCode)}
      className="group flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-surface/60 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-snug text-foreground">
          {item.question}
        </span>
        <span className="mt-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          {item.subjectCode} · {SUBJECT_NAMES.get(item.subjectCode) ?? 'Subject'}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10px] tabular-nums text-primary">
          Asked {item.askedCount}×
        </span>
        <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
          {item.marks}
        </span>
        <ArrowRight
          aria-hidden="true"
          className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
        />
      </span>
    </Link>
  )
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: SearchParamValue }>
}) {
  const params = await searchParams
  const query = (pick(params.q) ?? '').trim().slice(0, 80)
  const subjects = query ? searchSubjects(query, 24) : []
  const questions = query ? searchQuestions(query, 12) : []
  const total = subjects.length + questions.length

  return (
    <main className="page-enter min-h-screen w-full overflow-x-clip bg-background pb-24 pt-24 sm:pt-28">
      <Container className="max-w-4xl">
        {/* Search hero */}
        <section className="relative overflow-hidden rounded-3xl border border-border bg-surface/50 px-5 py-8 sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
          />
          <div className="relative">
            <Eyebrow>Search · RGPV B.Tech</Eyebrow>
            <h1 className="mt-3 text-balance font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-foreground sm:text-5xl">
              Find your{' '}
              <span className="font-editorial text-[1.1em] font-normal italic tracking-normal text-primary">
                subject.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              Search every RGPV branch, subject code, previous-year paper and
              repeated question in one place. Results open straight into Study
              Mode — no login, no dead ends.
            </p>

            <form
              action="/search"
              method="get"
              role="search"
              className="mt-6 flex flex-col gap-2.5 sm:flex-row"
            >
              <span className="relative block min-w-0 flex-1">
                <SearchIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
                />
                <label htmlFor="search-q" className="sr-only">
                  Search subjects, topics, or question text
                </label>
                <input
                  id="search-q"
                  name="q"
                  type="search"
                  defaultValue={query}
                  placeholder="Try CS-701, DBMS, compiler…"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="lo-field h-12 w-full !pl-11 !pr-4 !text-base [&::-webkit-search-cancel-button]:hidden"
                />
              </span>
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_rgba(255,90,54,0.32)] transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
              >
                <SearchIcon aria-hidden="true" className="h-4 w-4" />
                Search
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
                Try
              </span>
              {QUICK_QUERIES.map((term) => {
                const active = term.toLowerCase() === query.toLowerCase()
                return (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'rounded-full border px-3 py-1 font-mono text-[11px] transition-colors',
                      active
                        ? 'border-primary/50 bg-primary/10 text-primary'
                        : 'border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground',
                    )}
                  >
                    {term}
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        {query ? (
          <section className="mt-10" aria-labelledby="search-results-heading">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="text-kicker text-primary">Search results</p>
                <h2
                  id="search-results-heading"
                  className="mt-1.5 break-words font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl"
                >
                  {total > 0 ? `Matches for “${query}”` : `No matches for “${query}”`}
                </h2>
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground num-tabular">
                {total} {total === 1 ? 'result' : 'results'}
              </p>
            </div>

            {total === 0 ? (
              <div className="lo-panel mt-6 rounded-2xl p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-xl">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
                      We couldn’t find that on the desk yet.
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      Try a subject code like CS-701 or a topic like “compiler”
                      or “normalization”. If a paper or subject is missing, tell
                      us and we’ll index it.
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Link
                      href={`/feedback?category=missing-pyq&subject=${encodeURIComponent(query)}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      Request this paper
                    </Link>
                    <Link
                      href="/rgpv"
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      Browse directory
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-8">
                {subjects.length > 0 ? (
                  <div>
                    <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      <BookOpen aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                      Subjects
                    </h3>
                    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                      {subjects.map((subject) => (
                        <li key={subject.code}>
                          <SubjectCard subject={subject} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {questions.length > 0 ? (
                  <div>
                    <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                      Repeated questions
                    </h3>
                    <ul className="lo-panel mt-3 divide-y divide-border/60 overflow-hidden rounded-2xl">
                      {questions.map((item) => (
                        <li key={item.id}>
                          <QuestionRow item={item} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            )}
          </section>
        ) : (
          <section className="mt-10" aria-labelledby="browse-heading">
            <div className="border-b border-border pb-4">
              <p className="text-kicker text-primary">Start here</p>
              <h2
                id="browse-heading"
                className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl"
              >
                Popular subjects right now
              </h2>
            </div>

            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {popularSubjects.map((subject) => (
                <li key={subject.code}>
                  <SubjectCard subject={subject} />
                </li>
              ))}
            </ul>

            <div className="lo-panel mt-6 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                  Looking for another branch or semester?
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  The full RGPV directory lists every branch, semester, and
                  subject in the catalog.
                </p>
              </div>
              <Link
                href="/rgpv"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                Open RGPV directory
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}
      </Container>
    </main>
  )
}
