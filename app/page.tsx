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
  { text: 'Stop digging through dead PDF groups. Every' },
  { text: 'repeated', accent: true },
  { text: 'RGPV question, ranked for the hours you actually have' },
  { text: 'left.', accent: true },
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

      <InteractivePreview />
      <ScrollStory />
      <RepeatCounts />
      <BentoGrid />
      <PanicModeDemo />
      <TrustBlock />
      <UniCards />
      <FAQ />
      <FinalCTA />
    </main>
  )
}
