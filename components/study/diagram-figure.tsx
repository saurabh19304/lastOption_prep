'use client'

import { useEffect, useState } from 'react'
import { Maximize2, Printer, X } from 'lucide-react'
import type { DiagramAsset } from '@/lib/data/study-catalog'
import { cn } from '@/lib/utils'

const DIAGRAM_CSS = `
.lo-diagram-line-art {
  background-color: #181310;
}
.lo-diagram-line-art[data-invert="true"] img {
  filter: invert(0.92) hue-rotate(180deg) contrast(1.06);
}
html.light .lo-diagram-line-art {
  background-color: #FCFBF8;
}
html.light .lo-diagram-line-art img {
  filter: none;
}
.lo-diagram-paper {
  background-color: #F7F3EC;
  border-color: var(--world-border, rgba(243, 236, 226, 0.14));
}
.lo-diagram-svg {
  background-color: var(--world-surface, #181310);
  border-color: var(--world-border, rgba(243, 236, 226, 0.10));
}
html.light .lo-diagram-svg {
  background-color: var(--world-elevated, #FCFBF8);
  border-color: var(--world-border, rgba(35, 26, 20, 0.12));
}
`

export interface DiagramFigureProps {
  diagram: DiagramAsset
  className?: string
  compact?: boolean
}

export function DiagramFigure({
  diagram,
  className,
  compact = false,
}: DiagramFigureProps) {
  const [open, setOpen] = useState(false)
  const [rawPaperView, setRawPaperView] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const renderGraphic = (inModal = false) => {
    if (diagram.svgMarkup) {
      return (
        <div
          className={cn(
            'w-full overflow-x-auto',
            inModal ? 'max-h-[72vh] p-4' : compact ? 'p-2.5' : 'p-3 sm:p-4',
          )}
          aria-label={diagram.alt}
          dangerouslySetInnerHTML={{ __html: diagram.svgMarkup }}
        />
      )
    }

    if (diagram.src) {
      return (
        <img
          src={diagram.src}
          alt={diagram.alt}
          loading={inModal ? 'eager' : 'lazy'}
          className={cn(
            'mx-auto h-auto w-full object-contain',
            inModal ? 'max-h-[74vh]' : 'max-h-[26rem]',
          )}
        />
      )
    }

    return (
      <div className="flex min-h-[120px] items-center justify-center p-6 text-center text-xs text-[var(--world-muted)]">
        {diagram.alt}
      </div>
    )
  }

  const surfaceClass =
    diagram.renderMode === 'framed-paper'
      ? 'lo-diagram-paper rounded-lg border p-2'
      : diagram.renderMode === 'line-art'
        ? 'lo-diagram-line-art rounded-lg border border-[var(--world-border)]'
        : 'lo-diagram-svg rounded-lg border'

  return (
    <>
      <style>{DIAGRAM_CSS}</style>
      <figure
        className={cn(
          'group/fig relative overflow-hidden rounded-xl border border-[var(--world-border)] bg-[var(--world-elevated)] p-2.5 sm:p-3',
          className,
        )}
      >
        <div
          data-invert={
            diagram.renderMode === 'line-art' && !rawPaperView
              ? 'true'
              : 'false'
          }
          onClick={() => setOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setOpen(true)
            }
          }}
          aria-label={`Expand diagram: ${diagram.title}`}
          className={cn(
            surfaceClass,
            'relative cursor-zoom-in overflow-hidden transition-colors hover:border-[var(--world-accent-border)]',
          )}
        >
          {renderGraphic(false)}

          <div className="pointer-events-none absolute right-2 top-2 flex items-center gap-1.5 opacity-85 transition-opacity group-hover/fig:opacity-100">
            {diagram.renderMode === 'line-art' && diagram.src ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setRawPaperView((prev) => !prev)
                }}
                className="pointer-events-auto rounded-md border border-[var(--world-border-strong)] bg-[var(--world-surface)]/95 px-2 py-1 font-mono text-[10px] font-medium text-[var(--world-text)] backdrop-blur-sm transition-colors hover:border-[var(--world-accent-border)] hover:text-[var(--world-accent)]"
              >
                {rawPaperView ? 'Dark Ink' : 'Original'}
              </button>
            ) : null}
            <span className="inline-flex items-center gap-1 rounded-md border border-[var(--world-border-strong)] bg-[var(--world-surface)]/95 px-2 py-1 font-mono text-[10px] font-medium text-[var(--world-text)] backdrop-blur-sm">
              <Maximize2 aria-hidden="true" className="h-3 w-3" />
              <span className="hidden sm:inline">Expand</span>
            </span>
          </div>
        </div>

        <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-0.5 text-xs">
          <span className="font-semibold text-[var(--world-text)]">
            {diagram.title}
          </span>
          <span className="text-[var(--world-muted)]">{diagram.caption}</span>
        </figcaption>
      </figure>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={diagram.title}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[var(--world-border-strong)] bg-[var(--world-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--world-border)] px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--world-text)]">
                  {diagram.title}
                </p>
                <p className="truncate text-xs text-[var(--world-muted)]">
                  {diagram.caption}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {diagram.renderMode === 'line-art' && diagram.src ? (
                  <button
                    type="button"
                    onClick={() => setRawPaperView((prev) => !prev)}
                    className="rounded-lg border border-[var(--world-border)] bg-[var(--world-elevated)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--world-text)] transition-colors hover:border-[var(--world-accent-border)]"
                  >
                    {rawPaperView ? 'Dark Ink' : 'Original Paper'}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--world-border)] bg-[var(--world-elevated)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--world-text)] transition-colors hover:border-[var(--world-accent-border)]"
                >
                  <Printer aria-hidden="true" className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close diagram preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--world-border)] bg-[var(--world-elevated)] text-[var(--world-text)] transition-colors hover:border-[var(--world-accent-border)]"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6">
              <div
                data-invert={
                  diagram.renderMode === 'line-art' && !rawPaperView
                    ? 'true'
                    : 'false'
                }
                className={cn(surfaceClass, 'mx-auto')}
              >
                {renderGraphic(true)}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
