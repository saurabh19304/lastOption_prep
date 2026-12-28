'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  Clock,
  CornerDownLeft,
  Flame,
  Search as SearchIcon,
  X,
  Zap,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  demoSubjects,
  popularSubjects,
  searchQuestions,
  searchSubjects,
  subjectHref,
  type DemoSubject,
} from '@/lib/subjects'

const RECENT_KEY = 'lastoption_recent_subjects'

const SEARCH_DROPDOWN_CSS = `
.lo-search-dropdown {
  background-color: rgba(20, 18, 16, 0.94);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-color: rgba(245, 242, 235, 0.12);
  box-shadow: 0 28px 70px -18px rgba(0, 0, 0, 0.78);
}
html.light .lo-search-dropdown {
  background-color: rgba(255, 255, 255, 0.96);
  border-color: var(--lo-border-strong, rgba(24, 22, 21, 0.16));
  box-shadow: var(--lo-shadow-paper, 0 10px 30px -10px rgba(24, 22, 21, 0.12));
}
.lo-search-row-active {
  background-color: rgba(255, 90, 54, 0.1);
}
html.light .lo-search-row-active {
  background-color: rgba(232, 74, 39, 0.08);
}
.lo-search-rim {
  background: linear-gradient(90deg, transparent 0%, rgba(255, 90, 54, 0.55) 50%, transparent 100%);
}
html.light .lo-search-rim {
  background: linear-gradient(90deg, transparent 0%, rgba(232, 74, 39, 0.45) 50%, transparent 100%);
}
.lo-search-kbd {
  border-color: rgba(245, 242, 235, 0.14);
  background-color: rgba(245, 242, 235, 0.04);
}
html.light .lo-search-kbd {
  border-color: var(--lo-border, rgba(24, 22, 21, 0.1));
  background-color: var(--lo-surface, #F2EDE6);
}
`

function readRecentSubjects(): DemoSubject[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const codes = JSON.parse(raw) as unknown
    if (!Array.isArray(codes)) return []
    return codes
      .filter((c): c is string => typeof c === 'string')
      .map((code) => demoSubjects.find((s) => s.code === code))
      .filter((s): s is DemoSubject => Boolean(s))
      .slice(0, 2)
  } catch {
    return []
  }
}

function saveRecentSubject(code: string) {
  try {
    const existing = readRecentSubjects().map((s) => s.code)
    const next = [code, ...existing.filter((c) => c !== code)].slice(0, 2)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

interface SearchProps {
  placeholder?: string
  className?: string
  autoFocus?: boolean
  onNavigate?: () => void
  onFocusChange?: (focused: boolean) => void
}

type FlatEntry =
  | { kind: 'subject'; subject: DemoSubject; href: string }
  | { kind: 'question'; id: string; subjectCode: string; href: string }

export function Search({
  placeholder = 'Try CS-701, Compiler Design, or a topic...',
  className,
  autoFocus = false,
  onNavigate,
  onFocusChange,
}: SearchProps) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [recentSubjects, setRecentSubjects] = useState<DemoSubject[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const reducedMotion = useReducedMotion()

  const trimmed = query.trim()
  const matchingSubjects = useMemo(() => searchSubjects(query), [query])
  const matchingQuestions = useMemo(() => searchQuestions(query), [query])

  const flatEntries = useMemo<FlatEntry[]>(() => {
    if (!trimmed) {
      return [
        ...recentSubjects.map((subject) => ({
          kind: 'subject' as const,
          subject,
          href: subjectHref(subject.code),
        })),
        ...popularSubjects.map((subject) => ({
          kind: 'subject' as const,
          subject,
          href: subjectHref(subject.code),
        })),
      ]
    }
    return [
      ...matchingSubjects.map((subject) => ({
        kind: 'subject' as const,
        subject,
        href: subjectHref(subject.code),
      })),
      ...matchingQuestions.map((q) => ({
        kind: 'question' as const,
        id: q.id,
        subjectCode: q.subjectCode,
        href: subjectHref(q.subjectCode),
      })),
    ]
  }, [matchingQuestions, matchingSubjects, recentSubjects, trimmed])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
        onFocusChange?.(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [onFocusChange])

  const navigateTo = useCallback(
    (href: string, subjectCode?: string) => {
      if (subjectCode) {
        saveRecentSubject(subjectCode)
        setRecentSubjects(readRecentSubjects())
      }
      setIsOpen(false)
      onFocusChange?.(false)
      setQuery('')
      onNavigate?.()
      router.push(href)
    },
    [onFocusChange, onNavigate, router],
  )

  const handleSubmit = useCallback(() => {
    const active = flatEntries[activeIndex]
    if (active) {
      navigateTo(
        active.href,
        active.kind === 'subject' ? active.subject.code : active.subjectCode,
      )
      return
    }
    if (trimmed) {
      navigateTo(`/search?q=${encodeURIComponent(trimmed)}`)
    }
  }, [activeIndex, flatEntries, navigateTo, trimmed])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && flatEntries.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((i) => (i + 1) % flatEntries.length)
    } else if (event.key === 'ArrowUp' && flatEntries.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((i) => (i - 1 + flatEntries.length) % flatEntries.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      handleSubmit()
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      onFocusChange?.(false)
      inputRef.current?.blur()
    }
  }

  return (
    <div ref={wrapperRef} className={cn('relative w-full text-left', className)}>
      <style>{SEARCH_DROPDOWN_CSS}</style>

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          handleSubmit()
        }}
      >
        <div
          className={cn(
            'group relative flex items-center rounded-xl border border-border/80 bg-surface/75 shadow-soft backdrop-blur transition-colors duration-200',
            'hover:border-primary/35 focus-within:border-primary/60 focus-within:bg-surface',
          )}
        >
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute left-4 h-[18px] w-[18px] text-muted-foreground transition-colors group-focus-within:text-primary"
          />
          <input
            ref={inputRef}
            type="search"
            autoFocus={autoFocus}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setIsOpen(true)
            }}
            onFocus={() => {
              setRecentSubjects(readRecentSubjects())
              setIsOpen(true)
              onFocusChange?.(true)
            }}
            onBlur={() => {
              // Defer so clicks inside the dropdown register before pause lifts.
              window.setTimeout(() => {
                if (!wrapperRef.current?.contains(document.activeElement)) {
                  onFocusChange?.(false)
                }
              }, 0)
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Search subjects, topics, PYQs, or important questions"
            aria-expanded={isOpen}
            aria-controls="subject-search-results"
            role="combobox"
            aria-autocomplete="list"
            className="h-14 w-full appearance-none bg-transparent pl-11 pr-14 text-base text-foreground outline-none placeholder:text-muted-foreground/80 focus-visible:outline-none sm:pr-24 [&::-webkit-search-cancel-button]:hidden"
          />

          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
              className="absolute right-12 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-border/60 hover:text-foreground sm:right-[5.25rem]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}

          <button
            type="submit"
            aria-label="Search subjects"
            className="group/btn absolute right-2 inline-flex h-10 items-center gap-1.5 overflow-hidden rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground shadow-[0_0_18px_rgba(255,90,54,0.4)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-primary/90 hover:shadow-[0_0_24px_rgba(255,90,54,0.6)] active:scale-[0.97] sm:px-3"
          >
            <span className="relative z-10 hidden sm:inline">Search</span>
            <CornerDownLeft aria-hidden className="relative z-10 h-4 w-4" />
            <div className="pointer-events-none absolute inset-0 z-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 group-hover/btn:translate-x-full" />
          </button>
        </div>
      </form>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="subject-search-results"
            role="listbox"
            initial={reducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reducedMotion ? 0 : 0.15 }}
            className="lo-search-dropdown absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border"
          >
            {/* Subtle top coral rim echoing the Hero Lamp */}
            <span
              aria-hidden="true"
              className="lo-search-rim pointer-events-none absolute inset-x-10 top-0 h-px"
            />
            {!trimmed ? (
              <div className="divide-y divide-border/60">
                {recentSubjects.length > 0 && (
                  <div className="p-2">
                    <p className="flex items-center gap-1.5 px-2.5 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      <Clock aria-hidden className="h-3 w-3" />
                      Continue Studying
                    </p>
                    {recentSubjects.map((subject, idx) => (
                      <button
                        key={`recent-${subject.code}`}
                        type="button"
                        role="option"
                        aria-selected={activeIndex === idx}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() =>
                          navigateTo(subjectHref(subject.code), subject.code)
                        }
                        className={cn(
                          'flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors',
                          activeIndex === idx
                            ? 'lo-search-row-active'
                            : 'hover:bg-border/30',
                        )}
                      >
                        <span className="w-16 shrink-0 font-mono text-xs font-semibold tabular-nums text-primary">
                          {subject.code}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                          {subject.name}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                          {subject.papers > 0
                            ? `${Math.round((subject.topRepeat / subject.papers) * 100)}% repeat`
                            : 'Analysis in progress'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="p-2">
                  <p className="flex items-center gap-1.5 px-2.5 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    <Flame aria-hidden className="h-3 w-3 text-primary" />
                    Trending Tonight
                  </p>
                  {popularSubjects.map((subject, idx) => {
                    const flatIdx = recentSubjects.length + idx
                    const pct =
                      subject.papers > 0
                        ? Math.round((subject.topRepeat / subject.papers) * 100)
                        : 0
                    return (
                      <button
                        key={`trend-${subject.code}`}
                        type="button"
                        role="option"
                        aria-selected={activeIndex === flatIdx}
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() =>
                          navigateTo(subjectHref(subject.code), subject.code)
                        }
                        className={cn(
                          'flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors',
                          activeIndex === flatIdx
                            ? 'lo-search-row-active'
                            : 'hover:bg-border/30',
                        )}
                      >
                        <span className="w-16 shrink-0 font-mono text-xs font-semibold tabular-nums text-primary">
                          {subject.code}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                          {subject.name}
                        </span>
                        <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
                          {pct}%
                        </span>
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary transition-opacity duration-150',
                            activeIndex === flatIdx ? 'opacity-100' : 'opacity-0',
                          )}
                        >
                          <Zap aria-hidden className="h-2.5 w-2.5" />
                          Panic
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : matchingSubjects.length > 0 || matchingQuestions.length > 0 ? (
              <div className="divide-y divide-border/60">
                {matchingSubjects.length > 0 && (
                  <div className="p-2">
                    <p className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      Matching Subjects
                    </p>
                    {matchingSubjects.map((subject, idx) => (
                      <button
                        key={subject.code}
                        type="button"
                        role="option"
                        aria-selected={activeIndex === idx}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() =>
                          navigateTo(subjectHref(subject.code), subject.code)
                        }
                        className={cn(
                          'flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors',
                          activeIndex === idx
                            ? 'lo-search-row-active'
                            : 'hover:bg-border/30',
                        )}
                      >
                        <span className="w-16 shrink-0 font-mono text-xs font-semibold tabular-nums text-primary">
                          {subject.code}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                          {subject.name}
                        </span>
                        <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
                          {subject.papers > 0 ? `${subject.topRepeat}/${subject.papers}` : '—'}
                        </span>
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] text-primary transition-opacity duration-150',
                            activeIndex === idx ? 'opacity-100' : 'opacity-0',
                          )}
                        >
                          Panic
                          <ArrowRight aria-hidden className="h-3 w-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {matchingQuestions.length > 0 && (
                  <div className="p-2">
                    <p className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      Top Repeated Questions
                    </p>
                    {matchingQuestions.map((item, idx) => {
                      const flatIdx = matchingSubjects.length + idx
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={activeIndex === flatIdx}
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() =>
                            navigateTo(
                              subjectHref(item.subjectCode),
                              item.subjectCode,
                            )
                          }
                          className={cn(
                            'flex w-full items-start justify-between gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors',
                            activeIndex === flatIdx
                              ? 'lo-search-row-active'
                              : 'hover:bg-border/30',
                          )}
                        >
                          <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                            {item.question}
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5">
                            <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10px] tabular-nums text-primary">
                              Asked {item.askedCount}×
                            </span>
                            <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
                              {item.marks}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="px-4 py-5 text-sm text-muted-foreground">
                No exact match yet — try a subject code like{' '}
                <button
                  type="button"
                  onClick={() => {
                    setQuery('CS-701')
                    inputRef.current?.focus()
                  }}
                  className="font-mono font-medium text-foreground underline underline-offset-4 hover:text-primary"
                >
                  CS-701
                </button>{' '}
                or open{' '}
                <button
                  type="button"
                  onClick={() => navigateTo('/#preview')}
                  className="font-medium text-primary hover:underline"
                >
                  Panic Mode →
                </button>
              </div>
            )}

            {/* Quiet command-palette keyboard hint strip */}
            <div className="flex items-center justify-between border-t border-border/60 px-3.5 py-2 font-mono text-[10px] text-muted-foreground">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="lo-search-kbd rounded border px-1 py-0.5 leading-none">↑</kbd>
                  <kbd className="lo-search-kbd rounded border px-1 py-0.5 leading-none">↓</kbd>
                  <span className="ml-0.5">navigate</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="lo-search-kbd rounded border px-1 py-0.5 leading-none">↵</kbd>
                  <span className="ml-0.5">open</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <kbd className="lo-search-kbd rounded border px-1 py-0.5 leading-none">esc</kbd>
                <span className="ml-0.5">close</span>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
