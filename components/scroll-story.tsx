'use client'

import { useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import {
  AlertCircle,
  ArrowDown,
  Check,
  Clock,
  FileWarning,
  ListOrdered,
  Moon,
  Search as SearchIcon,
} from 'lucide-react'
import { Container, Eyebrow, SectionHeading } from '@/components/ui/section'
import { cn } from '@/lib/utils'
import { ScrambleCode } from '@/components/ui/kinetic-text'

type BeatId = 'panic' | 'search' | 'ranked' | 'calm'

const beats: {
  id: BeatId
  kicker: string
  title: string
  body: string
  icon: typeof Clock
}[] = [
  {
    id: 'panic',
    kicker: 'Beat 01',
    title: '11:48 PM',
    body: 'WhatsApp forwards, blurry PDFs and a syllabus you have not opened. The night before every RGPV exam looks the same.',
    icon: Clock,
  },
  {
    id: 'search',
    kicker: 'Beat 02',
    title: 'Type the code.',
    body: 'CS-701. One search pulls every past paper together — unit by unit, topic by topic.',
    icon: SearchIcon,
  },
  {
    id: 'ranked',
    kicker: 'Beat 03',
    title: 'Ranked by repeats.',
    body: 'Not another random list. Questions that actually came back, sorted by how often they repeat.',
    icon: ListOrdered,
  },
  {
    id: 'calm',
    kicker: 'Beat 04',
    title: '3:10 AM. Plan done.',
    body: 'A ranked plan you can finish. Close the laptop, set an alarm, and sleep.',
    icon: Moon,
  },
]

function BeatVisual({ id }: { id: BeatId }) {
  if (id === 'panic') {
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-kicker text-muted-foreground">
              Exam at 9:00 AM
            </p>
            <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-foreground">
              11:48 <span className="text-xl text-muted-foreground">PM</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 font-mono text-[0.65rem] text-destructive">
            <AlertCircle className="h-3 w-3" />
            9h 12m left
          </span>
        </div>

        <div className="mt-5 space-y-2">
          {[
            { icon: FileWarning, label: 'unit-5-notes-FINAL-final.pdf', meta: 'WhatsApp · 11:31 PM' },
            { icon: FileWarning, label: 'IMG_2043.jpg', meta: 'Blurry photo of a whiteboard' },
            { icon: FileWarning, label: 'Syllabus screenshot', meta: 'Saved 4 months ago' },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5"
            >
              <item.icon className="h-4 w-4 shrink-0 text-destructive/80" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[0.7rem] text-foreground">{item.label}</p>
                <p className="text-[0.65rem] text-muted-foreground">{item.meta}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <span>Units covered</span>
          <span className="font-mono text-destructive">0 / 5</span>
        </div>
      </div>
    )
  }

  if (id === 'search') {
    return (
      <div className="flex h-full flex-col">
        <p className="text-kicker text-muted-foreground">
          Search
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-primary/50 bg-background px-3 py-2.5">
          <SearchIcon className="h-4 w-4 text-primary" />
          <span className="font-mono text-sm text-foreground">CS-701</span>
          <span className="ml-0.5 h-4 w-px animate-pulse bg-primary" />
          <span className="ml-auto rounded bg-primary px-2 py-0.5 text-[0.6rem] font-medium text-primary-foreground">
            Enter
          </span>
        </div>

        <div className="mt-3 rounded-lg border border-border bg-background/60 p-3">
          <div className="flex items-center justify-between">
            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[0.6rem] font-semibold text-primary">
              CS-701
            </span>
            <span className="font-mono text-[0.6rem] text-muted-foreground">10 papers</span>
          </div>
          <p className="mt-2 text-sm font-medium text-foreground">Compiler Design</p>
          <p className="text-[0.65rem] text-muted-foreground">CSE · Semester 7 · 46 questions</p>
          <div className="mt-3 space-y-1.5">
            {['Unit 1 · 11 questions', 'Unit 2 · 9 questions', 'Unit 3 · 12 questions'].map(
              (row) => (
                <div
                  key={row}
                  className="flex items-center justify-between rounded border border-border/60 px-2 py-1 font-mono text-[0.6rem] text-muted-foreground"
                >
                  {row}
                  <Check className="h-3 w-3 text-repeat-400" />
                </div>
              ),
            )}
          </div>
        </div>
        <p className="mt-auto pt-3 text-[0.65rem] text-muted-foreground">
          No signup. No ad wall. One search.
        </p>
      </div>
    )
  }

  if (id === 'ranked') {
    const rows = [
      { title: 'Compiler phases', unit: 'Unit 1', repeat: 9, papers: 10 },
      { title: 'LL(1) parsing table', unit: 'Unit 3', repeat: 7, papers: 10 },
      { title: 'Code optimisation', unit: 'Unit 5', repeat: 6, papers: 9 },
    ]
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between">
          <p className="text-kicker text-muted-foreground">
            Ranked by repeat rate
          </p>
          <span className="font-mono text-[0.6rem] text-muted-foreground">46 questions</span>
        </div>
        <div className="mt-3 space-y-2">
          {rows.map((row, index) => (
            <div
              key={row.title}
              className="rounded-lg border border-border bg-background/60 p-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-[0.65rem] text-muted-foreground/70">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{row.title}</p>
                  <p className="font-mono text-[0.6rem] text-muted-foreground">{row.unit}</p>
                </div>
                <span className="shrink-0 rounded border border-repeat-500/25 bg-repeat-500/10 px-1.5 py-0.5 font-mono text-[0.6rem] text-repeat-400">
                  {row.repeat}/{row.papers}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-repeat-500"
                  style={{ width: `${(row.repeat / row.papers) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-auto pt-3 text-[0.65rem] text-muted-foreground">
          Every count links back to the paper it came from.
        </p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-kicker text-muted-foreground">
            Tonight&apos;s plan
          </p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-foreground">
            3:10 <span className="text-xl text-muted-foreground">AM</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-repeat-500/30 bg-repeat-500/10 px-2.5 py-1 font-mono text-[0.65rem] text-repeat-400">
          <Check className="h-3 w-3" />
          Plan ready
        </span>
      </div>

      <div className="mt-5 space-y-2">
        {[
          { label: 'Unit 1 · Compiler phases', time: '45 min', done: true },
          { label: 'Unit 3 · Parsing', time: '60 min', done: true },
          { label: 'Unit 5 · Optimisation', time: '35 min', done: false },
        ].map((row) => (
          <div
            key={row.label}
            className="flex items-center gap-3 rounded-lg border border-border bg-background/60 px-3 py-2.5"
          >
            <span
              className={cn(
                'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                row.done
                  ? 'border-repeat-500 bg-repeat-500 text-background'
                  : 'border-border text-transparent',
              )}
            >
              <Check className="h-2.5 w-2.5" />
            </span>
            <p className="min-w-0 flex-1 truncate text-xs text-foreground">{row.label}</p>
            <span className="font-mono text-[0.6rem] text-muted-foreground">{row.time}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-lg border border-border/70 bg-background/40 px-3 py-2 text-xs">
        <span className="text-muted-foreground">Total planned</span>
        <span className="font-mono text-foreground">2h 20m</span>
      </div>

      <p className="mt-auto border-t border-border/70 pt-4 text-xs text-muted-foreground">
        Ab so jao. You are covered.
      </p>
    </div>
  )
}

function BeatCard({ beat, index }: { beat: (typeof beats)[number]; index: number }) {
  const Icon = beat.icon
  return (
    <div className="rounded-2xl border border-border bg-surface/60 p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </span>
        <span className="text-kicker text-muted-foreground">
          {beat.kicker}
        </span>
        <span className="ml-auto font-mono text-[0.65rem] text-muted-foreground/60">
          {String(index + 1).padStart(2, '0')} / 04
        </span>
      </div>
      <h3 className="text-xl font-semibold text-foreground">{beat.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{beat.body}</p>
      <div className="mt-4 rounded-xl border border-border/70 bg-background/60 p-4">
        <BeatVisual id={beat.id} />
      </div>
    </div>
  )
}

function BeatProgress({
  progress,
  index,
  total,
}: {
  progress: MotionValue<number>
  index: number
  total: number
}) {
  const fill = useTransform(progress, (value) => {
    const scaled = value * total - index
    return Math.min(1, Math.max(0, scaled))
  })

  return (
    <span className="h-1 flex-1 overflow-hidden rounded-full bg-border">
      <motion.span
        style={{ scaleX: fill }}
        className="block h-full w-full origin-left rounded-full bg-primary"
      />
    </span>
  )
}

export function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  // Only re-render when the beat index actually changes. Continuous motion
  // below is driven by MotionValues so scrolling never re-renders React.
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (reducedMotion) return
    const next = Math.min(
      beats.length - 1,
      Math.max(0, Math.floor(value * beats.length)),
    )
    if (next !== activeRef.current) {
      activeRef.current = next
      setActive(next)
    }
  })

  // Continuous scroll-linked motion keeps the pinned frame alive between
  // beats, so every wheel tick produces visible movement.
  const copyY = useTransform(scrollYProgress, [0, 1], [10, -10])
  const cardY = useTransform(scrollYProgress, [0, 1], [22, -22])
  const glowOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.45, 0.9, 0.45])

  // Reduced motion: no scroll-linked switching, show the full story at once.
  if (reducedMotion) {
    return (
      <section className="w-full bg-surface py-20 sm:py-24 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="The night before"
            title="From panic to a plan in four beats."
            description="A typical RGPV exam eve — and what it looks like once the repeat questions are ranked."
            className="mb-10"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {beats.map((beat, index) => (
              <BeatCard key={beat.id} beat={beat} index={index} />
            ))}
          </div>
        </Container>
      </section>
    )
  }

  return (
    <section className="relative w-full border-y border-border/60 bg-surface">
      {/* Desktop: sticky scroll story — short runway (220vh) with continuous
          scroll-linked progress so it never feels frozen between beats. */}
      <div ref={ref} className="hidden lg:block lg:h-[220vh]">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <Container>
            <div className="grid grid-cols-2 items-center gap-16">
              <div>
                <Eyebrow className="text-kicker text-primary">The night before</Eyebrow>

                <motion.div style={{ y: copyY }} className="mt-6 min-h-[13rem]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={beats[active].id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.22 }}
                    >
                      <ScrambleCode
                        text={`${beats[active].kicker} / 04`}
                        className="text-kicker text-muted-foreground"
                      />

                      <h2 className="mt-2 font-display text-4xl font-bold tracking-[-0.03em] text-foreground xl:text-5xl">
                        {beats[active].title}
                      </h2>
                      <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                        {beats[active].body}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                {/* Continuous scroll-linked progress: every tick visibly moves */}
                <div className="mt-8" aria-hidden="true">
                  <div className="flex items-center gap-2">
                    {beats.map((beat, index) => (
                      <BeatProgress
                        key={beat.id}
                        progress={scrollYProgress}
                        index={index}
                        total={beats.length}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-4 text-xs font-medium">
                  <span className="font-mono num-tabular text-muted-foreground">
                    Beat {active + 1} / {beats.length}
                  </span>
                  {active < beats.length - 1 ? (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      Keep scrolling
                      <ArrowDown
                        aria-hidden="true"
                        className="h-3.5 w-3.5 animate-bounce text-primary motion-reduce:animate-none"
                      />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-repeat-400">
                      <Check aria-hidden="true" className="h-3.5 w-3.5" />
                      That&apos;s the plan
                    </span>
                  )}
                </div>
              </div>

              <motion.div style={{ y: cardY }} className="relative">
                <motion.div
                  aria-hidden
                  style={{ opacity: glowOpacity }}
                  className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary/5 blur-2xl"
                />
                <div className="h-[26rem] rounded-2xl border border-border bg-background p-6 shadow-soft-lg">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={beats[active].id}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.01 }}
                      transition={{ duration: 0.22 }}
                      className="h-full"
                    >
                      <BeatVisual id={beats[active].id} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </Container>
        </div>
      </div>

      {/* Mobile / tablet: stacked beats */}
      <div className="py-20 sm:py-24 lg:hidden">
        <Container>
          <SectionHeading
            eyebrow="The night before"
            title="From panic to a plan."
            description="Four beats, one night. Scroll through what changes."
            className="mb-10"
          />
          <div className="space-y-4">
            {beats.map((beat, index) => (
              <BeatCard key={beat.id} beat={beat} index={index} />
            ))}
          </div>
        </Container>
      </div>
    </section>
  )
}
