'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Clock,
  Flame,
  Search as SearchIcon,
  X,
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
import { searchSubjectsLive } from '@/lib/api/public-client'
import type { ApiSubjectListItem } from '@/lib/api/backend-types'

const RECENT_KEY = 'lastoption_recent_subjects'

const INLINE_SEARCH_CSS = `
.lo-inline-search {
  background-color: rgba(245, 242, 235, 0.045);
  border-color: rgba(245, 242, 235, 0.11);
  color: #F5F2EB;
}
.lo-inline-search:focus-within {
  background-color: rgba(245, 242, 235, 0.07);
  border-color: rgba(255, 90, 54, 0.48);
}
.lo-inline-kbd {
  border-color: rgba(245, 242, 235, 0.14);
  background-color: rgba(245, 242, 235, 0.05);
  color: #9A928A;
}
.lo-inline-drop {
  background-color: #141210;
  border-color: rgba(245, 242, 235, 0.12);
  box-shadow: 0 24px 60px -16px rgba(0, 0, 0, 0.85);
}
.lo-inline-row-active {
  background-color: rgba(245, 242, 235, 0.06);
}
html.light .lo-inline-search {
  background-color: var(--lo-surface, #F2EDE6);
  border-color: var(--lo-border, rgba(24, 22, 21, 0.10));
  color: var(--lo-ink, #181615);
}
html.light .lo-inline-search:focus-within {
  background-color: #FFFFFF;
  border-color: rgba(232, 74, 39, 0.45);
  box-shadow: 0 6px 20px -10px rgba(24, 22, 21, 0.14);
}
html.light .lo-inline-kbd {
  border-color: var(--lo-border-strong, rgba(24, 22, 21, 0.16));
  background-color: #FFFFFF;
  color: var(--lo-muted, #6B645D);
}
html.light .lo-inline-drop {
  background-color: #FFFFFF;
  border-color: rgba(24, 22, 21, 0.12);
  box-shadow: 0 20px 50px -16px rgba(24, 22, 21, 0.16);
}
html.light .lo-inline-row-active {
  background-color: var(--lo-surface, #F2EDE6);
}
`

interface ResultRow {
  key: string
  href: string
  subjectCode?: string
  primary: string
  secondary?: string
  meta?: string
  group: 'recent' | 'popular' | 'subjects' | 'questions'
}

function readRecentCodes(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string').slice(0, 3)
      : []
  } catch {
    return []
  }
}

function saveRecentCode(code: string) {
  try {
    const prev = readRecentCodes().filter((item) => item !== code)
    window.localStorage.setItem(
      RECENT_KEY,
      JSON.stringify([code, ...prev].slice(0, 3)),
    )
  } catch {
    // Ignore storage errors
  }
}

/**
 * Inline navbar search input with an anchored live dropdown (no modal popup,
 * no dimmed backdrop). Pressing `/` or `⌘K`/`Ctrl+K` focuses directly.
 */
export function NavbarSearch() {
  const router = useRouter()
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [recentCodes, setRecentCodes] = useState<string[]>([])
  const [liveSubjects, setLiveSubjects] = useState<ApiSubjectListItem[] | null>(null)

  useEffect(() => {
    setRecentCodes(readRecentCodes())
  }, [])

  // Debounced live backend search (gracefully falls back to local catalog when offline)
  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setLiveSubjects(null)
      return
    }
    let cancelled = false
    const timer = window.setTimeout(async () => {
      const res = await searchSubjectsLive(trimmed)
      if (!cancelled) {
        setLiveSubjects(res ? res.results : null)
      }
    }, 200)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query])

  // Global keyboard shortcuts: `/` and `⌘K` / `Ctrl+K`
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
        return
      }

      if (event.key === '/' && !isEditable && !event.metaKey && !event.ctrlKey) {
        event.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }

    const onOpenEvent = () => {
      if (window.innerWidth < 1024) {
        router.push('/search')
        return
      }
      inputRef.current?.focus()
      setOpen(true)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('lastoption-open-search', onOpenEvent)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('lastoption-open-search', onOpenEvent)
    }
  }, [router])

  // Outside click closes dropdown cleanly
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])

  const rows = useMemo<ResultRow[]>(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      const recent: ResultRow[] = recentCodes
        .map((code) => demoSubjects.find((s) => s.code === code))
        .filter((s): s is DemoSubject => Boolean(s))
        .slice(0, 2)
        .map((s) => ({
          key: `recent-${s.code}`,
          href: subjectHref(s.code),
          subjectCode: s.code,
          primary: s.name,
          meta: `${s.topRepeat}/${s.papers}`,
          group: 'recent' as const,
        }))

      const popular: ResultRow[] = popularSubjects.slice(0, 4).map((s) => ({
        key: `pop-${s.code}`,
        href: subjectHref(s.code),
        subjectCode: s.code,
        primary: s.name,
        meta: `${s.topRepeat}/${s.papers}`,
        group: 'popular' as const,
      }))

      return [...recent, ...popular]
    }

    const subjectMatches: ResultRow[] =
      liveSubjects && liveSubjects.length > 0
        ? liveSubjects.slice(0, 5).map((s) => ({
            key: `live-${s.slug}`,
            href: `/rgpv/${s.canonicalBranchSlug}/sem-${s.canonicalSemester}/${s.slug}`,
            subjectCode: s.code,
            primary: s.title,
            meta: `${s.canonicalBranchSlug.toUpperCase()} · Sem ${s.canonicalSemester}`,
            group: 'subjects' as const,
          }))
        : searchSubjects(trimmed, 5).map((s) => ({
            key: `sub-${s.code}`,
            href: subjectHref(s.code),
            subjectCode: s.code,
            primary: s.name,
            meta: `${s.branch} · Sem ${s.semester}`,
            group: 'subjects' as const,
          }))

    const questionMatches: ResultRow[] = searchQuestions(trimmed, 3).map((q) => ({
      key: `q-${q.id}`,
      href: subjectHref(q.subjectCode),
      subjectCode: q.subjectCode,
      primary: q.question,
      meta: `Asked ${q.askedCount}× · ${q.marks}`,
      group: 'questions' as const,
    }))

    return [...subjectMatches, ...questionMatches]
  }, [query, recentCodes, liveSubjects])

  useEffect(() => {
    setActiveIndex(0)
  }, [query, open])

  const navigate = useCallback(
    (row: ResultRow) => {
      if (row.subjectCode) {
        saveRecentCode(row.subjectCode)
        setRecentCodes(readRecentCodes())
      }
      setOpen(false)
      setQuery('')
      inputRef.current?.blur()
      router.push(row.href)
    },
    [router],
  )

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
      return
    }
    if (!open) setOpen(true)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (rows.length ? (prev + 1) % rows.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) =>
        rows.length ? (prev - 1 + rows.length) % rows.length : 0,
      )
    } else if (event.key === 'Enter') {
      const selected = rows[activeIndex]
      if (selected) {
        event.preventDefault()
        navigate(selected)
      } else if (query.trim()) {
        event.preventDefault()
        setOpen(false)
        router.push(`/search?q=${encodeURIComponent(query.trim())}`)
      }
    }
  }

  const groupLabel = (group: ResultRow['group']) => {
    if (group === 'recent') return 'Recent'
    if (group === 'popular') return 'Popular subjects'
    if (group === 'subjects') return 'Subjects'
    return 'Repeated questions'
  }

  return (
    <div ref={rootRef} className="relative">
      <style>{INLINE_SEARCH_CSS}</style>

      {/* Mobile / Tablet: direct icon button to /search (no popup) */}
      <button
        type="button"
        onClick={() => router.push('/search')}
        aria-label="Search subjects"
        className="lo-inline-search inline-flex h-9 w-9 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:text-foreground lg:hidden"
      >
        <SearchIcon aria-hidden="true" className="h-4 w-4" />
      </button>

      {/* Desktop: clean inline input with anchored dropdown */}
      <div className="lo-inline-search hidden h-9 w-[210px] items-center gap-2 rounded-xl border px-3 transition-colors duration-150 lg:flex">
        <SearchIcon
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls="lo-navbar-search-listbox"
          aria-autocomplete="list"
          aria-label="Search subjects or questions"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search subjects..."
          className="w-full bg-transparent text-[13px] text-inherit placeholder:text-muted-foreground focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            aria-label="Clear search"
            className="text-muted-foreground hover:text-foreground"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="lo-inline-kbd shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] leading-none">
            /
          </kbd>
        )}
      </div>

      {/* Anchored live dropdown directly under input (no backdrop, no modal) */}
      {open ? (
        <div
          id="lo-navbar-search-listbox"
          role="listbox"
          className="lo-inline-drop absolute right-0 top-[calc(100%+8px)] z-50 hidden w-[360px] overflow-hidden rounded-2xl border p-2 lg:block"
        >
          {rows.length === 0 ? (
            <div className="px-3 py-5 text-center text-xs text-muted-foreground">
              No exact match for &ldquo;{query}&rdquo;. Press Enter to see all
              results.
            </div>
          ) : (
            <div className="max-h-[380px] overflow-y-auto">
              {rows.map((row, idx) => {
                const prevGroup = idx > 0 ? rows[idx - 1].group : null
                const showHeader = row.group !== prevGroup
                const isActive = idx === activeIndex
                return (
                  <div key={row.key}>
                    {showHeader ? (
                      <p className="flex items-center gap-1.5 px-2.5 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        {row.group === 'recent' ? (
                          <Clock aria-hidden="true" className="h-3 w-3" />
                        ) : row.group === 'popular' ? (
                          <Flame aria-hidden="true" className="h-3 w-3" />
                        ) : null}
                        {groupLabel(row.group)}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigate(row)}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors',
                        isActive && 'lo-inline-row-active',
                      )}
                    >
                      {row.subjectCode ? (
                        <span className="w-14 shrink-0 font-mono text-[11px] font-semibold text-primary">
                          {row.subjectCode}
                        </span>
                      ) : null}
                      <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">
                        {row.primary}
                      </span>
                      {row.meta ? (
                        <span className="shrink-0 font-mono text-[10.5px] tabular-nums text-muted-foreground">
                          {row.meta}
                        </span>
                      ) : null}
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          {query.trim() ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                router.push(`/search?q=${encodeURIComponent(query.trim())}`)
              }}
              className="mt-1 flex w-full items-center justify-between border-t border-border px-2.5 py-2 font-mono text-[11px] text-primary transition-opacity hover:opacity-80"
            >
              <span>See all results for &ldquo;{query.trim()}&rdquo;</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
