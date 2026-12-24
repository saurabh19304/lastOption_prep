'use client'

import Link from 'next/link'
import {
  ArrowUpRight,
  BarChart3,
  FileText,
  ListTree,
  Search,
  Timer,
  Zap,
} from 'lucide-react'
import { Container, Section, SectionHeading } from '@/components/ui/section'
import { RevealGroup, RevealItem } from '@/components/ui/reveal'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { ObsidianCard, ObsidianCardGroup } from '@/components/ui/obsidian-surface'
import { cn } from '@/lib/utils'

const features = [
  {
    title: 'Subject-code search',
    desc: 'Type CS-701 or Compiler Design and jump straight to the subject. No browsing through menus.',
    icon: Search,
    href: '/rgpv',
    span: 'lg:col-span-3',
  },
  {
    title: 'Repeat counts by topic',
    desc: 'See which topics repeat most, split by 7-mark and 14-mark questions.',
    icon: BarChart3,
    href: '/study/rgpv/cse/sem-7/cs-701/important-questions',
    span: 'lg:col-span-3',
  },
  {
    title: 'Panic Mode',
    desc: 'Enter the time you have left. Get a ranked, unit-wise plan you can finish.',
    icon: Timer,
    href: '/panic',
    span: 'lg:col-span-2',
  },
  {
    title: 'Unit-wise view',
    desc: 'Browse questions exactly as they appear on the RGPV syllabus.',
    icon: ListTree,
    href: '/study/rgpv/cse/sem-7/cs-701/important-questions',
    span: 'lg:col-span-2',
  },
  {
    title: 'Official PDF links',
    desc: 'Direct links to the original RGPV question papers. No ad walls.',
    icon: FileText,
    href: '/feedback?category=missing-pyq',
    span: 'lg:col-span-2',
    comingSoon: true,
  },
  {
    title: 'Light and fast',
    desc: 'Built for a 390px phone on a slow 4G connection, not a MacBook on fibre.',
    icon: Zap,
    href: '/',
    span: 'lg:col-span-6',
    wide: true,
  },
]

export function BentoGrid() {
  return (
    <Section tone="surface" id="features">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Features"
            title={
              <RevealHeadline
                trigger="view"
                lines={['Everything you need.', "Nothing you don't."]}
                stagger={0.07}
                duration={0.42}
              />
            }
            description="Only real features are listed. Anything unbuilt is clearly marked."
          />
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
            6 features · 1 coming soon
          </p>
        </div>

        <ObsidianCardGroup className="mt-10">
          <RevealGroup
            stagger={0.065}
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6"
          >
            {features.map((feature) => {
              const Icon = feature.icon
              const isWide = Boolean(feature.wide)
              return (
                <RevealItem
                  key={feature.title}
                  blur
                  y={16}
                  className={cn(feature.span, isWide && 'md:col-span-2')}
                >
                  <ObsidianCard
                    tone="coral"
                    showGridTexture
                    className="h-full"
                    innerClassName="p-5 sm:p-6"
                  >
                    <div
                      className={cn(
                        'group relative flex h-full flex-col',
                        isWide && 'gap-4 sm:flex-row sm:items-center sm:justify-between',
                      )}
                    >
                      <div className={cn(isWide && 'max-w-xl')}>
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-primary transition-colors group-hover:border-primary/40">
                            <Icon className="h-4 w-4" />
                          </span>
                          <h3 className="text-base font-semibold text-foreground">
                            {feature.title}
                          </h3>
                          {feature.comingSoon ? (
                            <span className="ml-auto rounded-full border border-repeat-500/30 bg-repeat-500/10 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider text-repeat-400 sm:ml-0">
                              Soon
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                          {feature.desc}
                        </p>
                      </div>

                      {isWide ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {['390px first', 'Slow 4G tested', 'No login', 'No ads'].map((chip) => (
                            <span
                              key={chip}
                              className="rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[0.65rem] text-muted-foreground"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <Link
                          href={feature.href}
                          className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-primary"
                        >
                          {feature.comingSoon ? 'Notify me' : 'Explore'}
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </Link>
                      )}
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
