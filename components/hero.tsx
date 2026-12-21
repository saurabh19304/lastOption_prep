'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, BadgeCheck, Sparkles } from 'lucide-react'
import { Search } from '@/components/search'
import { Container } from '@/components/ui/section'
import { popularSubjects, subjectHref } from '@/lib/subjects'
import { BorderBeam } from '@/components/ui/border-beam'
import { SpotlightPill } from '@/components/ui/spotlight-pill'
import { HeroBackdrop } from '@/components/ui/hero-backdrop'
import { RevealHeadline, RollingNumber } from '@/components/ui/kinetic-text'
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

      <Container className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center pb-28 pt-24 text-center sm:pt-32 lg:pb-16">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-kicker inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface/70 px-3 py-1.5 text-muted-foreground backdrop-blur"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-repeat-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-repeat-400" />
          </span>
          RGPV B.Tech · built by an RGPV student
        </motion.div>

        <h1 className="mt-7 max-w-4xl text-balance font-display text-[clamp(2.6rem,7.5vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-foreground">
          <RevealHeadline>Find the</RevealHeadline>{' '}
          <RevealHeadline delay={0.08}>
            <span className="font-editorial italic font-normal text-primary text-[1.12em] tracking-normal">repeat</span> questions.
          </RevealHeadline>
        </h1>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mt-6 max-w-xl text-pretty font-sans text-base leading-[1.6] text-muted-foreground sm:text-lg"
        >
          Subject chuno. Sabse zyada repeat hone wale questions, unit ke hisaab
          se — ranked for the time you actually have left.
        </motion.p>

        {/* Search bar with Border Beam effect */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mt-9 w-full max-w-xl"
        >
          <BorderBeam>
            <Search className="rounded-xl" />
          </BorderBeam>
          <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span>Press</span>
            <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[0.7rem] text-foreground">
              /
            </kbd>
            <span>to search from anywhere</span>
            <span className="text-border">·</span>
            <span>subject code or name</span>
          </p>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="mt-9 w-full"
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
                    <span className="font-mono num-tabular text-[0.65rem] text-repeat-400">
                      <RollingNumber value={subject.topRepeat} />/<RollingNumber value={subject.papers} />
                    </span>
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
          className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground"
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
          className="mt-14 hidden flex-col items-center gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground/70 sm:flex"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Scroll
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
        </motion.div>
      </Container>
    </section>
  )
}
