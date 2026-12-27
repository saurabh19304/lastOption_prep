'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { StudyTab } from '@/lib/data/study-catalog'

const RESOURCE_DOORS: readonly {
  index: string
  tab: StudyTab
  href: string
  title: string
  subtitle: string
}[] = [
  {
    index: '01',
    tab: 'questions',
    href: '/rgpv/important-questions',
    title: 'Important Qs',
    subtitle: 'Repeat-ranked 7m · 14m',
  },
  {
    index: '02',
    tab: 'pyq',
    href: '/rgpv/previous-year-papers',
    title: 'PYQ Papers',
    subtitle: '2022–2024 solved PDFs',
  },
  {
    index: '03',
    tab: 'syllabus',
    href: '/rgpv/syllabus',
    title: 'Syllabus',
    subtitle: '5 units · marks weightage',
  },
  {
    index: '04',
    tab: 'revision',
    href: '/rgpv/notes',
    title: 'Revision Notes',
    subtitle: '1-page printable sheets',
  },
]

/**
 * Card-free editorial hairline index list for the Hero split layout.
 * Zero floating boxes — pure typography, 1px rules, and real crawlable <Link>s.
 */
export function HeroLaunchDock({ className }: { className?: string }) {
  return (
    <nav aria-label="Study resources" className={cn('w-full text-left', className)}>
      <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        <span>Study Desk</span>
        <span>4 Sections</span>
      </div>

      <ul className="divide-y divide-border border-y border-border">
        {RESOURCE_DOORS.map((door) => (
          <li key={door.tab}>
            <Link
              href={door.href}
              className="group relative flex items-center justify-between gap-4 py-4 pl-3 pr-1 transition-colors duration-150 hover:bg-surface/35 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary sm:py-5"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-2 left-0 w-[2px] origin-center scale-y-0 rounded-full bg-primary transition-transform duration-150 group-hover:scale-y-100"
              />

              <span className="flex min-w-0 items-center gap-4 sm:gap-5">
                <span className="w-10 shrink-0 font-editorial text-3xl italic leading-none text-muted-foreground/60 transition-colors duration-150 group-hover:text-primary sm:w-11 sm:text-[34px]">
                  {door.index}
                </span>
                <span className="min-w-0">
                  <span className="block text-[17.5px] font-semibold tracking-[-0.015em] text-foreground transition-colors duration-150 group-hover:text-primary sm:text-[19px]">
                    {door.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted-foreground sm:text-[13.5px]">
                    {door.subtitle}
                  </span>
                </span>
              </span>

              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground transition-all duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
