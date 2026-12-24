'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Timer } from 'lucide-react'
import { Container, Eyebrow } from '@/components/ui/section'
import HalftoneWordmarkFooter from '@/components/ui/halftone-wordmark-footer'
import { buildStudyUrl, getSavedStudyPref } from '@/lib/study-navigation'

const FINAL_CTA_CSS = `
.fcta-surface {
  background: linear-gradient(180deg, rgba(42, 35, 30, 0.88) 0%, rgba(26, 22, 19, 0.94) 100%);
  border-color: rgba(245, 242, 235, 0.12);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 24px 56px -18px rgba(0, 0, 0, 0.85);
}
.fcta-surface:hover {
  border-color: rgba(245, 242, 235, 0.20);
}
.fcta-accent {
  color: #FF5A36;
}
.fcta-secondary-btn {
  background-color: #120F0D;
  border-color: rgba(245, 242, 235, 0.14);
}
.fcta-secondary-btn:hover {
  border-color: rgba(255, 90, 54, 0.40);
}
html.light .fcta-surface {
  background: #FFFFFF;
  border-color: rgba(28, 25, 23, 0.12);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 20px 44px -20px rgba(28, 25, 23, 0.14);
}
html.light .fcta-surface:hover {
  border-color: rgba(28, 25, 23, 0.20);
}
html.light .fcta-accent {
  color: #D13D1C;
}
html.light .fcta-secondary-btn {
  background-color: #FAF8F5;
  border-color: rgba(28, 25, 23, 0.14);
}
html.light .fcta-secondary-btn:hover {
  border-color: rgba(232, 74, 39, 0.42);
}
`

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
  const [studyHref, setStudyHref] = useState('/rgpv')

  useEffect(() => {
    const pref = getSavedStudyPref()
    if (pref) {
      setStudyHref(
        buildStudyUrl({
          branch: pref.branch,
          sem: pref.sem,
          tab: 'questions',
        }),
      )
    }
  }, [])

  return (
    <section className="relative w-full overflow-x-clip bg-background">
      <style>{FINAL_CTA_CSS}</style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,122,69,0.12),transparent_55%)]"
      />

      <Container className="relative py-20 sm:py-24 lg:py-28">
        <div className="fcta-surface mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border px-6 py-12 text-center backdrop-blur-md transition-colors duration-200 sm:px-12 sm:py-16">
          <Eyebrow className="mb-4">Start in one click</Eyebrow>
          <h2 className="mx-auto max-w-2xl text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl lg:text-5xl">
            Ready to stop{' '}
            <span className="fcta-accent font-editorial font-normal italic">
              panicking?
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Search your subject, see what repeats, and start with the questions
            that actually matter. No login, no ads, no clutter.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={studyHref}
              className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
            >
              Open Study Mode
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/panic"
              className="fcta-secondary-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border px-6 text-sm font-semibold text-foreground transition-colors hover:text-primary sm:w-auto"
            >
              <Timer className="h-4 w-4" />
              Try Panic Mode
            </Link>
          </div>

          <p className="mt-5 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
            Free · No login · Official RGPV papers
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
