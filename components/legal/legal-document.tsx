'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { motion, useScroll } from 'motion/react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  List,
  Printer,
} from 'lucide-react'
import { Container } from '@/components/ui/section'
import { cn } from '@/lib/utils'

export interface LegalSection {
  id: string
  /** Display number such as "01". */
  number: string
  title: string
  content: ReactNode
}

export interface LegalCrossLink {
  label: string
  href: string
  description: string
}

export interface LegalDocumentProps {
  badge: string
  title: string
  effectiveDate: string
  lastUpdated: string
  readingTime: string
  tldr: string[]
  sections: LegalSection[]
  crossLinks: LegalCrossLink[]
}

/* Shared editorial shell for /terms and /privacy:
   - 2px coral reading-progress hairline pinned below the navbar
   - document header + metadata strip
   - warm top-lit TL;DR card
   - 2-col grid: 220px sticky TOC (IntersectionObserver highlight, Print button)
     + Newsreader prose capped at 65ch
   - collapsible TOC pill on mobile
   - cross-link card at the bottom */
export function LegalDocumentLayout({
  badge,
  title,
  effectiveDate,
  lastUpdated,
  readingTime,
  tldr,
  sections,
  crossLinks,
}: LegalDocumentProps) {
  const { scrollYProgress } = useScroll()
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '')
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const sectionKey = sections.map((section) => section.id).join('|')

  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-legal-section]'),
    )
    if (nodes.length === 0) return

    const lastId = nodes[nodes.length - 1].id

    // Any section crossing the reading band triggers a fresh position check.
    // Picking the last heading that has passed a line just below the sticky
    // navbar (instead of the first intersectee) keeps anchor clicks exact:
    // scroll-mt-28 lands the clicked section's top at 112px, and a tiny sliver
    // of the previous section still overlapping the band can't win.
    const line = 140
    const updateActive = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        setActiveId(lastId)
        return
      }

      const passed = nodes.filter(
        (node) => node.getBoundingClientRect().top <= line,
      )
      setActiveId(passed.length > 0 ? passed[passed.length - 1].id : nodes[0].id)
    }

    const observer = new IntersectionObserver(updateActive, {
      rootMargin: '-96px 0px -55% 0px',
      threshold: 0,
    })

    updateActive()
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [sectionKey])

  const activeTitle =
    sections.find((section) => section.id === activeId)?.title ??
    sections[0]?.title ??
    ''

  const meta = [
    { label: 'Effective Date', value: effectiveDate },
    { label: 'Last Updated', value: lastUpdated },
    { label: 'Reading Time', value: readingTime },
  ]

  const tocLinks = (compact: boolean) =>
    sections.map((section) => {
      const active = activeId === section.id
      return (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            onClick={() => {
              if (compact) detailsRef.current?.removeAttribute('open')
            }}
            aria-current={active ? 'true' : undefined}
            className={cn(
              'flex items-baseline gap-2 transition-colors',
              compact
                ? cn(
                    'rounded-lg px-3 py-2 text-[13px] leading-snug',
                    active
                      ? 'bg-primary/10 font-medium text-foreground'
                      : 'text-muted-foreground hover:bg-background/60 hover:text-foreground',
                  )
                : cn(
                    '-ml-px border-l py-1.5 pl-3 text-[13px] leading-snug',
                    active
                      ? 'border-primary font-medium text-foreground'
                      : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
                  ),
            )}
          >
            <span className="font-mono text-[10px] tabular-nums text-muted-foreground/70">
              {section.number}
            </span>
            <span>{section.title}</span>
          </a>
        </li>
      )
    })

  return (
    <>
      {/* Reading progress hairline — pinned cleanly below the 64px navbar */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-x-0 top-16 z-40 h-[2px]"
      >
        <motion.div
          style={{ scaleX: scrollYProgress }}
          className="h-full w-full origin-left bg-[linear-gradient(90deg,hsl(var(--primary))_0%,#FF7A45_55%,#F97316_100%)] shadow-[0_0_12px_rgba(255,90,54,0.45)]"
        />
      </div>

      <main className="page-enter w-full overflow-x-clip pb-24 lg:pb-0">
        {/* Document header */}
        <Container className="max-w-5xl pt-28 sm:pt-32 lg:pt-36">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
            <FileText aria-hidden="true" className="h-3 w-3" />
            {badge}
          </span>
          <h1 className="mt-5 max-w-3xl text-balance font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
            {title}
          </h1>

          <dl className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border/70 pt-5 text-xs">
            {meta.map((item) => (
              <div key={item.label} className="flex items-baseline gap-2">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {item.label}
                </dt>
                <dd className="font-medium text-foreground">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Container>

        {/* Plain-English TL;DR callout */}
        <Container className="mt-10 max-w-5xl">
          <div className="lo-lamp rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-primary">
                <Check aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
              <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-foreground">
                TL;DR — the short version
              </h2>
            </div>
            <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {tldr.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 font-reading text-[1rem] leading-[1.55] text-foreground/85"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>

        {/* Body */}
        <Container className="mt-10 max-w-5xl lg:mt-12">
          {/* Mobile collapsible TOC pill */}
          <details
            ref={detailsRef}
            className="lo-panel no-print group mb-8 rounded-2xl lg:hidden"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs [&::-webkit-details-marker]:hidden">
              <span className="inline-flex min-w-0 items-center gap-2">
                <List
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-primary"
                />
                <span className="shrink-0 text-muted-foreground">On this page</span>
                <span className="truncate font-mono text-[11px] text-foreground/85">
                  {activeTitle}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
              />
            </summary>
            <nav
              aria-label="Table of contents"
              className="border-t border-border/70 p-2"
            >
              <ol className="space-y-0.5">{tocLinks(true)}</ol>
            </nav>
          </details>

          <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
            {/* Left sticky rail */}
            <aside className="no-print hidden lg:block">
              <div className="sticky top-28">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  On this page
                </p>
                <nav aria-label="Table of contents" className="mt-3">
                  <ol className="space-y-0.5 border-l border-border/80">
                    {tocLinks(false)}
                  </ol>
                </nav>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="lo-copy-btn mt-6 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl px-3 text-xs font-medium"
                >
                  <Printer aria-hidden="true" className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
                <p className="mt-2 text-center font-mono text-[10px] text-muted-foreground/70">
                  {readingTime}
                </p>
              </div>
            </aside>

            {/* Right prose column */}
            <div className="min-w-0">
              <article className="legal-prose max-w-[65ch]">
                {sections.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    data-legal-section
                    className="lo-print-section scroll-mt-28 pt-10 first:pt-0"
                  >
                    <h2 className="mb-4 flex items-baseline gap-3 font-display text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
                      <span className="font-mono text-xs font-medium tabular-nums text-primary">
                        {section.number}
                      </span>
                      <span>{section.title}</span>
                    </h2>
                    {section.content}
                  </section>
                ))}
              </article>

              {/* Cross-link card */}
              <div className="lo-panel no-print mt-14 rounded-2xl p-5 sm:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Keep reading
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {crossLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="lo-panel-glow group flex flex-col justify-between gap-3 rounded-xl border border-border bg-background/30 p-4"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-foreground">
                          {link.label}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                          {link.description}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                        Open
                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </main>
    </>
  )
}
