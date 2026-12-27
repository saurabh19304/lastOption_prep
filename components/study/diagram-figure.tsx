'use client'

import { useEffect, useState } from 'react'
import { Maximize2, Printer, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { DiagramAsset } from '@/lib/data/study-catalog'
import { cn } from '@/lib/utils'

export interface DiagramFigureProps {
  diagram: DiagramAsset
  className?: string
  compact?: boolean
  fullWidth?: boolean
}

const ZOOM_STEPS = [1, 1.5, 2, 2.5] as const

export function DiagramFigure({
  diagram,
  className,
  compact = false,
  fullWidth = false,
}: DiagramFigureProps) {
  const [open, setOpen] = useState(false)
  const [rawPaperView, setRawPaperView] = useState(false)
  const [zoom, setZoom] = useState<number>(0) // 0 = Fit to screen, otherwise scale multiplier

  useEffect(() => {
    if (!open) {
      setZoom(0)
      return
    }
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
      const isZoomed = inModal && zoom > 0
      return (
        <img
          src={diagram.src}
          alt={diagram.alt}
          loading={inModal ? 'eager' : 'lazy'}
          style={isZoomed ? { width: `${zoom * 100}%`, maxWidth: 'none' } : undefined}
          className={cn(
            'mx-auto h-auto object-contain',
            isZoomed
              ? 'block'
              : inModal
                ? 'w-full max-h-[74vh]'
                : fullWidth
                  ? 'w-full'
                  : 'w-full max-h-[26rem]',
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
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                {diagram.src ? (
                  <div className="flex items-center gap-1 rounded-lg border border-[var(--world-border)] bg-[var(--world-elevated)] p-0.5 font-mono text-[11px] text-[var(--world-text)]">
                    <button
                      type="button"
                      onClick={() => {
                        setZoom((prev) => {
                          if (prev === 0) return 0
                          const idx = ZOOM_STEPS.findIndex((s) => s >= prev)
                          return idx <= 0 ? 0 : (ZOOM_STEPS[idx - 1] ?? 0)
                        })
                      }}
                      disabled={zoom === 0}
                      aria-label="Zoom out"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-[var(--world-surface)] disabled:opacity-40"
                    >
                      <ZoomOut aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom((prev) => (prev === 0 ? 1.5 : 0))}
                      className="min-w-[46px] rounded-md px-1.5 py-1 text-center transition-colors hover:bg-[var(--world-surface)]"
                      title="Toggle Fit / 150%"
                    >
                      {zoom === 0 ? 'Fit' : `${Math.round(zoom * 100)}%`}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZoom((prev) => {
                          const next = ZOOM_STEPS.find((s) => s > prev)
                          return next ?? ZOOM_STEPS[ZOOM_STEPS.length - 1]
                        })
                      }}
                      disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                      aria-label="Zoom in"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-[var(--world-surface)] disabled:opacity-40"
                    >
                      <ZoomIn aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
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

            <div className="max-h-[78vh] overflow-auto p-4 sm:p-6">
              <div
                data-invert={
                  diagram.renderMode === 'line-art' && !rawPaperView
                    ? 'true'
                    : 'false'
                }
                className={cn(surfaceClass, 'mx-auto', zoom > 0 && 'overflow-x-auto')}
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
