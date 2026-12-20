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

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-background pb-16 lg:pb-0">
      <Hero />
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
