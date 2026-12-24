'use client'

import Link from 'next/link'
import { ArrowRight, Timer } from 'lucide-react'
import { Container, Eyebrow } from '@/components/ui/section'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import HalftoneWordmarkFooter from '@/components/ui/halftone-wordmark-footer'

const footerColumns = [
  {
    title: 'Product',
    links: [
      { label: 'Search subjects', href: '/search' },
      { label: 'Browse subjects', href: '/rgpv' },
      { label: 'Panic Mode', href: '/panic' },
      { label: 'CSE 7th semester', href: '/study/rgpv/cse/sem-7' },
      {
        label: 'CS-701 Compiler Design',
        href: '/study/rgpv/cse/sem-7/cs-701/important-questions',
      },
    ],
  },
  {
    title: 'Trust',
    links: [
      { label: 'About & team', href: '/about' },
      { label: 'Team', href: '/about#team' },
      { label: 'Report a mistake', href: '/feedback' },
      { label: 'Data sources', href: '/about#sources' },
      { label: 'Changelog', href: '/about#changelog' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Contact', href: '/contact' },
    ],
  },
]

export function FinalCTA() {
  return (
    <section className="relative w-full overflow-x-clip bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,122,69,0.12),transparent_55%)]"
      />

      <Container className="relative py-20 sm:py-24 lg:py-28">
        <div className="overflow-hidden rounded-3xl border border-border bg-surface/70 px-6 py-12 text-center sm:px-10 sm:py-16">
          <Eyebrow className="mb-4">Ready when you are</Eyebrow>
          <h2 className="mx-auto max-w-2xl text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl lg:text-5xl">
            <RevealHeadline trigger="view" duration={0.4}>
              Ready to stop panicking?
            </RevealHeadline>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Search your subject, see what repeats, and start with the questions
            that actually matter. No login, no ads, no clutter.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/rgpv"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
            >
              Open Study Mode
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/panic"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary sm:w-auto"
            >
              <Timer className="h-4 w-4" />
              Try Panic Mode
            </Link>
          </div>

          <p className="mt-5 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
            Free · No login · Works on a 390px phone
          </p>
        </div>
      </Container>

      <HalftoneWordmarkFooter
        wordmark="lastoption"
        label="lastoption"
        meta="©2026 · Bhopal, MP · Not affiliated with RGPV"
        columns={footerColumns}
        palette={{
          background: '#0E0C0B',
          ink: '#F3EDE7',
          warm: '#FF5A36',
        }}
        crop={0}
        monoFamily="var(--font-geist-mono), ui-monospace, monospace"
        height="480px"
        className="border-t border-border/60"
      />
    </section>
  )
}
