'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Plus } from 'lucide-react'
import { Container, Section, SectionHeading } from '@/components/ui/section'
import { RevealGroup, RevealItem } from '@/components/ui/reveal'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { cn } from '@/lib/utils'

const faqs = [
  {
    q: 'Is lastoption free?',
    a: 'Yes. Search, repeat counts and Panic Mode are free. No login, no ads, no paywalled PDFs.',
  },
  {
    q: 'Where do the question papers come from?',
    a: 'From official RGPV past papers. Each paper is tagged topic by topic, then counted across sessions. We link to the source paper wherever we can.',
  },
  {
    q: 'How are repeat counts calculated?',
    a: 'Every past-paper question is tagged to a syllabus topic. We count how often that topic appears across the papers checked — not exact text, because RGPV rewords questions every year.',
  },
  {
    q: 'Which branches are covered?',
    a: 'This build covers RGPV B.Tech CSE only. IT, EC and ME are next in line and shown as coming soon.',
  },
  {
    q: 'Is there an app?',
    a: 'Not yet. The site is mobile-first and works in any browser. A PWA with offline support is planned.',
  },
  {
    q: 'Can I report a wrong question?',
    a: 'Yes. Use the “Report a wrong question” link in the footer or on any subject page. Reports are reviewed and fixed in the next data update.',
  },
]

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const reducedMotion = useReducedMotion()

  return (
    <Section tone="surface" id="faq">
      <Container className="max-w-3xl">
        <SectionHeading
          eyebrow="FAQ"
          title={
            <RevealHeadline trigger="view" duration={0.35}>
              Frequently asked
            </RevealHeadline>
          }
          description="Short answers to the things students ask before trusting a study site."
          className="mb-10"
        />

        <RevealGroup stagger={0.055} className="space-y-2">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index
            return (
              <RevealItem
                key={faq.q}
                blur
                y={12}
                className={cn(
                  'overflow-hidden rounded-xl border transition-colors',
                  isOpen
                    ? 'border-border bg-background'
                    : 'border-border/70 bg-background/50 hover:border-border',
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${index}`}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-medium text-foreground sm:text-base">
                    {faq.q}
                  </span>
                  <Plus
                    aria-hidden
                    className={cn(
                      'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                      isOpen && 'rotate-45 text-primary',
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={`faq-panel-${index}`}
                      key="panel"
                      initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-border/60 px-5 pb-4 pt-3 text-sm leading-relaxed text-muted-foreground">
                        {faq.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </RevealItem>
            )
          })}
        </RevealGroup>
      </Container>
    </Section>
  )
}
