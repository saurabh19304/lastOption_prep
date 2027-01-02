'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowRight, BadgeCheck } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { HeroBackdrop } from '@/components/ui/hero-backdrop'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { HeroLaunchDock } from '@/components/hero/hero-launch-dock'

const proofMetrics = [
  '10 Branches',
  '2022–2024 Papers',
  '5 Units Mapped',
  'Free · No Login',
]

export function Hero() {
  const reducedMotion = useReducedMotion()

  return (
    <section className="relative isolate overflow-x-clip">
      <HeroBackdrop />

      {/* Subtle ambient ember glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-14rem] h-[40rem] w-[76rem] max-w-[140vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,122,69,0.14),rgba(255,122,69,0.04)_48%,transparent_72%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />
        <div className="absolute inset-0 bg-grain opacity-[0.3] mix-blend-soft-light" />
      </div>

      <Container className="relative z-10 flex min-h-[min(90svh,720px)] max-w-7xl flex-col justify-between pb-6 pt-20 sm:pt-28 lg:pb-8">
        {/* Main 2-column split anchored cleanly inside the fold */}
        <div className="my-auto grid w-full grid-cols-1 items-center gap-8 py-4 sm:gap-12 sm:py-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:gap-16 xl:gap-20">
          {/* Left on desktop: Refined 2-line headline, subcopy & primary actions */}
          <div className="order-1 text-left">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-kicker mb-5 text-muted-foreground"
            >
              <span className="text-primary">RGPV B.Tech</span>
              <span className="mx-2 opacity-40">·</span>
              10 Branches · 2022–2024 Papers
            </motion.p>

            <h1 className="font-display text-[clamp(2.1rem,5vw,4.45rem)] font-bold leading-[1.03] tracking-[-0.038em] text-foreground">
              <span className="block lg:whitespace-nowrap">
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
              className="mt-5 max-w-lg text-pretty font-sans text-[15px] leading-[1.6] text-muted-foreground sm:text-base"
            >
              Previous-year questions ranked by repeat count, marks, and study
              time — so you know what to study first.
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16 }}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <Link
                href="/rgpv"
                className="group inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Open Study Mode
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/panic"
                className="inline-flex h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Try Panic Mode →
              </Link>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground"
            >
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck aria-hidden className="h-3.5 w-3.5 text-primary" />
                From official RGPV papers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck aria-hidden className="h-3.5 w-3.5 text-primary" />
                Free · no login
              </span>
            </motion.div>
          </div>

          {/* Right on desktop: Card-free hairline resource index */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="order-2 w-full"
          >
            <HeroLaunchDock />
          </motion.div>
        </div>

        {/* Anchored bottom hairline proof bar */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {proofMetrics.map((metric, idx) => (
              <span key={metric} className="inline-flex items-center gap-4">
                {idx > 0 ? <span aria-hidden className="opacity-35">·</span> : null}
                <span>{metric}</span>
              </span>
            ))}
          </div>

          <span
            aria-hidden
            className="hidden items-center gap-1.5 text-muted-foreground/70 sm:inline-flex"
          >
            Scroll
            <ArrowDown className="h-3 w-3 animate-bounce stroke-[1.5]" />
          </span>
        </motion.div>
      </Container>
    </section>
  )
}
