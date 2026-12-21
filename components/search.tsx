'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Search as SearchIcon, X, CornerDownLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { searchSubjects, subjectHref, type DemoSubject } from '@/lib/subjects'

interface SearchProps {
  placeholder?: string
  className?: string
  autoFocus?: boolean
  onNavigate?: () => void
}

export function Search({
  placeholder = 'Try CS-701 or Compiler Design',
  className,
  autoFocus = false,
  onNavigate,
}: SearchProps) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const reducedMotion = useReducedMotion()

  const results = useMemo(() => searchSubjects(query), [query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  const go = useCallback(
    (subject?: DemoSubject) => {
      const target = subject
        ? subjectHref(subject.code)
        : `/search?q=${encodeURIComponent(query.trim())}`
      if (!query.trim() && !subject) return
      setIsOpen(false)
      setQuery('')
      onNavigate?.()
      router.push(target)
    },
    [onNavigate, query, router],
  )

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((i) => (i + 1) % results.length)
    } else if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((i) => (i - 1 + results.length) % results.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      go(results[activeIndex])
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      inputRef.current?.blur()
    }
  }

  return (
    <div ref={wrapperRef} className={cn('relative w-full', className)}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          go(results[activeIndex])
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
            onFocus={() => query && setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Search subjects by code or name"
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
        {isOpen && query.trim() && (
          <motion.div
            id="subject-search-results"
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: reducedMotion ? 0 : 0.15 }}
            className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-border bg-surface shadow-soft-lg"
          >
            {results.length ? (
              results.map((subject, index) => (
                <button
                  key={subject.code}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => go(subject)}
                  className={cn(
                    'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors',
                    index === activeIndex ? 'bg-primary/10' : 'hover:bg-border/40',
                  )}
                >
                  <span className="w-16 shrink-0 font-mono text-xs font-semibold text-primary">
                    {subject.code}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {subject.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {subject.branch} · Semester {subject.semester}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full border border-repeat-500/30 bg-repeat-500/10 px-2 py-0.5 font-mono text-[0.65rem] text-repeat-400">
                    {subject.topRepeat}/{subject.papers} papers
                  </span>
                </button>
              ))
            ) : (
              <p className="px-4 py-5 text-sm text-muted-foreground">
                No subject matches “{query.trim()}”. Try a code like{' '}
                <span className="font-mono text-foreground">CS-701</span>.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
