import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { TeamRoster } from '@/components/about/team-roster'
import { JsonLd } from '@/components/seo/json-ld'
import { Container, Eyebrow, Section } from '@/components/ui/section'
import {
  FULL_CSE_SUBJECTS,
  isSubjectCurated,
} from '@/lib/data/study-catalog'
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'
import { getLiveTeam, type LiveTeamMember } from '@/lib/api/team-adapter'
import { getMemberLinks } from '@/lib/team'
import { REPO_URL, SITE_URL } from '@/lib/site'

const ABOUT_TITLE =
  'About LastOption — Mission, Repeat-Ranking Method & Team'
const ABOUT_DESCRIPTION =
  'LastOption is built by engineering students tired of 200-page PDF hunts. Read why repeat-ranked RGPV papers matter, how counts work, and who owns what on the team.'

export const metadata: Metadata = buildMetadata({
  title: ABOUT_TITLE,
  absoluteTitle: true,
  description: ABOUT_DESCRIPTION,
  path: '/about',
  keywords: [
    'about LastOption',
    'LastOption team',
    'RGPV repeat ranking method',
    'RGPV PYQ methodology',
    'student built RGPV study tool',
    'lastoption',
  ],
  socialTitle: 'About LastOption — Built by students, for exam nights',
  socialDescription:
    'Why we built a repeat-ranked RGPV study desk with zero logins, no clutter, and a real team behind it.',
})

const PAPER_TOTAL = FULL_CSE_SUBJECTS.filter(isSubjectCurated).reduce(
  (total, subject) => total + subject.papersChecked,
  0,
)

const PROOF = [
  {
    value: String(PAPER_TOTAL),
    label: 'Papers mapped',
    note: 'CSE paper sets indexed',
  },
  {
    value: '0',
    label: 'Logins required',
    note: 'Open the link and study',
  },
  {
    value: '₹0',
    label: 'Free access',
    note: 'No ads, no paywall',
  },
]

function buildJsonLd(members: LiveTeamMember[]) {
  return jsonLdGraph([
    webPageSchema({
      path: '/about',
      name: ABOUT_TITLE,
      description: ABOUT_DESCRIPTION,
      type: 'AboutPage',
    }),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'About LastOption', path: '/about' },
    ]),
    ...members.map((member) => {
      const sameAs = getMemberLinks(member)
        .filter((link) => link.label !== 'Portfolio')
        .map((link) => link.href)
      const imageUrl = member.photo
        ? member.photo.startsWith('http')
          ? member.photo
          : `${SITE_URL}${member.photo}`
        : undefined
      return {
        '@type': 'Person',
        name: member.name,
        jobTitle: member.role,
        description: `${member.ownership} ${member.bio}`,
        ...(imageUrl ? { image: imageUrl } : {}),
        ...(member.links.website ? { url: member.links.website } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        worksFor: { '@id': `${SITE_URL}/#organization` },
      }
    }),
  ])
}

export const revalidate = 300

export default async function AboutPage() {
  const liveTeam = await getLiveTeam()
  const jsonLd = buildJsonLd(liveTeam)

  return (
    <main className="page-enter w-full overflow-x-clip pb-24 lg:pb-0">
      <JsonLd data={jsonLd} />

      {/* ── Editorial hero ─────────────────────────────────────────────── */}
      <section className="relative border-b border-border/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(255,90,54,0.14),transparent_65%)]"
        />
        <Container className="relative pb-14 pt-28 sm:pt-36 lg:pb-20 lg:pt-40">
          <Eyebrow>About LastOption</Eyebrow>
          <h1 className="mt-5 max-w-4xl text-balance font-display text-[clamp(2.4rem,6vw,4.4rem)] font-bold leading-[1.03] tracking-[-0.045em] text-foreground">
            Built by engineering students tired of{' '}
            <span className="font-editorial text-[1.12em] font-normal italic tracking-normal text-primary">
              200-page PDF hunts.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            LastOption turns scattered RGPV papers into one repeat-ranked desk:
            the questions that actually show up, in the order worth studying. No
            account, no paywall, no noise.
          </p>

          <dl className="mt-10 grid max-w-2xl grid-cols-3 divide-x divide-border/70 border-y border-border/70">
            {PROOF.map((item) => (
              <div
                key={item.label}
                className="flex flex-col px-4 py-5 first:pl-0 sm:px-6"
              >
                <dt className="order-2 mt-1 text-xs font-medium text-muted-foreground">
                  {item.label}
                </dt>
                <dd className="num-tabular order-1 font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
                  {item.value}
                </dd>
                <span className="order-3 mt-1 hidden font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-muted-foreground/70 sm:block">
                  {item.note}
                </span>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── Origin & philosophy split ──────────────────────────────────── */}
      <Section className="border-b border-border/60">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow>01 / Why we built it</Eyebrow>
              <h2 className="mt-4 text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
                The night before isn&apos;t a knowledge problem.
              </h2>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                It is a sorting problem. Every page you open at 2 AM should earn
                its place. We built the sorter.
              </p>
            </div>

            <div className="max-w-[65ch] space-y-6 font-reading text-[1.12rem] leading-[1.75] text-foreground/85">
              <p>
                <span className="float-left mr-2 mt-1.5 font-display text-[3.4rem] font-bold leading-[0.78] text-primary">
                  I
                </span>
                t usually starts at 11:48 PM. A WhatsApp group forwards three
                blurry PDFs, a senior sends a drive folder from 2022, and the
                syllabus tab has been open since last week. Nobody lacks effort
                at that hour. What&apos;s missing is a straight answer to a
                simple question: of these 200 pages, which should I read first?
              </p>
              <p>
                LastOption exists to answer that in one screen. We collect RGPV
                end-semester papers, break them into individual questions, and
                rank each one by how often it has appeared. A question that shows
                up in six of eight papers rises to the top; a one-off stays
                quietly at the bottom.
              </p>

              <h3 className="pt-2 font-display text-lg font-semibold tracking-[-0.015em] text-foreground">
                Repeat frequency is a signal, not a guess
              </h3>
              <p>
                A repeat count is not a promise that the exact same question will
                appear again. It is a way to choose what to revise first when
                time is short. Every appearance is tagged with its session and
                year, so you can see the pattern for yourself — and when a count
                looks off, a student report reaches a real person who fixes it.
              </p>

              <blockquote className="my-2 rounded-2xl border border-primary/20 bg-primary/[0.05] px-5 py-5 font-editorial text-[1.65rem] leading-[1.25] tracking-normal text-foreground">
                &ldquo;Read the top repeats first. Walk in knowing you covered
                what matters most.&rdquo;
              </blockquote>

              <h3 className="pt-2 font-display text-lg font-semibold tracking-[-0.015em] text-foreground">
                The anti-clutter promise
              </h3>
              <p>
                No login walls. No pop-ups. No autoplay videos or dashboards that
                ask for a phone number before you can open a paper. Study Mode is
                designed for the 2 AM version of you: quiet typography, clear
                rankings, answers you can scan. Panic Mode strips things down even
                further — a timer, a ranked queue, and nothing else until the exam
                starts.
              </p>
              <p>
                If something is wrong or missing, feedback goes straight to the
                feedback desk and fixes ship in the next data pass. That is the
                whole product.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* ── Sources & changelog (footer link targets) ──────────────────── */}
      <section className="border-b border-border/60 py-12 sm:py-16">
        <Container>
          <div className="grid gap-4 md:grid-cols-2">
            <div id="sources" className="lo-panel scroll-mt-24 rounded-2xl p-5 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
                Sources
              </p>
              <h2 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                Where the papers come from
              </h2>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted-foreground">
                <li className="flex gap-2">
                  <span aria-hidden="true" className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-primary" />
                  RGPV end-semester question papers shared by students, seniors,
                  and public archives.
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-primary" />
                  Syllabi mapped unit-by-unit against the official RGPV scheme
                  for each branch and semester.
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-primary" />
                  Repeat counts checked by hand whenever a new session is added.
                </li>
              </ul>
              <Link
                href="/rgpv"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
              >
                Browse the catalogue
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div id="changelog" className="lo-panel scroll-mt-24 rounded-2xl p-5 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
                Changelog
              </p>
              <h2 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                What shipped recently
              </h2>
              <ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-muted-foreground">
                <li className="flex gap-3">
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground/70">
                    Dec 2026
                  </span>
                  <span>Study Mode, Panic Mode, and repeat-ranked tables go live.</span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground/70">
                    Dec 2026
                  </span>
                  <span>In-app report popover, feedback page, and contact channels.</span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground/70">
                    Dec 2026
                  </span>
                  <span>About, team, terms, and privacy pages published.</span>
                </li>
              </ul>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
              >
                Follow commits on GitHub
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* ── The builders (#team) ───────────────────────────────────────── */}
      <section
        id="team"
        className="relative scroll-mt-24 border-b border-border/60"
      >
        <TeamRoster members={liveTeam} />
      </section>

      {/* ── Quiet closing strip ────────────────────────────────────────── */}
      <section className="bg-background py-16 sm:py-20">
        <Container>
          <div className="lo-lamp flex flex-col gap-6 rounded-3xl p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-kicker text-muted-foreground">Quiet ask</p>
              <h2 className="mt-2 text-balance font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
                Spot a wrong answer or missing paper?
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                Tell us in about 15 seconds — no account needed. Every report is
                read by a person, and fixes ship in the next data pass.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/feedback"
                className="group inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Send feedback
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-background/40 px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/45 hover:text-primary"
              >
                Talk to the team
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  )
}
