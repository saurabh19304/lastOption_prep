'use client'

import { motion } from 'motion/react'
import { ArrowRight, FileStack, Repeat2, Tags } from 'lucide-react'
import { Container, Section, SectionHeading } from '@/components/ui/section'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { ObsidianCard, ObsidianCardGroup } from '@/components/ui/obsidian-surface'

const steps = [
  {
    icon: FileStack,
    title: 'Collect the papers',
    body: 'Official RGPV papers, session by session, from 2019 onwards.',
  },
  {
    icon: Tags,
    title: 'Tag every question',
    body: 'Each question is tagged to a syllabus topic. Wording changes; topics do not.',
  },
  {
    icon: Repeat2,
    title: 'Count the repeats',
    body: 'Topic appearances divided by papers checked, split by 7 and 14 marks.',
  },
]

const stats = [
  { label: 'Papers tagged', value: '96', sub: '2019 – 2025' },
  { label: 'Topics tracked', value: '340+', sub: 'across 45 subjects' },
  { label: 'Average repeat', value: '6.2 / 8', sub: 'top topic per subject' },
  { label: 'Sessions covered', value: '12', sub: 'RGPV exam sessions' },
]

export function RepeatCounts() {
  return (
    <Section id="method">
      <Container>
        <SectionHeading
          eyebrow="Methodology"
          title={
            <RevealHeadline trigger="view" duration={0.38}>
              How repeat counts work
            </RevealHeadline>
          }
          description="Every number on this site comes from a paper that exists. Here is the whole process — no black box."
        />

        <ObsidianCardGroup className="mt-12 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="relative"
            >
              <ObsidianCard
                tone="neutral"
                showGridTexture={false}
                className="h-full"
                innerClassName="p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-primary">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground/60">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </ObsidianCard>

              {index < steps.length - 1 ? (
                <ArrowRight
                  aria-hidden
                  className="pointer-events-none absolute -right-4 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 text-border md:block"
                />
              ) : null}
            </motion.div>
          ))}
        </ObsidianCardGroup>

        <div className="mt-4 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-background p-5">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-foreground">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{stat.sub}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Counts on this preview are illustrative demo data. The full paper set
          is loaded before launch, and every count links back to its source.
        </p>
      </Container>
    </Section>
  )
}
