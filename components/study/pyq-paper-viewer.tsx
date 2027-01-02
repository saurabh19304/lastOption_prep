'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ChevronDown,
  Download,
  FileText,
  Lightbulb,
  Upload,
} from 'lucide-react'
import { DiagramFigure } from '@/components/study/diagram-figure'
import type { PyqPaperRecord } from '@/lib/data/study-catalog'
import { cn } from '@/lib/utils'

type ViewMode = 'paper' | 'split' | 'solutions'

export interface PyqPaperViewerProps {
  subjectCode: string
  subjectTitle: string
  papers: PyqPaperRecord[]
}

/**
 * PYQ Paper Image + Solved Questions Viewer.
 * Displays all papers sequentially in scroll order with clear exam year & name
 * headers above each paper. All solved questions render inside semantic SSR
 * <details> tags so search engines and AI crawlers index every solution.
 */
export function PyqPaperViewer({
  subjectCode,
  subjectTitle,
  papers,
}: PyqPaperViewerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('paper')

  if (papers.length === 0) {
    return (
      <div className="study-surface rounded-2xl border p-8 text-center">
        <FileText
          aria-hidden="true"
          className="mx-auto h-6 w-6 text-[var(--world-muted)]"
        />
        <p className="mt-3 text-sm font-medium text-[var(--world-text)]">
          Papers indexing for {subjectCode}
        </p>
        <p className="mt-1 text-xs text-[var(--world-muted)]">
          Help us add a clear scan of this subject’s previous year paper.
        </p>
        <Link
          href={`/feedback?category=missing-pyq&subject=${encodeURIComponent(subjectCode)}`}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--world-accent)]"
        >
          <Upload aria-hidden="true" className="h-3.5 w-3.5" />
          Submit paper scan
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Compact jump-to-year + view mode toolbar */}
      <div className="study-surface rounded-xl border px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <nav
            aria-label="Jump to exam paper"
            className="flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap"
          >
            <span className="mr-1 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--world-muted)]">
              {papers.length} {papers.length === 1 ? 'paper' : 'papers'}
            </span>
            {papers.map((paper) => (
              <a
                key={paper.id}
                href={`#paper-${paper.id}`}
                className="shrink-0 whitespace-nowrap rounded-md border border-[var(--world-border)] bg-[var(--world-bg)]/50 px-2.5 py-1.5 font-mono text-[11px] text-[var(--world-text)] transition-colors hover:border-[var(--world-accent-border)] hover:text-[var(--world-accent)]"
              >
                {paper.sessionLabel}
              </a>
            ))}
          </nav>

          <div
            className="flex flex-wrap items-center gap-1 border-t border-[var(--world-border)] pt-2 sm:border-t-0 sm:pt-0"
            role="group"
            aria-label="Paper display mode"
          >
            {(
              [
                { id: 'paper', label: 'Original Paper', desktopOnly: false },
                { id: 'split', label: 'Split', desktopOnly: true },
                { id: 'solutions', label: 'Solutions Only', desktopOnly: false },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                aria-pressed={viewMode === mode.id}
                onClick={() => setViewMode(mode.id)}
                className={cn(
                  'rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors',
                  mode.desktopOnly && 'hidden lg:inline-flex',
                  viewMode === mode.id
                    ? 'border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] font-semibold text-[var(--world-accent)]'
                    : 'border-transparent text-[var(--world-muted)] hover:text-[var(--world-text)]',
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* All PYQ Papers stacked vertically in scroll order */}
      <div className="space-y-12">
        {papers.map((paper, index) => {
          const paperIndex = String(index + 1).padStart(2, '0')
          const pageCount = paper.pageImages.length
          const solvedCount = paper.solvedQuestions.length

          return (
            <article
              key={paper.id}
              id={`paper-${paper.id}`}
              className="scroll-mt-24 space-y-4 border-t border-[var(--world-border)] pt-6 first:border-t-0 first:pt-0"
            >
              {/* Clear Exam Year & Name Header above each paper */}
              <header className="flex flex-wrap items-end justify-between gap-4 pb-1">
                <div className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className="font-editorial text-3xl italic leading-none text-[var(--world-muted)]/60 sm:text-[2.1rem]"
                  >
                    {paperIndex}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--world-accent)]">
                      {paper.year} · {paper.sessionLabel} · {paper.paperCode}
                    </p>
                    <h2 className="mt-1 text-xl font-bold leading-tight tracking-tight text-[var(--world-text)] sm:text-2xl">
                      {subjectTitle} ({paper.sessionLabel})
                    </h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[11px] tabular-nums text-[var(--world-muted)]">
                    {pageCount} {pageCount === 1 ? 'page' : 'pages'}
                    {solvedCount > 0 ? ` · ${solvedCount} solved` : ''}
                  </span>
                  {paper.pdfUrl ? (
                    <a
                      href={paper.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--world-accent)] transition-opacity hover:opacity-85"
                    >
                      <Download aria-hidden="true" className="h-3.5 w-3.5" />
                      Download PDF
                    </a>
                  ) : null}
                </div>
              </header>

              {/* Paper sheets and/or solved questions */}
              <div
                className={cn(
                  'grid gap-5',
                  viewMode === 'split' && 'lg:grid-cols-[0.95fr_1.05fr] lg:items-start',
                )}
              >
                {viewMode !== 'solutions' ? (
                  <section
                    aria-label={`${paper.sessionLabel} original question paper`}
                    className="space-y-4"
                  >
                    {pageCount > 0 ? (
                      paper.pageImages.map((page) =>
                        page.src ? (
                          <DiagramFigure
                            key={page.pageNumber}
                            fullWidth
                            diagram={{
                              id: `${paper.id}-p${page.pageNumber}`,
                              title: `${paper.sessionLabel} · ${paper.paperCode} · Page ${page.pageNumber}`,
                              caption:
                                page.caption ?? `${subjectTitle} exam sheet`,
                              alt: page.alt,
                              src: page.src,
                              renderMode: 'framed-paper',
                            }}
                          />
                        ) : (
                          <div
                            key={page.pageNumber}
                            className="study-surface flex flex-col justify-between rounded-2xl border p-5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--world-accent)]">
                                  Paper Sheet Preview · Page {page.pageNumber}
                                </p>
                                <h3 className="mt-1.5 font-display text-lg font-semibold text-[var(--world-text)]">
                                  {paper.paperCode} — {subjectTitle}
                                </h3>
                                <p className="mt-1 font-mono text-xs text-[var(--world-muted)]">
                                  {paper.sessionLabel} · 70 Marks · 3 Hours
                                </p>
                              </div>
                              <FileText
                                aria-hidden="true"
                                className="h-5 w-5 shrink-0 text-[var(--world-muted)]"
                              />
                            </div>

                            <p className="mt-4 border-t border-[var(--world-border)] pt-3 text-xs leading-relaxed text-[var(--world-muted)]">
                              High-resolution scanned sheet for Page {page.pageNumber} is
                              being indexed.{' '}
                              <Link
                                href={`/feedback?category=missing-pyq&subject=${encodeURIComponent(subjectCode)}`}
                                className="font-medium text-[var(--world-accent)] underline underline-offset-2 hover:opacity-80"
                              >
                                Have a clear scan of this paper? Submit it
                              </Link>
                              .
                            </p>
                          </div>
                        ),
                      )
                    ) : (
                      <div className="study-surface rounded-xl border p-5 text-xs text-[var(--world-muted)]">
                        Paper scans for {paper.sessionLabel} are being indexed.
                      </div>
                    )}
                  </section>
                ) : null}

                {viewMode !== 'paper' ? (
                  <section
                    aria-label={`${paper.sessionLabel} solved questions`}
                    className="space-y-3"
                  >
                    {solvedCount > 0 ? (
                      paper.solvedQuestions.map((item) => (
                        <div
                          key={item.id}
                          className="study-surface rounded-[18px] border p-4 sm:rounded-[20px] sm:p-6"
                        >
                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                            <span className="rounded-md bg-[var(--world-accent-soft)] px-2.5 py-1 font-semibold text-[var(--world-accent)]">
                              {item.qNo}
                            </span>
                            <span className="rounded-md border border-[var(--world-border)] px-2.5 py-1 text-[var(--world-muted)]">
                              Unit {item.unit}
                            </span>
                            <span className="rounded-md border border-[var(--world-border)] px-2.5 py-1 tabular-nums text-[var(--world-text)]">
                              {item.marks}m
                            </span>
                          </div>

                          <h3 className="mt-3 whitespace-pre-line text-[18px] font-semibold leading-[1.45] text-[var(--world-text)] sm:text-[19px]">
                            {item.questionText}
                          </h3>

                          <details
                            className="group mt-4 border-t border-[var(--world-border)] pt-3.5"
                            open
                          >
                            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[var(--world-accent)] [&::-webkit-details-marker]:hidden">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="group-open:hidden">View solution</span>
                                <span className="hidden group-open:inline">Hide solution</span>
                                <ChevronDown
                                  aria-hidden="true"
                                  className="h-4 w-4 transition-transform duration-150 group-open:rotate-180"
                                />
                              </span>
                              <span className="font-mono text-xs text-[var(--world-muted)]">
                                {item.solutionSteps.length} steps
                              </span>
                            </summary>

                            <div className="mt-3.5 space-y-3.5">
                              <ol className="max-w-[68ch] list-decimal space-y-2.5 pl-6 font-reading text-[17px] leading-[1.7] text-[var(--world-text)] sm:text-[18px]">
                                {item.solutionSteps.map((step) => (
                                  <li key={step}>{step}</li>
                                ))}
                              </ol>

                              {item.diagrams && item.diagrams.length > 0 ? (
                                <div className="space-y-3 pt-1">
                                  {item.diagrams.map((diagram) => (
                                    <DiagramFigure
                                      key={diagram.id}
                                      diagram={diagram}
                                      compact
                                    />
                                  ))}
                                </div>
                              ) : null}

                              {item.examTip ? (
                                <div className="flex items-start gap-2 rounded-lg border border-[var(--world-border)] bg-[var(--world-bg)]/60 p-3 text-xs leading-relaxed text-[var(--world-muted)]">
                                  <Lightbulb
                                    aria-hidden="true"
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--world-accent)]"
                                  />
                                  <span>
                                    <strong className="font-semibold text-[var(--world-text)]">
                                      Tip:{' '}
                                    </strong>
                                    {item.examTip}
                                  </span>
                                </div>
                              ) : null}
                            </div>
                          </details>
                        </div>
                      ))
                    ) : (
                      <div className="study-surface rounded-xl border p-5 text-xs text-[var(--world-muted)]">
                        Solutions for {paper.sessionLabel} are being added.
                      </div>
                    )}
                  </section>
                ) : null}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
