'use client'

import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, BadgeCheck } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { HeroBackdrop } from '@/components/ui/hero-backdrop'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { HeroLaunchDock } from '@/components/hero/hero-launch-dock'

const trustPoints = [
  'From official RGPV papers',
  'Free · no login',
]

export function Hero() {
  const reducedMotion = useReducedMotion()

  return (
    <section className="relative isolate overflow-x-clip">
      <HeroBackdrop />

      {/* Subtle ambient ember glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-14rem] h-[38rem] w-[70rem] max-w-[140vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,122,69,0.14),rgba(255,122,69,0.04)_48%,transparent_72%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-background" />
        <div className="absolute inset-0 bg-grain opacity-[0.3] mix-blend-soft-light" />
      </div>

      <Container className="relative z-10 flex min-h-[100svh] flex-col justify-center pb-14 pt-24 lg:pb-12">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-16 xl:gap-20">
          {/* Right on desktop: Card-free hairline resource index */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="order-2 w-full lg:order-2"
          >
            <HeroLaunchDock />
          </motion.div>

          {/* Left on desktop: Refined headline & subcopy */}
          <div className="order-1 text-left lg:order-1">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-kicker mb-4 text-muted-foreground"
            >
              <span className="text-primary">RGPV B.Tech</span>
              <span className="mx-2 opacity-40">·</span>
              10 Branches · 2022–2024 Papers
            </motion.p>

            <h1 className="font-display text-[clamp(2.1rem,4.2vw,3.6rem)] font-bold leading-[1.06] tracking-[-0.035em] text-foreground">
              <span className="block">
                <RevealHeadline>Exams aren&apos;t random.</RevealHeadline>
              </span>
              <span className="block">
                <RevealHeadline delay={0.08}>
                  They{' '}
                  <span className="font-editorial text-[1.1em] font-normal italic tracking-normal text-primary">
                    repeat.
                  </span>
                </RevealHeadline>
              </span>
            </h1>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-4 max-w-md text-pretty font-sans text-[15px] leading-[1.6] text-muted-foreground sm:text-base"
            >
              Previous-year questions ranked by repeat count, marks, and study
              time — so you know what to study first.
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground"
            >
              {trustPoints.map((point) => (
                <span key={point} className="inline-flex items-center gap-1.5">
                  <BadgeCheck aria-hidden className="h-3.5 w-3.5 text-primary" />
                  {point}
                </span>
              ))}
            </motion.div>
          </div>
        </div>

        <motion.div
          aria-hidden
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mt-12 hidden flex-col items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/60 sm:flex"
        >
          <span>Scroll</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce stroke-[1.5]" />
        </motion.div>
      </Container>
    </section>
  )
}
