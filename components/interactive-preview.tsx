'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Check, Search as SearchIcon } from 'lucide-react'
import { Container, Eyebrow } from '@/components/ui/section'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { ObsidianShowcaseFrame } from '@/components/ui/obsidian-surface'
import { useAmbientScan } from '@/hooks/use-ambient-scan'
import { cn } from '@/lib/utils'

type TabId = 'pyq' | 'important' | 'notes'

const tabs: { id: TabId; label: string; hint: string }[] = [
  {
    id: 'pyq',
    label: 'PYQs',
    hint: 'Real questions from past RGPV papers, grouped by unit.',
  },
  {
    id: 'important',
    label: 'Important Qs',
    hint: 'Topic-tagged repeats — reworded questions still count.',
  },
  {
    id: 'notes',
    label: 'Notes',
    hint: 'Short, exam-ready notes for the topics that keep repeating.',
  },
]

const content: Record<
  TabId,
  { title: string; unit: string; repeat?: string; meta?: string }[]
> = {
  pyq: [
    { title: 'Explain the phases of a compiler with a diagram.', unit: 'Unit 1', repeat: '9/10' },
    { title: 'Construct an LL(1) parsing table for the given grammar.', unit: 'Unit 3', repeat: '7/10' },
    { title: 'Differentiate between SLR, LALR and canonical LR parsing.', unit: 'Unit 4', repeat: '6/9' },
    { title: 'Describe peephole optimisation with an example.', unit: 'Unit 5', repeat: '5/8' },
  ],
  important: [
    { title: 'Left factoring and left recursion removal', unit: 'Unit 2', repeat: '8/10' },
    { title: 'Three-address code generation', unit: 'Unit 5', repeat: '7/9' },
    { title: 'Syntax-directed translation schemes', unit: 'Unit 4', repeat: '6/8' },
    { title: 'Symbol table organisation', unit: 'Unit 3', repeat: '5/9' },
  ],
  notes: [
    { title: 'Compiler phases — one-page summary', unit: 'Unit 1', meta: '6 min read' },
    { title: 'Top-down vs bottom-up parsing', unit: 'Unit 3', meta: '8 min read' },
    { title: 'Common errors in LR table construction', unit: 'Unit 4', meta: '5 min read' },
    { title: 'Code optimisation cheat sheet', unit: 'Unit 5', meta: '7 min read' },
  ],
}

export function InteractivePreview() {
  const [activeTab, setActiveTab] = useState<TabId>('pyq')
  const [paused, setPaused] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const active = tabs.find((tab) => tab.id === activeTab)!
  const activeItems = content[activeTab]

  const scannedIndex = useAmbientScan({
    count: activeItems.length,
    intervalMs: 3400,
    paused,
    containerRef: previewRef,
  })

  return (
    <section
      id="preview"
      className="relative w-full scroll-mt-20 overflow-x-clip bg-background py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(255,122,69,0.07),transparent_55%)]"
      />
      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Copy + tabs */}
          <div className="min-w-0">
            <Eyebrow className="mb-3">The product</Eyebrow>
            <h2 className="text-balance font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
              <RevealHeadline
                trigger="view"
                lines={['One search.', 'Every repeat', 'question, ranked.']}
                stagger={0.07}
                duration={0.42}
              />
            </h2>
            <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              Type a subject code and get the whole unit-wise picture — what
              repeats, how often, and what to revise first.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-surface/50 p-1 lg:mt-8 lg:block lg:space-y-2 lg:border-0 lg:bg-transparent lg:p-0" role="tablist" aria-label="Preview modes">
              {tabs.map((tab) => {
                const isActive = tab.id === activeTab
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`preview-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'relative w-full rounded-lg border px-2 py-2.5 text-center transition-colors lg:rounded-xl lg:px-4 lg:py-3 lg:text-left',
                      isActive
                        ? 'border-primary/40 bg-primary/10 lg:border-border lg:bg-surface'
                        : 'border-transparent hover:border-border/60 hover:bg-surface/50',
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="preview-tab-indicator"
                        className="absolute inset-y-2 left-0 hidden w-0.5 rounded-full bg-primary lg:block"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span
                      className={cn(
                        'block whitespace-nowrap text-xs font-semibold sm:text-sm',
                        isActive ? 'text-primary lg:text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {tab.label}
                    </span>
                    <span className="mt-0.5 hidden text-xs leading-relaxed text-muted-foreground lg:block">
                      {tab.hint}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href="/rgpv/cse/sem-7/cs-701"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                Open CS-701 Compiler Design
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new Event('lastoption-open-search'))
                }
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <SearchIcon aria-hidden="true" className="h-3.5 w-3.5" />
                Search any subject
              </button>
            </div>
          </div>

          {/* Product mockup inside Living Obsidian double-bezel frame */}
          <div ref={previewRef} className="relative min-w-0">
            <ObsidianShowcaseFrame
              tone="coral"
              displayOnly
              onHoverChange={setPaused}
            >
              {/* Browser chrome */}
              <div className="flex items-center gap-3 border-b border-border/80 bg-background/40 px-4 py-3">
                <div className="flex gap-1.5" aria-hidden>
                  <span className="h-2.5 w-2.5 rounded-full bg-border transition-colors duration-300 group-hover/specimen:bg-[#FF5F56]/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border transition-colors duration-300 group-hover/specimen:bg-[#FFBD2E]/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border transition-colors duration-300 group-hover/specimen:bg-[#27C93F]/75" />
                </div>
                <div className="mx-auto flex min-w-0 flex-1 max-w-[18rem] items-center justify-center gap-1.5 rounded-md border border-border/70 bg-background/60 px-2 py-1 font-mono text-[0.6rem] text-muted-foreground">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-repeat-400" />
                  <span className="truncate">lastoption.in/rgpv/cse/sem-7/cs-701</span>
                </div>
                <span className="hidden w-10 sm:block" aria-hidden />
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold text-primary">
                        CS-701
                      </span>
                      <span className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                        RGPV · CSE
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-foreground">
                      Compiler Design
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Semester 7 · 5 units · 10 papers checked
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-repeat-500/30 bg-repeat-500/10 px-2.5 py-1 font-mono text-[0.65rem] text-repeat-400">
                    <Check className="h-3 w-3" />
                    4 questions
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {['All units', 'Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5'].map(
                    (unit, index) => (
                      <span
                        key={unit}
                        className={cn(
                          'shrink-0 rounded-md border px-2 py-1 font-mono text-[0.6rem]',
                          index === 0
                            ? 'border-primary/40 bg-primary/10 text-primary'
                            : 'border-border/70 text-muted-foreground',
                        )}
                      >
                        {unit}
                      </span>
                    ),
                  )}
                </div>

                <div className="mt-4 space-y-2" id={`preview-${activeTab}`} role="tabpanel">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-2"
                    >
                      {activeItems.map((item, index) => {
                        const isScanned = index === scannedIndex
                        const ratio = item.repeat
                          ? Number(item.repeat.split('/')[0]) /
                            Number(item.repeat.split('/')[1])
                          : 0
                        return (
                          <div
                            key={item.title}
                            className={cn(
                              'relative flex items-center gap-3 overflow-hidden rounded-lg border border-border/70 bg-background/50 px-3 py-2.5 transition-all duration-500',
                              isScanned
                                ? 'os-scan-row-active opacity-100'
                                : 'opacity-75',
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                'absolute inset-y-2 left-0 w-[2px] rounded-full bg-primary transition-opacity duration-500',
                                isScanned ? 'opacity-100' : 'opacity-0',
                              )}
                            />
                            <span className="font-mono text-[0.65rem] text-muted-foreground/70">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium text-foreground sm:text-[0.8rem]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 font-mono text-[0.6rem] text-muted-foreground">
                                {item.unit}
                              </p>
                            </div>
                            {item.repeat ? (
                              <div className="flex shrink-0 items-center gap-2">
                                <div className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-border sm:block">
                                  <motion.div
                                    className="h-full origin-left rounded-full bg-repeat-500"
                                    initial={reducedMotion ? false : { scaleX: 0 }}
                                    whileInView={{ scaleX: ratio }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{
                                      duration: 0.55,
                                      delay: index * 0.06,
                                      ease: [0.22, 1, 0.36, 1],
                                    }}
                                  />
                                </div>
                                <span
                                  className={cn(
                                    'rounded border px-1.5 py-0.5 font-mono text-[0.6rem] transition-colors duration-500',
                                    isScanned
                                      ? 'border-repeat-500/55 bg-repeat-500/15 text-repeat-400'
                                      : 'border-repeat-500/25 bg-repeat-500/10 text-repeat-400',
                                  )}
                                >
                                  {item.repeat}
                                </span>
                              </div>
                            ) : (
                              <span className="shrink-0 rounded border border-border px-1.5 py-0.5 font-mono text-[0.6rem] text-muted-foreground">
                                {item.meta}
                              </span>
                            )}
                          </div>
                        )
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-3 flex items-center justify-between text-[0.65rem] text-muted-foreground">
                  <span>Showing 4 of 4</span>
                  <span className="font-mono">{active.label}</span>
                </div>
              </div>
            </ObsidianShowcaseFrame>
          </div>
        </div>
      </Container>
    </section>
  )
}
