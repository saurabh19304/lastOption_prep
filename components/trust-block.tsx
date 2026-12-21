'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowRight, Flag, ScanSearch, ShieldCheck } from 'lucide-react'
import { Container, Eyebrow, Section } from '@/components/ui/section'

const promises = [
  {
    icon: ShieldCheck,
    title: 'Not affiliated with RGPV',
    body: 'An independent study tool built by a student. We link to official papers instead of pretending to be official.',
  },
  {
    icon: ScanSearch,
    title: 'Repeat counts, not guesses',
    body: 'Every count comes from a tagged past paper. The method is published so you can check it yourself.',
  },
  {
    icon: Flag,
    title: 'Wrong question? Tell us',
    body: 'One tap reports a bad tag, a missing paper or a count that looks off. Fixes ship with the next update.',
  },
]

export function TrustBlock() {
  return (
    <Section tone="surface" id="trust">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
          <div>
            <Eyebrow className="mb-3">Trust</Eyebrow>
            <h2 className="text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
              Built honestly, for real students.
            </h2>
            <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              No fake testimonials. No invented statistics. If a feature is not
              ready, it says so.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-repeat-400" />
              Demo build · December 2026
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                Read the methodology
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/report"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Report a wrong question
              </Link>
            </div>
          </div>

          <div className="divide-y divide-border/70 rounded-2xl border border-border bg-background">
            {promises.map((promise, index) => (
              <motion.div
                key={promise.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="flex gap-4 p-5 sm:p-6"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-primary">
                  <promise.icon className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{promise.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {promise.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  )
}
