import { Hero } from '@/components/hero'
import { InteractivePreview } from '@/components/interactive-preview'
import { ScrollStory } from '@/components/scroll-story'
import { RepeatCounts } from '@/components/repeat-counts'
import { BentoGrid } from '@/components/bento-grid'
import { PanicModeDemo } from '@/components/panic-mode-demo'
import { TrustBlock } from '@/components/trust-block'
import { UniCards } from '@/components/uni-cards'
import { FAQ } from '@/components/faq'
import { FinalCTA } from '@/components/final-cta'
import {
  ScrollTextReveal,
  type ScrollTextSegment,
} from '@/components/ui/scroll-text-reveal'

const MANIFESTO_SEGMENTS: readonly ScrollTextSegment[] = [
  { text: 'Stop digging through dead PDF groups. Stop guessing what to' },
  { text: 'skip.', accent: true },
  { text: 'Open your subject and study what' },
  { text: 'counts.', accent: true },
]

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-background pb-16 lg:pb-0">
      <Hero />

      <section
        aria-label="LastOption manifesto"
        className="w-full bg-background"
      >
        <div className="mx-auto max-w-4xl px-6 py-24 text-center md:py-32">
          <p className="text-kicker mb-6 text-muted-foreground">
            The night before
          </p>
          <ScrollTextReveal
            segments={MANIFESTO_SEGMENTS}
            as="p"
            className="text-balance font-display text-[clamp(1.75rem,3.8vw,3.15rem)] font-semibold leading-[1.2] tracking-[-0.035em]"
          />
        </div>
      </section>

      <BentoGrid />
      <UniCards />
      <InteractivePreview />
      <ScrollStory />
      <RepeatCounts />
      <PanicModeDemo />
      <TrustBlock />
      <FAQ />
      <FinalCTA />
    </main>
  )
}
