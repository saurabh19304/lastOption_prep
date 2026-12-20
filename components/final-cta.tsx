'use client'

import Link from 'next/link'
import { ArrowRight, Timer } from 'lucide-react'
import { Container, Eyebrow } from '@/components/ui/section'
import { Logo } from '@/components/ui/logo'

const footerColumns = [
  {
    title: 'Product',
    links: [
      { label: 'Search subjects', href: '/search' },
      { label: 'Panic Mode', href: '/panic' },
      { label: 'CSE 7th semester', href: '/rgpv/cse/7' },
      { label: 'CS-701 Compiler Design', href: '/rgpv/cse/7/cs-701' },
    ],
  },
  {
    title: 'Trust',
    links: [
      { label: 'Methodology', href: '/about' },
      { label: 'Report a mistake', href: '/report' },
      { label: 'Data sources', href: '/about#sources' },
      { label: 'Changelog', href: '/about#changelog' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Disclaimer', href: '/legal/disclaimer' },
      { label: 'Privacy', href: '/legal/privacy' },
      { label: 'Terms', href: '/legal/terms' },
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
          <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Ready to stop panicking?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Search your subject, see what repeats, and start with the questions
            that actually matter. No login, no ads, no clutter.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/search"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
            >
              Start searching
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

      <footer className="border-t border-border/60">
        <Container className="py-12">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
            <div>
              <Link href="/" className="inline-flex items-center gap-2">
                <Logo variant="tile" width={28} height={28} />
                <span className="text-lg font-semibold tracking-tight text-foreground">
                  lastoption
                </span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                The repeat questions, ranked for the time you have left. Built
                for RGPV students who start at 11 PM.
              </p>
              <p className="mt-4 text-xs text-muted-foreground/80">
                Not affiliated with RGPV. Independent student project.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              {footerColumns.map((column) => (
                <div key={column.title}>
                  <h3 className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                    {column.title}
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              © 2026 lastoption · Bhopal, MP
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <a
                href="mailto:hello@lastoption.in"
                className="transition-colors hover:text-foreground"
              >
                hello@lastoption.in
              </a>
              <span aria-hidden className="text-border">·</span>
              <Link href="/about" className="transition-colors hover:text-foreground">
                Methodology
              </Link>
              <span aria-hidden className="text-border">·</span>
              <Link href="/report" className="transition-colors hover:text-foreground">
                Report
              </Link>
            </div>
          </div>
        </Container>
      </footer>
    </section>
  )
}
