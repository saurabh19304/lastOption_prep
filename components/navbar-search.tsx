'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  Clock,
  Compass,
  Flame,
  Layers,
  Search as SearchIcon,
  X,
  Zap,
} from 'lucide-react'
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

const CMD_CSS = `
.lo-nav-trigger {
  background-color: rgba(245, 242, 235, 0.04);
  border-color: rgba(245, 242, 235, 0.10);
  color: #A6A09A;
}
.lo-nav-trigger:hover {
  background-color: rgba(245, 242, 235, 0.06);
  border-color: rgba(255, 90, 54, 0.38);
  color: #F5F2EB;
}
.lo-nav-trigger:hover .lo-nav-trigger-icon {
  color: #FF5A36;
}
.lo-nav-kbd {
  border-color: rgba(245, 242, 235, 0.14);
  background-color: rgba(245, 242, 235, 0.05);
  color: #8C857E;
}
.lo-cmd-backdrop {
  background-color: rgba(7, 6, 5, 0.70);
}
.lo-cmd-panel {
  background-color: #141210;
  border-color: rgba(245, 242, 235, 0.12);
  box-shadow: 0 32px 80px -20px rgba(0, 0, 0, 0.85);
}
.lo-cmd-rim {
  background: linear-gradient(90deg, transparent 0%, rgba(255, 90, 54, 0.65) 50%, transparent 100%);
}
.lo-cmd-row-active {
  background-color: rgba(245, 242, 235, 0.055);
}
.lo-cmd-bar {
  background-color: #FF5A36;
}
.lo-cmd-divider {
  border-color: rgba(245, 242, 235, 0.08);
}

html.light .lo-nav-trigger {
  background-color: var(--lo-surface, #F2EDE6);
  border-color: var(--lo-border, rgba(24, 22, 21, 0.09));
  color: var(--lo-muted, #6B645D);
}
html.light .lo-nav-trigger:hover {
  background-color: var(--lo-elevated, #FFFFFF);
  border-color: rgba(232, 74, 39, 0.38);
  color: var(--lo-ink, #181615);
  box-shadow: var(--lo-shadow-paper, 0 10px 30px -10px rgba(24, 22, 21, 0.10));
}
html.light .lo-nav-trigger:hover .lo-nav-trigger-icon {
  color: #E84A27;
}
html.light .lo-nav-kbd {
  border-color: var(--lo-border-strong, rgba(24, 22, 21, 0.16));
  background-color: var(--lo-elevated, #FFFFFF);
  color: var(--lo-muted, #6B645D);
}
html.light .lo-cmd-backdrop {
  background-color: rgba(28, 25, 23, 0.30);
}
html.light .lo-cmd-panel {
  background-color: var(--lo-elevated, #FFFFFF);
  border-color: var(--lo-border-strong, rgba(24, 22, 21, 0.16));
  box-shadow: var(--lo-shadow-paper, 0 10px 30px -10px rgba(24, 22, 21, 0.16));
}
html.light .lo-cmd-rim {
  background: linear-gradient(90deg, transparent 0%, rgba(232, 74, 39, 0.55) 50%, transparent 100%);
}
html.light .lo-cmd-row-active {
  background-color: var(--lo-surface, #F2EDE6);
}
html.light .lo-cmd-bar {
  background-color: #E84A27;
}
html.light .lo-cmd-divider {
  border-color: var(--lo-border, rgba(24, 22, 21, 0.09));
}
`

const QUICK_ACTIONS = [
  {
    id: 'qa-method',
    label: 'How repeat counts work',
    href: '/#method',
    icon: Layers,
  },
  {
    id: 'qa-branches',
    label: 'Browse branches',
    href: '/#branches',
    icon: Compass,
  },
  {
    id: 'qa-features',
    label: 'Explore all features',
    href: '/#features',
    icon: Zap,
  },
] as const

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

type PaletteEntry =
  | { kind: 'subject'; key: string; subject: DemoSubject; href: string }
  | { kind: 'question'; key: string; subjectCode: string; href: string }
  | { kind: 'action'; key: string; href: string }

export function NavbarSearch() {
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [recentSubjects, setRecentSubjects] = useState<DemoSubject[]>([])
  const desktopTriggerRef = useRef<HTMLButtonElement>(null)
  const mobileTriggerRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([])
  const router = useRouter()
  const reducedMotion = Boolean(useReducedMotion())

  const trimmed = query.trim()
  const matchingSubjects = useMemo(() => searchSubjects(query), [query])
  const matchingQuestions = useMemo(() => searchQuestions(query), [query])

  const entries = useMemo<PaletteEntry[]>(() => {
    if (!trimmed) {
      return [
        ...recentSubjects.map((subject) => ({
          kind: 'subject' as const,
          key: `rec-${subject.code}`,
          subject,
          href: subjectHref(subject.code),
        })),
        ...popularSubjects.map((subject) => ({
          kind: 'subject' as const,
          key: `pop-${subject.code}`,
          subject,
          href: subjectHref(subject.code),
        })),
        ...QUICK_ACTIONS.map((action) => ({
          kind: 'action' as const,
          key: action.id,
          href: action.href,
        })),
      ]
    }
    return [
      ...matchingSubjects.map((subject) => ({
        kind: 'subject' as const,
        key: `sub-${subject.code}`,
        subject,
        href: subjectHref(subject.code),
      })),
      ...matchingQuestions.map((q) => ({
        kind: 'question' as const,
        key: q.id,
        subjectCode: q.subjectCode,
        href: subjectHref(q.subjectCode),
      })),
    ]
  }, [matchingQuestions, matchingSubjects, recentSubjects, trimmed])

  const closePalette = useCallback(() => {
    setOpen(false)
    setQuery('')
    window.setTimeout(() => {
      if (window.matchMedia('(min-width: 1024px)').matches) {
        desktopTriggerRef.current?.focus()
      } else {
        mobileTriggerRef.current?.focus()
      }
    }, 0)
  }, [])

  const openPalette = useCallback(() => {
    setRecentSubjects(readRecentSubjects())
    setActiveIndex(0)
    setOpen(true)
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  // Single global keyboard listener (`/` and `Cmd/Ctrl+K`) + custom open event
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        Boolean(target?.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((prev) => {
          if (!prev) {
            setRecentSubjects(readRecentSubjects())
            setActiveIndex(0)
          } else {
            setQuery('')
          }
          return !prev
        })
        return
      }

      if (event.key === '/' && !typing && !open) {
        event.preventDefault()
        openPalette()
        return
      }

      if (event.key === 'Escape' && open) {
        event.preventDefault()
        closePalette()
      }
    }

    const onExternalOpen = () => openPalette()

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('lastoption-open-search', onExternalOpen)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('lastoption-open-search', onExternalOpen)
    }
  }, [closePalette, open, openPalette])

  // Lock body scroll while open
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  // Focus input on open & reset active row on query change
  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  // Keep active row visible when navigating via keyboard
  useEffect(() => {
    if (open) {
      rowRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex, open])

  const selectEntry = useCallback(
    (entry: PaletteEntry) => {
      if (entry.kind === 'subject') {
        saveRecentSubject(entry.subject.code)
      } else if (entry.kind === 'question') {
        saveRecentSubject(entry.subjectCode)
      }
      setOpen(false)
      setQuery('')
      router.push(entry.href)
    },
    [router],
  )

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && entries.length) {
      event.preventDefault()
      setActiveIndex((i) => (i + 1) % entries.length)
    } else if (event.key === 'ArrowUp' && entries.length) {
      event.preventDefault()
      setActiveIndex((i) => (i - 1 + entries.length) % entries.length)
    } else if (event.key === 'Enter' && entries[activeIndex]) {
      event.preventDefault()
      selectEntry(entries[activeIndex])
    }
  }

  return (
    <>
      <style>{CMD_CSS}</style>

      {/* Desktop trigger */}
      <button
        ref={desktopTriggerRef}
        type="button"
        onClick={openPalette}
        aria-label="Search subjects"
        className="lo-nav-trigger hidden h-9 w-[196px] shrink-0 items-center justify-between gap-2 rounded-xl border px-3 text-sm transition-colors duration-200 lg:inline-flex xl:w-[224px]"
      >
        <span className="flex min-w-0 items-center gap-2">
          <SearchIcon
            aria-hidden="true"
            className="lo-nav-trigger-icon h-3.5 w-3.5 shrink-0 transition-colors duration-200"
          />
          <span className="truncate text-[13px]">Search subjects...</span>
        </span>
        <kbd className="lo-nav-kbd shrink-0 rounded border px-1.5 py-0.5 font-mono text-[11px] leading-none">
          /
        </kbd>
      </button>

      {/* Tablet / Mobile circular icon trigger */}
      <button
        ref={mobileTriggerRef}
        type="button"
        onClick={openPalette}
        aria-label="Search subjects"
        className="lo-nav-trigger inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 lg:hidden"
      >
        <SearchIcon
          aria-hidden="true"
          className="lo-nav-trigger-icon h-4 w-4 transition-colors duration-200"
        />
      </button>

      {/* Portal Command Search Palette */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div
                className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]"
                role="dialog"
                aria-modal="true"
                aria-label="Command search"
              >
                {/* Backdrop */}
                <motion.div
                  aria-hidden="true"
                  onClick={closePalette}
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.16 }}
                  className="lo-cmd-backdrop fixed inset-0 backdrop-blur-sm"
                />

                {/* Modal shell */}
                <motion.div
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, scale: 0.98, y: -8 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, scale: 0.98, y: -8 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.18,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="lo-cmd-panel relative z-10 w-[calc(100vw-2rem)] max-w-xl overflow-hidden rounded-2xl border"
                >
                  {/* Subtle Desk Lamp top rim light */}
                  <span
                    aria-hidden="true"
                    className="lo-cmd-rim pointer-events-none absolute inset-x-8 top-0 h-px"
                  />

                  {/* Search Input Header */}
                  <div className="lo-cmd-divider flex h-[54px] items-center gap-3 border-b px-4">
                    <SearchIcon
                      aria-hidden="true"
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        trimmed ? 'text-primary' : 'text-muted-foreground',
                      )}
                    />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={handleInputKeyDown}
                      placeholder="Search subject code, topic, PYQ, or important question..."
                      role="combobox"
                      aria-expanded={open}
                      aria-controls="cmd-search-listbox"
                      aria-autocomplete="list"
                      className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/80"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('')
                          inputRef.current?.focus()
                        }}
                        aria-label="Clear search"
                        className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                    <kbd className="lo-nav-kbd shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] leading-none">
                      ESC
                    </kbd>
                  </div>

                  {/* Results Body */}
                  <div
                    id="cmd-search-listbox"
                    role="listbox"
                    className="max-h-[60vh] overflow-y-auto p-2"
                  >
                    {!trimmed ? (
                      <div className="space-y-2">
                        {recentSubjects.length > 0 && (
                          <div>
                            <p className="flex items-center gap-1.5 px-2.5 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                              <Clock aria-hidden="true" className="h-3 w-3" />
                              Recent
                            </p>
                            {recentSubjects.map((subject, idx) => {
                              const isActive = activeIndex === idx
                              return (
                                <button
                                  key={`rec-${subject.code}`}
                                  ref={(el) => {
                                    rowRefs.current[idx] = el
                                  }}
                                  type="button"
                                  role="option"
                                  aria-selected={isActive}
                                  onMouseEnter={() => setActiveIndex(idx)}
                                  onClick={() =>
                                    selectEntry({
                                      kind: 'subject',
                                      key: `rec-${subject.code}`,
                                      subject,
                                      href: subjectHref(subject.code),
                                    })
                                  }
                                  className={cn(
                                    'relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                                    isActive && 'lo-cmd-row-active',
                                  )}
                                >
                                  {isActive && (
                                    <span
                                      aria-hidden="true"
                                      className="lo-cmd-bar absolute inset-y-2 left-0 w-[2px] rounded-full"
                                    />
                                  )}
                                  <span className="w-16 shrink-0 font-mono text-xs font-semibold tabular-nums text-primary">
                                    {subject.code}
                                  </span>
                                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                                    {subject.name}
                                  </span>
                                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                                    {subject.topRepeat}/{subject.papers}
                                  </span>
                                </button>
                              )
                            })}
                          </div>
                        )}

                        <div>
                          <p className="flex items-center gap-1.5 px-2.5 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                            <Flame aria-hidden="true" className="h-3 w-3 text-primary" />
                            Popular Subjects
                          </p>
                          {popularSubjects.map((subject, idx) => {
                            const flatIdx = recentSubjects.length + idx
                            const isActive = activeIndex === flatIdx
                            return (
                              <button
                                key={`pop-${subject.code}`}
                                ref={(el) => {
                                  rowRefs.current[flatIdx] = el
                                }}
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                onMouseEnter={() => setActiveIndex(flatIdx)}
                                onClick={() =>
                                  selectEntry({
                                    kind: 'subject',
                                    key: `pop-${subject.code}`,
                                    subject,
                                    href: subjectHref(subject.code),
                                  })
                                }
                                className={cn(
                                  'relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                                  isActive && 'lo-cmd-row-active',
                                )}
                              >
                                {isActive && (
                                  <span
                                    aria-hidden="true"
                                    className="lo-cmd-bar absolute inset-y-2 left-0 w-[2px] rounded-full"
                                  />
                                )}
                                <span className="w-16 shrink-0 font-mono text-xs font-semibold tabular-nums text-primary">
                                  {subject.code}
                                </span>
                                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                                  {subject.name}
                                </span>
                                <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
                                  {subject.topRepeat}/{subject.papers} papers
                                </span>
                                <span
                                  className={cn(
                                    'inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] text-primary transition-opacity duration-150',
                                    isActive ? 'opacity-100' : 'opacity-0',
                                  )}
                                >
                                  Panic
                                  <ArrowRight aria-hidden="true" className="h-3 w-3" />
                                </span>
                              </button>
                            )
                          })}
                        </div>

                        <div>
                          <p className="px-2.5 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                            Quick Actions
                          </p>
                          {QUICK_ACTIONS.map((action, idx) => {
                            const flatIdx =
                              recentSubjects.length + popularSubjects.length + idx
                            const isActive = activeIndex === flatIdx
                            const Icon = action.icon
                            return (
                              <button
                                key={action.id}
                                ref={(el) => {
                                  rowRefs.current[flatIdx] = el
                                }}
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                onMouseEnter={() => setActiveIndex(flatIdx)}
                                onClick={() =>
                                  selectEntry({
                                    kind: 'action',
                                    key: action.id,
                                    href: action.href,
                                  })
                                }
                                className={cn(
                                  'relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-muted-foreground transition-colors',
                                  isActive && 'lo-cmd-row-active text-foreground',
                                )}
                              >
                                {isActive && (
                                  <span
                                    aria-hidden="true"
                                    className="lo-cmd-bar absolute inset-y-2 left-0 w-[2px] rounded-full"
                                  />
                                )}
                                <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                                <span className="flex-1 truncate">{action.label}</span>
                                <ArrowRight
                                  aria-hidden="true"
                                  className={cn(
                                    'h-3.5 w-3.5 shrink-0 transition-opacity',
                                    isActive ? 'opacity-100 text-primary' : 'opacity-0',
                                  )}
                                />
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ) : matchingSubjects.length > 0 ||
                      matchingQuestions.length > 0 ? (
                      <div className="space-y-2">
                        {matchingSubjects.length > 0 && (
                          <div>
                            <p className="px-2.5 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                              Subjects
                            </p>
                            {matchingSubjects.map((subject, idx) => {
                              const isActive = activeIndex === idx
                              return (
                                <button
                                  key={`sub-${subject.code}`}
                                  ref={(el) => {
                                    rowRefs.current[idx] = el
                                  }}
                                  type="button"
                                  role="option"
                                  aria-selected={isActive}
                                  onMouseEnter={() => setActiveIndex(idx)}
                                  onClick={() =>
                                    selectEntry({
                                      kind: 'subject',
                                      key: `sub-${subject.code}`,
                                      subject,
                                      href: subjectHref(subject.code),
                                    })
                                  }
                                  className={cn(
                                    'relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                                    isActive && 'lo-cmd-row-active',
                                  )}
                                >
                                  {isActive && (
                                    <span
                                      aria-hidden="true"
                                      className="lo-cmd-bar absolute inset-y-2 left-0 w-[2px] rounded-full"
                                    />
                                  )}
                                  <span className="w-16 shrink-0 font-mono text-xs font-semibold tabular-nums text-primary">
                                    {subject.code}
                                  </span>
                                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                                    {subject.name}
                                  </span>
                                  <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
                                    {subject.topRepeat}/{subject.papers}
                                  </span>
                                  <span
                                    className={cn(
                                      'inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] text-primary transition-opacity duration-150',
                                      isActive ? 'opacity-100' : 'opacity-0',
                                    )}
                                  >
                                    Panic
                                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                                  </span>
                                </button>
                              )
                            })}
                          </div>
                        )}

                        {matchingQuestions.length > 0 && (
                          <div>
                            <p className="px-2.5 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                              Top Repeated Questions
                            </p>
                            {matchingQuestions.map((item, idx) => {
                              const flatIdx = matchingSubjects.length + idx
                              const isActive = activeIndex === flatIdx
                              return (
                                <button
                                  key={item.id}
                                  ref={(el) => {
                                    rowRefs.current[flatIdx] = el
                                  }}
                                  type="button"
                                  role="option"
                                  aria-selected={isActive}
                                  onMouseEnter={() => setActiveIndex(flatIdx)}
                                  onClick={() =>
                                    selectEntry({
                                      kind: 'question',
                                      key: item.id,
                                      subjectCode: item.subjectCode,
                                      href: subjectHref(item.subjectCode),
                                    })
                                  }
                                  className={cn(
                                    'relative flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                                    isActive && 'lo-cmd-row-active',
                                  )}
                                >
                                  {isActive && (
                                    <span
                                      aria-hidden="true"
                                      className="lo-cmd-bar absolute inset-y-2 left-0 w-[2px] rounded-full"
                                    />
                                  )}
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
                      <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                        No exact match for &ldquo;{trimmed}&rdquo; — try a subject code
                        like{' '}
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
                        or{' '}
                        <button
                          type="button"
                          onClick={() =>
                            selectEntry({
                              kind: 'action',
                              key: 'zero-preview',
                              href: '/#preview',
                            })
                          }
                          className="font-medium text-primary hover:underline"
                        >
                          launch preview →
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Quiet Footer Hint Bar */}
                  <div className="lo-cmd-divider hidden items-center justify-between border-t px-4 py-2.5 font-mono text-[11px] text-muted-foreground sm:flex">
                    <span>↑↓ navigate · ↵ open · esc close</span>
                    <span>Zero login · Official papers</span>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  )
}
