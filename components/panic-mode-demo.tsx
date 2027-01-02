'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Flame, Minus, Timer } from 'lucide-react'
import { Container, Eyebrow } from '@/components/ui/section'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { ObsidianShowcaseFrame } from '@/components/ui/obsidian-surface'
import { useAmbientScan } from '@/hooks/use-ambient-scan'
import { cn } from '@/lib/utils'

const units = [
  { id: '1', name: 'Unit 1 · Introduction', topic: 'Compiler phases', priority: 'high', weight: 1.2, repeat: 92 },
  { id: '2', name: 'Unit 2 · Lexical Analysis', topic: 'Tokens, regex, DFA', priority: 'high', weight: 1.0, repeat: 84 },
  { id: '3', name: 'Unit 3 · Parsing', topic: 'LL and LR parsing', priority: 'medium', weight: 1.1, repeat: 78 },
  { id: '4', name: 'Unit 4 · SDT', topic: 'Syntax-directed translation', priority: 'medium', weight: 0.9, repeat: 66 },
  { id: '5', name: 'Unit 5 · Optimisation', topic: 'Peephole and loop opts', priority: 'low', weight: 0.7, repeat: 58 },
] as const

const budgets = [
  { label: '3 hours', hours: 3 },
  { label: '8 hours', hours: 8 },
  { label: '12 hours', hours: 12 },
]

const priorityStyles = {
  high: {
    chip: 'border-destructive/30 bg-destructive/10 text-destructive',
    label: 'Must do',
  },
  medium: {
    chip: 'border-repeat-500/30 bg-repeat-500/10 text-repeat-400',
    label: 'If time',
  },
  low: {
    chip: 'border-border bg-surface text-muted-foreground',
    label: 'Skip first',
  },
} as const

function formatMinutes(total: number) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (!hours) return `${minutes}m`
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`
}

export function PanicModeDemo() {
  const [hours, setHours] = useState(8)
  const [panicPaused, setPanicPaused] = useState(false)
  const panicCardRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  const plan = useMemo(() => {
    const budget = hours * 60
    const selected = hours <= 3 ? units.filter((unit) => unit.priority === 'high') : [...units]
    const totalWeight = selected.reduce((sum, unit) => sum + unit.weight, 0)

    const allocated = selected.map((unit) => ({
      ...unit,
      minutes: Math.max(20, Math.floor((budget * unit.weight) / totalWeight / 5) * 5),
    }))

    // Hand any rounding remainder to the highest-priority unit so the plan
    // never exceeds the time the student actually has.
    const used = allocated.reduce((sum, unit) => sum + unit.minutes, 0)
    const leftover = Math.floor((budget - used) / 5) * 5
    if (leftover > 0 && allocated.length) allocated[0].minutes += leftover

    return allocated
  }, [hours])

  const scannedIndex = useAmbientScan({
    count: plan.length,
    intervalMs: 3400,
    paused: panicPaused,
    containerRef: panicCardRef,
  })

  const totalPlanned = plan.reduce((sum, unit) => sum + unit.minutes, 0)

  return (
    <section className="relative w-full scroll-mt-20 overflow-x-clip bg-background py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Controls */}
          <div>
            <Eyebrow className="mb-3">Panic Mode</Eyebrow>
            <h2 className="text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
              <RevealHeadline
                trigger="view"
                lines={['Tell it how long', 'you have. It tells', 'you what to study.']}
                stagger={0.07}
                duration={0.42}
              />
            </h2>
            <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              No motivation quotes. Just a ranked unit plan, built from repeat
              counts, that fits the hours left before the exam.
            </p>

            <div className="mt-8">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                Time left before the exam
              </p>
              <div
                className="mt-3 grid grid-cols-3 gap-2"
                role="group"
                aria-label="Time left before exam"
              >
                {budgets.map((budget) => {
                  const isActive = budget.hours === hours
                  return (
                    <button
                      key={budget.hours}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setHours(budget.hours)}
                      className={cn(
                        'rounded-xl border px-3 py-3 font-mono text-sm transition-colors',
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground shadow-ember-glow'
                          : 'border-border bg-surface/60 text-muted-foreground hover:border-border/80 hover:text-foreground',
                      )}
                    >
                      {budget.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-surface/50 p-5">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-primary" />
                <p className="text-sm font-medium text-foreground">
                  Plan for {hours} hours
                </p>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Units included</dt>
                  <dd className="mt-0.5 font-mono text-lg text-foreground">
                    {plan.length} <span className="text-xs text-muted-foreground">of 5</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Planned study</dt>
                  <dd className="mt-0.5 font-mono text-lg text-foreground">
                    {formatMinutes(totalPlanned)}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground">
                {hours <= 3
                  ? 'Short on time: only the two highest-repeat units are included.'
                  : 'All five units included, weighted by repeat count.'}{' '}
                The plan reorders the moment you change the budget.
              </p>
            </div>

            <Link
              href="/panic"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
            >
              Open full Panic Mode
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Ranked plan */}
          <div ref={panicCardRef} className="min-w-0">
            <ObsidianShowcaseFrame
              tone="coral"
              displayOnly
              onHoverChange={setPanicPaused}
              innerClassName="p-4 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                    Your ranked plan
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    CS-701 · Compiler Design
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 font-mono text-[0.65rem] text-destructive">
                  <Flame className="h-3 w-3" />
                  {hours}h left
                </span>
              </div>

              <div className="mt-4 space-y-2" aria-live="polite">
                <AnimatePresence initial={false}>
                  {plan.map((unit, index) => {
                    const priority = priorityStyles[unit.priority]
                    const isScanned = index === scannedIndex
                    return (
                      <motion.div
                        key={unit.id}
                        layout={!reducedMotion}
                        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className={cn(
                          'relative overflow-hidden rounded-xl border border-border bg-background/80 p-3.5 transition-all duration-500',
                          isScanned
                            ? 'os-scan-row-active opacity-100'
                            : 'opacity-80',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'absolute inset-y-2.5 left-0 w-[2px] rounded-full bg-primary transition-opacity duration-500',
                            isScanned ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border font-mono text-[0.7rem] text-muted-foreground">
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium leading-snug text-foreground sm:truncate">
                              {unit.name}
                            </p>
                            <p className="text-xs text-muted-foreground sm:truncate">
                              {unit.topic}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-xs text-primary">
                            {formatMinutes(unit.minutes)}
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-center gap-3 pl-0 sm:pl-10">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                            <motion.div
                              key={`${unit.id}-${hours}`}
                              className="h-full origin-left rounded-full bg-repeat-500"
                              initial={reducedMotion ? false : { scaleX: 0 }}
                              whileInView={{ scaleX: unit.repeat / 100 }}
                              viewport={{ once: true, amount: 0.2 }}
                              transition={{
                                duration: 0.55,
                                delay: index * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            />
                          </div>
                          <span className="shrink-0 font-mono text-[0.65rem] text-repeat-400">
                            {unit.repeat}% repeat
                          </span>
                          <span
                            className={cn(
                              'hidden shrink-0 rounded border px-1.5 py-0.5 font-mono text-[0.6rem] sm:inline',
                              priority.chip,
                            )}
                          >
                            {priority.label}
                          </span>
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Minus className="h-3 w-3" />
                  Built from 10 papers
                </span>
                <span className="font-mono">{formatMinutes(totalPlanned)} planned</span>
              </div>
            </ObsidianShowcaseFrame>
          </div>
        </div>
      </Container>
    </section>
  )
}
