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

type ViewMode = 'split' | 'solutions' | 'paper'

export interface PyqPaperViewerProps {
  subjectCode: string
  subjectTitle: string
  papers: PyqPaperRecord[]
}

/**
 * PYQ Paper Image + Solved Questions Viewer.
 * Renders all solved questions and steps inside semantic SSR <details> tags
 * so search engines and AI crawlers index every solution on first load.
 */
export function PyqPaperViewer({
  subjectCode,
  subjectTitle,
  papers,
}: PyqPaperViewerProps) {
  const [selectedId, setSelectedId] = useState(papers[0]?.id ?? '')
  const [viewMode, setViewMode] = useState<ViewMode>('paper')

  const activePaper =
    papers.find((paper) => paper.id === selectedId) ?? papers[0]

  if (!activePaper) {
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
    <div className="space-y-5">
      {/* Paper session switcher + view mode bar */}
      <div className="study-surface rounded-2xl border p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="PYQ paper sessions">
            {papers.map((paper) => {
              const isActive = paper.id === activePaper.id
              return (
                <button
                  key={paper.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedId(paper.id)}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors',
                    isActive
                      ? 'study-pill-active font-semibold'
                      : 'border-[var(--world-border)] bg-[var(--world-bg)]/50 text-[var(--world-muted)] hover:text-[var(--world-text)]',
                  )}
                >
                  {paper.sessionLabel}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-[var(--world-border)] bg-[var(--world-bg)]/60 px-2.5 py-1 font-mono text-[11px] text-[var(--world-muted)]">
              {activePaper.paperCode}
            </span>
            {activePaper.pdfUrl ? (
              <a
                href={activePaper.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--world-accent)] transition-opacity hover:opacity-85"
              >
                <Download aria-hidden="true" className="h-3.5 w-3.5" />
                Download PDF
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--world-border)] pt-3">
          {(
            [
              { id: 'paper', label: 'Original Paper' },
              { id: 'split', label: 'Split: Paper + Solutions' },
              { id: 'solutions', label: 'Solutions Only' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={cn(
                'rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors',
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

      {/* Content area */}
      <div
        className={cn(
          'grid gap-5',
          viewMode === 'split' && 'lg:grid-cols-[0.9fr_1.1fr] lg:items-start',
        )}
      >
        {/* Original PYQ Paper Image Gallery */}
        {viewMode !== 'solutions' ? (
          <section aria-label="Original question paper sheets" className="space-y-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--world-muted)]">
              Original Paper Sheets · {activePaper.sessionLabel}
            </h2>

            {activePaper.pageImages.map((page) =>
              page.src ? (
                <DiagramFigure
                  key={page.pageNumber}
                  diagram={{
                    id: `${activePaper.id}-p${page.pageNumber}`,
                    title: `${activePaper.paperCode} · Page ${page.pageNumber}`,
                    caption:
                      page.caption ?? `${activePaper.sessionLabel} exam sheet`,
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
                        {activePaper.paperCode} — {subjectTitle}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-[var(--world-muted)]">
                        {activePaper.sessionLabel} · 70 Marks · 3 Hours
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
            )}
          </section>
        ) : null}

        {/* Solved Questions (SSR <details>) */}
        {viewMode !== 'paper' ? (
          <section aria-label="Solved questions" className="space-y-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--world-muted)]">
              Solved Questions · {activePaper.solvedQuestions.length} items
            </h2>

            {activePaper.solvedQuestions.map((item) => (
              <article
                key={item.id}
                className="study-surface rounded-[20px] border p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-[13px]">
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

                <h3 className="mt-3 text-[18px] font-semibold leading-[1.38] text-[var(--world-text)] sm:text-[19.5px]">
                  {item.questionText}
                </h3>

                <details className="group mt-4 border-t border-[var(--world-border)] pt-3.5" open>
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
              </article>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  )
}
