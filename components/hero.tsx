'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, BadgeCheck, Sparkles } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { popularSubjects, subjectHref } from '@/lib/subjects'
import { SpotlightPill } from '@/components/ui/spotlight-pill'
import { HeroBackdrop } from '@/components/ui/hero-backdrop'
import { RevealHeadline, RollingNumber } from '@/components/ui/kinetic-text'
import { HeroLaunchDock } from '@/components/hero/hero-launch-dock'
import { RevealGroup, RevealItem } from '@/components/ui/reveal'

const trustPoints = [
  'From official RGPV papers',
  'Free · no login',
  'No ads, ever',
]

export function Hero() {
  const reducedMotion = useReducedMotion()

  return (
    <section className="relative isolate overflow-x-clip">
      {/* Subtle Hero Backdrop */}
      <HeroBackdrop />

      {/* Ambient ember glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-18rem] h-[38rem] w-[70rem] max-w-[140vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,122,69,0.18),rgba(255,122,69,0.05)_45%,transparent_70%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-background" />
        <div className="absolute inset-0 bg-grain opacity-[0.35] mix-blend-soft-light" />
      </div>

      <Container className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center pb-16 pt-20 text-center sm:pt-24 lg:pb-10">
        <h1 className="max-w-5xl font-display text-[clamp(2rem,5.8vw,4.8rem)] font-bold leading-[1.04] tracking-[-0.04em] text-foreground">
          <span className="block">
            <RevealHeadline>Exams aren&apos;t random.</RevealHeadline>
          </span>
          <span className="block">
            <RevealHeadline delay={0.08}>
              They{' '}
              <span className="font-editorial text-[1.12em] font-normal italic tracking-normal text-primary">
                repeat.
              </span>
            </RevealHeadline>
          </span>
        </h1>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mt-4 max-w-xl text-pretty font-sans text-base leading-[1.55] text-muted-foreground sm:text-[17px]"
        >
          Previous year exam questions ranked by repeat count, marks, and study
          time — so you know what to study first.
        </motion.p>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14 }}
          className="relative z-20 mt-7 w-full"
        >
          <HeroLaunchDock />
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="relative z-10 mt-7 w-full"
        >
          <p className="text-kicker mb-3 text-muted-foreground">
            Popular right now
          </p>
          <RevealGroup
            trigger="mount"
            stagger={0.055}
            delay={0.22}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {popularSubjects.map((subject) => (
              <RevealItem key={subject.code} y={10} duration={0.38}>
                <Link
                  href={subjectHref(subject.code)}
                  className="group"
                >
                  <SpotlightPill className="px-3.5 py-2 text-sm text-muted-foreground group-hover:text-foreground">
                    <span className="font-mono num-tabular text-xs font-semibold text-primary">
                      {subject.code}
                    </span>
                    <span className="mx-2">{subject.name}</span>
                    {subject.papers > 0 ? (
                      <span className="font-mono num-tabular text-[0.65rem] text-repeat-400">
                        <RollingNumber value={subject.topRepeat} />/<RollingNumber value={subject.papers} />
                      </span>
                    ) : (
                      <span className="font-mono num-tabular text-[0.65rem] text-muted-foreground">
                        Analysis in progress
                      </span>
                    )}
                  </SpotlightPill>
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground"
        >
          {trustPoints.map((point) => (
            <span key={point} className="inline-flex items-center gap-1.5">
              <BadgeCheck aria-hidden className="h-3.5 w-3.5 text-primary" />
              {point}
            </span>
          ))}
        </motion.div>

        <motion.div
          aria-hidden
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-8 hidden flex-col items-center gap-1.5 text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground/70 sm:flex"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Scroll
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
        </motion.div>
      </Container>
    </section>
  )
}
