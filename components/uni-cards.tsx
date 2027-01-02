'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Container, Section, SectionHeading } from '@/components/ui/section'
import { RevealGroup, RevealItem } from '@/components/ui/reveal'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { ObsidianCard, ObsidianCardGroup } from '@/components/ui/obsidian-surface'
import { cn } from '@/lib/utils'

export interface UniCardItem {
  key: string
  name: string
  branch: string
  status: 'active' | 'soon'
  subjects: string
  desc: string
  href?: string
  ctaLabel?: string
}

const DEFAULT_CARDS: UniCardItem[] = [
  {
    key: 'rgpv-btech-cse',
    name: 'RGPV, Bhopal',
    branch: 'B.Tech CSE',
    status: 'active',
    subjects: '45',
    desc: 'Full coverage — CSE 3rd to 8th semester PYQs, repeat counts and Panic Mode.',
    href: '/rgpv/cse',
    ctaLabel: 'Open CSE',
  },
  {
    key: 'rgpv-btech-it',
    name: 'RGPV, Bhopal',
    branch: 'B.Tech IT',
    status: 'soon',
    subjects: '—',
    desc: 'Notify me when IT branch questions go live.',
  },
  {
    key: 'rgpv-btech-ec',
    name: 'RGPV, Bhopal',
    branch: 'B.Tech EC',
    status: 'soon',
    subjects: '—',
    desc: 'Notify me when EC branch questions go live.',
  },
  {
    key: 'rgpv-btech-me',
    name: 'RGPV, Bhopal',
    branch: 'B.Tech ME',
    status: 'soon',
    subjects: '—',
    desc: 'Notify me when ME branch questions go live.',
  },
]

export function UniCards({ items }: { items?: UniCardItem[] }) {
  const cards = items && items.length > 0 ? items : DEFAULT_CARDS
  const liveCount = cards.filter((c) => c.status === 'active').length

  return (
    <Section id="branches">
      <Container>
        <SectionHeading
          eyebrow="Coverage"
          title={
            <RevealHeadline trigger="view" duration={0.38}>
              Universities and branches
            </RevealHeadline>
          }
          description="Live universities, degrees, and branches managed directly from our catalog."
        />

        <div className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground sm:mt-6">
          {liveCount} of {cards.length} {cards.length === 1 ? 'program' : 'programs'} live
        </div>

        <ObsidianCardGroup className="mt-6">
          <RevealGroup
            stagger={0.065}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {cards.map((item) => {
              const isActive = item.status === 'active'
              return (
                <RevealItem key={item.key} blur y={16} className="h-full">
                  <ObsidianCard
                    tone="coral"
                    interactive
                    className="h-full"
                    innerClassName="flex h-full flex-col p-5"
                  >
                    <div className="relative flex h-full flex-col">
                      {isActive ? (
                        <div
                          aria-hidden
                          className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/10 blur-2xl"
                        />
                      ) : null}

                      <div className="relative flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden
                            className={cn(
                              'h-2 w-2 rounded-full',
                              isActive ? 'bg-repeat-400' : 'bg-border',
                            )}
                          />
                          <span
                            className={cn(
                              'font-mono text-[0.65rem] uppercase tracking-[0.14em]',
                              isActive ? 'text-repeat-400' : 'text-muted-foreground',
                            )}
                          >
                            {isActive ? 'Live' : 'Coming soon'}
                          </span>
                        </span>
                        <span className="font-mono text-[0.65rem] text-muted-foreground">
                          {item.subjects} subjects
                        </span>
                      </div>

                      <h3 className="relative mt-4 text-lg font-semibold text-foreground">
                        {item.name}
                      </h3>
                      <p className="relative mt-0.5 text-sm font-medium text-primary">
                        {item.branch}
                      </p>
                      <p className="relative mt-3 flex-1 text-xs leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>

                      <div className="relative mt-5">
                        {isActive && item.href ? (
                          <Link
                            href={item.href}
                            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                          >
                            {item.ctaLabel ?? 'Explore'}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled
                            title="Notifications open when this branch launches"
                            className="inline-flex h-9 w-full cursor-not-allowed items-center justify-center rounded-lg border border-border/60 bg-transparent px-3 text-sm text-muted-foreground/70"
                          >
                            Notify me
                          </button>
                        )}
                      </div>
                    </div>
                  </ObsidianCard>
                </RevealItem>
              )
            })}
          </RevealGroup>
        </ObsidianCardGroup>
      </Container>
    </Section>
  )
}
