'use client'

import { useCallback, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import Link from 'next/link'
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Container, Section, SectionHeading } from '@/components/ui/section'
import { RevealHeadline } from '@/components/ui/kinetic-text'
import { cn } from '@/lib/utils'

interface FaqItem {
  q: string
  a: string
  link?: { label: string; href: string }
}

const faqs: readonly FaqItem[] = [
  {
    q: 'Is lastoption free?',
    a: 'Yes. Search, repeat counts and Panic Mode are free. No login, no ads, no paywalled PDFs.',
    link: { label: 'Explore features', href: '/#features' },
  },
  {
    q: 'Where do the question papers come from?',
    a: 'From official RGPV past papers. Each paper is tagged topic by topic, then counted across sessions. We link to the source paper wherever we can.',
    link: { label: 'Jump to methodology', href: '/#method' },
  },
  {
    q: 'How are repeat counts calculated?',
    a: 'Every past-paper question is tagged to a syllabus topic. We count how often that topic appears across the papers checked — not exact text, because RGPV rewords questions every year.',
    link: { label: 'Jump to methodology', href: '/#method' },
  },
  {
    q: 'Which branches are covered?',
    a: 'This build covers RGPV B.Tech CSE only. IT, EC and ME are next in line and shown as coming soon.',
    link: { label: 'Browse branches', href: '/#branches' },
  },
  {
    q: 'Is there an app?',
    a: 'Not yet. The site is mobile-first and works in any browser. A PWA with offline support is planned.',
    link: { label: 'Preview product', href: '/#preview' },
  },
  {
    q: 'Can I report a wrong question?',
    a: 'Yes. Use the “Report a wrong question” link in the footer or on any subject page. Reports are reviewed and fixed in the next data update.',
  },
]

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
}

const FAQ_CSS = `
.faq-card-closed {
  background-color: #0F0E0D;
  border-color: rgba(245, 242, 235, 0.08);
}
.faq-card-open {
  background-color: #151311;
  border-color: rgba(245, 242, 235, 0.14);
}
.faq-top-rim {
  background: linear-gradient(90deg, transparent 0%, rgba(255, 90, 54, 0.65) 50%, transparent 100%);
}
.faq-spot {
  background: radial-gradient(240px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255, 90, 54, 0.06), transparent 70%);
}
.faq-index { color: #8C857E; }
.faq-index-active,
.group\\/faq:hover .faq-index { color: #FF5A36; }
.faq-q { color: rgba(245, 242, 235, 0.88); }
.faq-q-active,
.group\\/faq:hover .faq-q { color: #F5F2EB; }
.faq-badge-closed {
  border-color: rgba(245, 242, 235, 0.12);
  color: #8C857E;
  background-color: transparent;
}
.faq-badge-open {
  border-color: rgba(255, 90, 54, 0.35);
  color: #FF5A36;
  background-color: rgba(255, 90, 54, 0.14);
}
.faq-panel-divider { border-color: rgba(245, 242, 235, 0.08); }
.faq-prose { color: rgba(245, 242, 235, 0.82); }
.faq-link { color: #FF5A36; }
.faq-link:hover { color: #FF7A45; }
.faq-muted { color: #8C857E; }

html.light .faq-card-closed {
  background-color: var(--lo-surface, #F2EDE6);
  border-color: var(--lo-border, rgba(24, 22, 21, 0.09));
}
html.light .faq-card-open {
  background-color: var(--lo-elevated, #FFFFFF);
  border-color: var(--lo-border-strong, rgba(24, 22, 21, 0.16));
  box-shadow: var(--lo-shadow-paper, 0 10px 30px -10px rgba(24, 22, 21, 0.10));
}
html.light .faq-top-rim {
  background: linear-gradient(90deg, transparent 0%, rgba(232, 74, 39, 0.55) 50%, transparent 100%);
}
html.light .faq-spot {
  background: radial-gradient(240px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(232, 74, 39, 0.07), transparent 70%);
}
html.light .faq-index { color: var(--lo-muted, #6B645D); }
html.light .faq-index-active,
html.light .group\\/faq:hover .faq-index { color: var(--lo-coral-code, #B83214); }
html.light .faq-q { color: var(--lo-body, #57524D); }
html.light .faq-q-active,
html.light .group\\/faq:hover .faq-q { color: var(--lo-ink, #181615); }
html.light .faq-badge-closed {
  border-color: var(--lo-border-strong, rgba(24, 22, 21, 0.16));
  color: var(--lo-muted, #6B645D);
  background-color: transparent;
}
html.light .faq-badge-open {
  border-color: rgba(232, 74, 39, 0.35);
  color: #D13D1C;
  background-color: rgba(232, 74, 39, 0.10);
}
html.light .faq-panel-divider { border-color: var(--lo-border, rgba(24, 22, 21, 0.09)); }
html.light .faq-prose { color: #45403B; }
html.light .faq-link { color: var(--lo-coral-code, #B83214); }
html.light .faq-link:hover { color: var(--lo-coral, #E84A27); }
html.light .faq-muted { color: var(--lo-muted, #6B645D); }
`

const FAQ_EASE = [0.22, 1, 0.36, 1] as const

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const reducedMotion = Boolean(useReducedMotion())

  const handleMouseMove = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`)
  }, [])

  const focusTrigger = (nextIndex: number) => {
    triggerRefs.current[nextIndex]?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusTrigger((index + 1) % faqs.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusTrigger((index - 1 + faqs.length) % faqs.length)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusTrigger(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusTrigger(faqs.length - 1)
    }
  }

  return (
    <Section tone="surface" id="faq">
      <style>{FAQ_CSS}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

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

        <LayoutGroup id="faq-stack">
          <div className="space-y-2.5">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index
              const anyOpen = openIndex !== null
              const num = String(index + 1).padStart(2, '0')
              const triggerId = `faq-trigger-${index}`
              const panelId = `faq-panel-${index}`

              return (
                <div
                  key={faq.q}
                  onMouseMove={handleMouseMove}
                  className={cn(
                    'group/faq relative overflow-hidden rounded-xl border transition-[opacity,background-color,border-color,box-shadow] duration-200',
                    isOpen ? 'faq-card-open opacity-100' : 'faq-card-closed',
                    !isOpen && anyOpen && 'opacity-75 hover:opacity-100 focus-within:opacity-100',
                  )}
                  style={
                    {
                      '--mouse-x': '50%',
                      '--mouse-y': '50%',
                    } as React.CSSProperties
                  }
                >
                  {/* Zero-state cursor Spotlight overlay */}
                  <div
                    aria-hidden="true"
                    className="faq-spot pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover/faq:opacity-100 motion-reduce:hidden"
                  />

                  {/* Subtle Desk Lamp top rim light on active card only */}
                  {isOpen ? (
                    <span
                      aria-hidden="true"
                      className="faq-top-rim pointer-events-none absolute inset-x-6 top-0 h-px"
                    />
                  ) : null}

                  <button
                    ref={(el) => {
                      triggerRefs.current[index] = el
                    }}
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className="relative z-10 flex w-full items-center justify-between gap-4 px-5 py-4 text-left outline-none transition-transform duration-100 active:scale-[0.994] focus-visible:ring-1 focus-visible:ring-primary sm:px-6 sm:py-5"
                  >
                    <span className="flex min-w-0 items-center gap-4">
                      <span
                        className={cn(
                          'shrink-0 font-mono text-xs tabular-nums transition-colors duration-200',
                          isOpen ? 'faq-index-active font-semibold' : 'faq-index',
                        )}
                      >
                        {num}
                      </span>
                      <span
                        className={cn(
                          'text-left text-[15px] font-medium transition-[color,transform] duration-200 group-hover/faq:translate-x-[2px] sm:text-base',
                          isOpen ? 'faq-q-active' : 'faq-q',
                        )}
                      >
                        {faq.q}
                      </span>
                    </span>

                    {/* Recessed circular + / × badge */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200',
                        isOpen ? 'faq-badge-open' : 'faq-badge-closed',
                      )}
                    >
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { duration: 0.22, ease: FAQ_EASE }
                        }
                        className="relative flex h-3 w-3 items-center justify-center"
                      >
                        <span className="absolute h-[1.5px] w-3 rounded-full bg-current" />
                        <span className="absolute h-3 w-[1.5px] rounded-full bg-current" />
                      </motion.span>
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        key="panel"
                        initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                        animate={{
                          height: 'auto',
                          opacity: 1,
                          transition: reducedMotion
                            ? { duration: 0 }
                            : {
                                height: { duration: 0.28, ease: FAQ_EASE },
                                opacity: { duration: 0.2, delay: 0.04 },
                              },
                        }}
                        exit={
                          reducedMotion
                            ? undefined
                            : {
                                height: 0,
                                opacity: 0,
                                transition: {
                                  opacity: { duration: 0.12, ease: 'easeOut' },
                                  height: { duration: 0.22, delay: 0.03, ease: FAQ_EASE },
                                },
                              }
                        }
                        className="relative z-10 overflow-hidden"
                      >
                        <motion.div
                          initial={reducedMotion ? false : { y: 6 }}
                          animate={{
                            y: 0,
                            transition: reducedMotion
                              ? { duration: 0 }
                              : { duration: 0.22, delay: 0.04, ease: FAQ_EASE },
                          }}
                          exit={
                            reducedMotion
                              ? undefined
                              : {
                                  y: -3,
                                  transition: { duration: 0.11, ease: 'easeOut' },
                                }
                          }
                          className="faq-panel-divider border-t px-5 pb-5 pt-4 sm:px-6 sm:pl-[3.75rem]"
                        >
                          <p className="faq-prose max-w-[60ch] font-sans text-[16px] leading-[1.68] sm:text-[16.5px]">
                            {faq.a}
                          </p>
                          {faq.link ? (
                            <Link
                              href={faq.link.href}
                              className="faq-link mt-3.5 inline-flex items-center gap-1 font-mono text-xs tracking-wide transition-colors"
                            >
                              {faq.link.label}
                              <ArrowRight aria-hidden="true" className="h-3 w-3" />
                            </Link>
                          ) : null}
                        </motion.div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </LayoutGroup>

        {/* Quiet bridge line beneath card 06 */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="faq-muted">Still have a question?</span>
          <Link
            href="/#trust"
            className="faq-link inline-flex items-center gap-1 tracking-wide transition-colors"
          >
            Report a wrong question
            <ArrowRight aria-hidden="true" className="h-3 w-3" />
          </Link>
        </div>
      </Container>
    </Section>
  )
}
