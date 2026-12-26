'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { BRANCHES } from '@/lib/data/study-catalog'
import { cn } from '@/lib/utils'

const STUDY_MATERIAL_LINKS = [
  {
    href: '/rgpv/syllabus',
    title: 'Syllabus',
    description: 'Unit-wise topics & repeat weightage for every subject',
  },
  {
    href: '/rgpv/previous-year-papers',
    title: 'Previous Year Papers',
    description: 'Past RGPV exam papers with solved answers',
  },
  {
    href: '/rgpv/important-questions',
    title: 'Important Questions',
    description: 'Questions that repeat across papers, ranked by marks',
  },
  {
    href: '/rgpv/notes',
    title: 'Notes',
    description: 'One-page revision sheets, formulas & diagrams',
  },
  {
    href: '/panic',
    title: 'Panic Mode',
    description: 'Time-budgeted revision queue for exam eve',
  },
] as const

const SORTED_BRANCHES = [...BRANCHES].sort((a, b) => {
  if (a.id === 'first-year') return 1
  if (b.id === 'first-year') return -1
  return a.shortLabel.localeCompare(b.shortLabel)
})

function cleanBranchName(label: string): string {
  return label.replace(/\s*\([^)]*\)\s*$/, '').trim()
}

/**
 * Crawl-friendly two-column "Browse" mega-dropdown matching the reference layout.
 * Kept mounted in SSR HTML (toggled via opacity/visibility) so crawlers index
 * every branch and descriptive study-material anchor on initial load.
 */
export function NavBrowseMenu() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative flex h-full items-center">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm font-medium transition-colors',
          open
            ? 'border-border bg-surface text-foreground'
            : 'border-transparent text-muted-foreground hover:bg-surface/60 hover:text-foreground',
        )}
      >
        Browse
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'h-3.5 w-3.5 transition-transform duration-150',
            open && 'rotate-180',
          )}
        />
      </button>

      <div
        role="menu"
        aria-label="Browse RGPV branches and study material"
        className={cn(
          'lo-nav-browse-panel absolute left-0 top-[calc(100%-6px)] z-50 grid w-[580px] grid-cols-[1.08fr_0.92fr] overflow-hidden rounded-2xl border transition-all duration-150',
          open
            ? 'visible translate-y-0 opacity-100'
            : 'pointer-events-none invisible -translate-y-1 opacity-0',
        )}
      >
        {/* Left Column: Branches */}
        <div className="p-4 sm:p-5">
          <p className="mb-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Branches
          </p>
          <ul className="space-y-0.5">
            {SORTED_BRANCHES.map((branch) => (
              <li key={branch.id}>
                <Link
                  role="menuitem"
                  href={`/rgpv/${branch.id}`}
                  onClick={() => setOpen(false)}
                  className="group flex items-baseline gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface"
                >
                  <span className="w-11 shrink-0 font-mono text-[11px] font-semibold text-primary">
                    {branch.id === 'first-year' ? 'FY' : branch.shortLabel}
                  </span>
                  <span className="truncate text-[13.5px] text-foreground/90 group-hover:text-foreground">
                    {branch.id === 'first-year'
                      ? 'First Year (Common)'
                      : cleanBranchName(branch.label)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <Link
            role="menuitem"
            href="/rgpv"
            onClick={() => setOpen(false)}
            className="group mt-3 inline-flex items-center gap-1.5 px-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            All branches
            <ArrowRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Right Column: Study Material with SEO/GEO Descriptions */}
        <div className="lo-nav-browse-right border-l border-border p-4 sm:p-5">
          <p className="mb-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Study Material
          </p>
          <ul className="space-y-1">
            {STUDY_MATERIAL_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  role="menuitem"
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-2.5 py-2 transition-colors hover:bg-surface"
                >
                  <span className="block text-[13.5px] font-semibold text-foreground">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                    {item.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center gap-4 border-t border-border pt-3 px-2.5 text-xs font-semibold text-foreground">
            <Link
              role="menuitem"
              href="/rgpv"
              onClick={() => setOpen(false)}
              className="transition-colors hover:text-primary"
            >
              All subjects
            </Link>
            <Link
              role="menuitem"
              href="/about"
              onClick={() => setOpen(false)}
              className="transition-colors hover:text-primary"
            >
              Methodology
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
