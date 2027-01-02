'use client'

import { useEffect, useState } from 'react'
import {
  Check,
  ChevronDown,
  Clock,
  Image as ImageIcon,
  Lightbulb,
} from 'lucide-react'
import { DiagramFigure } from '@/components/study/diagram-figure'
import { ReportPopover } from '@/components/feedback/report-popover'
import type { StudyQuestion } from '@/lib/data/study-catalog'
import { cn } from '@/lib/utils'

export interface QuestionCardProps {
  question: StudyQuestion
  subjectCode: string
  done: boolean
  onToggleDone: (id: string) => void
  testMe: boolean
  defaultOpen?: boolean
}

/**
 * SSR-crawlable Question Card.
 * Uses native <details>/<summary> so Googlebot & AI crawlers read 100% of
 * answer text, key formulas, and <figure> diagrams from initial HTML.
 */
export function QuestionCard({
  question,
  subjectCode,
  done,
  onToggleDone,
  testMe,
  defaultOpen = false,
}: QuestionCardProps) {
  const [lang, setLang] = useState<'en' | 'hi'>('en')
  const [open, setOpen] = useState(defaultOpen)
  const [revealed, setRevealed] = useState(false)
  const hasDiagrams = Boolean(question.diagrams && question.diagrams.length > 0)
  const isBlurred = testMe && !revealed

  // Entering Test Me mode collapses every answer and re-blurs it so answers
  // are not left visible from an earlier open drawer.
  useEffect(() => {
    if (testMe) {
      setOpen(false)
      setRevealed(false)
    }
  }, [testMe])

  return (
    <article
      className={cn(
        'study-surface rounded-[18px] border p-4 transition-colors sm:rounded-[20px] sm:p-7',
        done && 'opacity-80',
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
        <div className="flex items-start gap-2.5 sm:contents">
          <button
            type="button"
            onClick={() => onToggleDone(question.id)}
            aria-pressed={done}
            aria-label={`Mark ${question.id} as done`}
            className={cn(
              'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors sm:mt-1',
              done
                ? 'border-transparent bg-[var(--world-mastery)] text-[#100D0B]'
                : 'border-[var(--world-border-strong)] bg-transparent text-transparent hover:border-[var(--world-accent-border)]',
            )}
          >
            <Check aria-hidden="true" className="h-4 w-4" />
          </button>

          {/* Mobile meta strip beside checkbox */}
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 font-mono text-[11px] sm:hidden">
            <span className="rounded-md border border-[var(--world-border)] bg-[var(--world-elevated)] px-2 py-0.5 text-[var(--world-muted)]">
              U{question.unit}
            </span>
            <span className="study-repeat-badge rounded-md px-2 py-0.5 font-semibold tabular-nums">
              Asked {question.repeatCount}×
            </span>
            <span className="rounded-md border border-[var(--world-border)] px-2 py-0.5 tabular-nums text-[var(--world-text)]">
              {question.marks}m
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums text-[var(--world-muted)]">
              <Clock aria-hidden="true" className="h-3 w-3" />
              {question.estMinutes}m
            </span>
            {hasDiagrams ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-2 py-0.5 text-[var(--world-accent)]">
                <ImageIcon aria-hidden="true" className="h-3 w-3" />
                Diagram
              </span>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          {/* Desktop meta strip */}
          <div className="hidden flex-wrap items-center gap-2 font-mono text-xs sm:flex sm:text-[13px]">
            <span className="rounded-md border border-[var(--world-border)] bg-[var(--world-elevated)] px-2.5 py-1 text-[var(--world-muted)]">
              Unit {question.unit}
            </span>
            <span className="study-repeat-badge rounded-md px-2.5 py-1 font-semibold tabular-nums">
              Asked {question.repeatCount}×
            </span>
            <span className="rounded-md border border-[var(--world-border)] px-2.5 py-1 tabular-nums text-[var(--world-text)]">
              {question.marks}m
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums text-[var(--world-muted)]">
              <Clock aria-hidden="true" className="h-3.5 w-3.5" />
              {question.estMinutes} min
            </span>
            {hasDiagrams ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-2.5 py-1 text-[var(--world-accent)]">
                <ImageIcon aria-hidden="true" className="h-3.5 w-3.5" />
                Includes diagram
              </span>
            ) : null}
          </div>

          {/* Question heading */}
          <h3
            className={cn(
              'break-words text-[16.5px] font-semibold leading-[1.4] text-[var(--world-text)] sm:mt-3.5 sm:text-[21px] sm:leading-[1.38]',
              done && 'line-through decoration-[var(--world-muted)]',
            )}
          >
            {question.question}
          </h3>

          {/* Verbatim session chips visible in initial HTML */}
          <div className="mt-3 flex flex-wrap gap-2">
            {question.sessions.map((session) => (
              <span
                key={session}
                className="rounded-md border border-[var(--world-border)] bg-[var(--world-bg)]/60 px-2.5 py-0.5 font-mono text-[11px] text-[var(--world-muted)] sm:text-xs"
              >
                {session}
              </span>
            ))}
          </div>

          {/* SSR-crawlable native <details> answer drawer */}
          <details
            className="group mt-5 border-t border-[var(--world-border)] pt-4"
            open={open}
            onToggle={(event) => setOpen(event.currentTarget.open)}
          >
            <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-[var(--world-accent)] transition-opacity hover:opacity-85 [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-1.5">
                <span className="group-open:hidden">View answer</span>
                <span className="hidden group-open:inline">Hide answer</span>
                <ChevronDown
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-150 group-open:rotate-180"
                />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--world-muted)]">
                {lang === 'en' ? 'Exam English' : 'Hinglish'}
                {hasDiagrams ? ' · Diagram' : ''}
              </span>
            </summary>

            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-[var(--world-border)] bg-[var(--world-bg)]/70 p-0.5 font-mono text-[11px]">
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={cn(
                      'rounded-md px-2.5 py-1 transition-colors',
                      lang === 'en'
                        ? 'bg-[var(--world-accent-soft)] font-semibold text-[var(--world-accent)]'
                        : 'text-[var(--world-muted)] hover:text-[var(--world-text)]',
                    )}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('hi')}
                    className={cn(
                      'rounded-md px-2.5 py-1 transition-colors',
                      lang === 'hi'
                        ? 'bg-[var(--world-accent-soft)] font-semibold text-[var(--world-accent)]'
                        : 'text-[var(--world-muted)] hover:text-[var(--world-text)]',
                    )}
                  >
                    Hinglish
                  </button>
                </div>

                {testMe && isBlurred ? (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="rounded-lg border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--world-accent)]"
                  >
                    Reveal answer
                  </button>
                ) : null}
              </div>

              <div
                onClick={isBlurred ? () => setRevealed(true) : undefined}
                className={cn(
                  'space-y-3 transition-[filter] duration-150',
                  isBlurred && 'cursor-pointer select-none blur-[6px]',
                )}
              >
                <p className="max-w-[68ch] break-words font-reading text-[16px] leading-[1.68] text-[var(--world-text)] sm:text-[19px] sm:leading-[1.7]">
                  {lang === 'en' ? question.answerEnglish : question.answerHinglish}
                </p>

                {question.answerPoints.length > 0 ? (
                  <ul className="max-w-[68ch] list-disc space-y-2 break-words pl-5 font-reading text-[15.5px] leading-[1.65] text-[var(--world-text)] sm:space-y-2.5 sm:pl-6 sm:text-[18.5px] sm:leading-[1.68]">
                    {question.answerPoints.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : null}

                {question.examFormulaOrKey ? (
                  <div className="overflow-x-auto break-words rounded-xl border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-3.5 py-2.5 font-mono text-xs font-medium text-[var(--world-accent)] sm:px-4 sm:py-3 sm:text-sm">
                    {question.examFormulaOrKey}
                  </div>
                ) : null}

                {question.diagrams && question.diagrams.length > 0 ? (
                  <div className="space-y-3 pt-1">
                    {question.diagrams.map((diagram) => (
                      <DiagramFigure key={diagram.id} diagram={diagram} />
                    ))}
                  </div>
                ) : null}

                <div className="flex items-start gap-2.5 rounded-xl border border-[var(--world-border)] bg-[var(--world-bg)]/60 p-4 text-sm leading-relaxed text-[var(--world-muted)]">
                  <Lightbulb
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--world-accent)]"
                  />
                  <span>
                    <strong className="font-semibold text-[var(--world-text)]">
                      Exam tip:{' '}
                    </strong>
                    {question.examTip}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end pt-1">
                <ReportPopover
                  subjectCode={subjectCode}
                  questionId={question.id}
                  questionUnit={question.unit}
                  questionText={question.question}
                  source="study"
                  align="right"
                />
              </div>
            </div>
          </details>
        </div>
      </div>
    </article>
  )
}
