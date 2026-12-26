'use client'

import Link from 'next/link'
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  ListChecks,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { StudyTab } from '@/lib/data/study-catalog'

const RESOURCE_DOORS: readonly {
  tab: StudyTab
  href: string
  title: string
  subtitle: string
  icon: typeof Sparkles
}[] = [
  {
    tab: 'questions',
    href: '/rgpv/important-questions',
    title: 'Important Qs',
    subtitle: 'Repeat-ranked',
    icon: Sparkles,
  },
  {
    tab: 'pyq',
    href: '/rgpv/previous-year-papers',
    title: 'PYQ Papers',
    subtitle: '2022–2024 PDFs',
    icon: FileText,
  },
  {
    tab: 'syllabus',
    href: '/rgpv/syllabus',
    title: 'Syllabus',
    subtitle: '5 units · % tag',
    icon: ListChecks,
  },
  {
    tab: 'revision',
    href: '/rgpv/notes',
    title: 'Revision Notes',
    subtitle: '1-page sheets',
    icon: BookOpen,
  },
]

const SPLIT_DOCK_CSS = `
.sd-shell {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.20) 0%, rgba(255, 255, 255, 0.08) 100%);
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), background 200ms ease, box-shadow 200ms ease;
}
.sd-shell:hover {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.14) 100%);
  box-shadow: 0 18px 34px -12px rgba(0, 0, 0, 0.88);
}
.sd-surface {
  background: linear-gradient(180deg, #24201C 0%, #161311 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 16px 36px -12px rgba(0, 0, 0, 0.86);
}
.group\\/card:hover .sd-surface {
  background: linear-gradient(180deg, #2C2722 0%, #1A1714 100%);
}
.sd-microgrid {
  background-image: radial-gradient(circle at 1px 1px, rgba(245, 242, 235, 0.07) 1px, transparent 0);
  background-size: 16px 16px;
  mask-image: radial-gradient(120px circle at 92% 12%, black, transparent 78%);
  -webkit-mask-image: radial-gradient(120px circle at 92% 12%, black, transparent 78%);
}
.sd-icon-well {
  background: linear-gradient(180deg, rgba(255, 90, 54, 0.22) 0%, rgba(255, 90, 54, 0.08) 100%);
  border-color: rgba(255, 90, 54, 0.35);
  box-shadow: inset 0 1px 0 rgba(255, 150, 115, 0.25);
  color: #FF5A36;
}
.group\\/card:hover .sd-icon-well {
  background: linear-gradient(180deg, rgba(255, 90, 54, 0.28) 0%, rgba(255, 90, 54, 0.12) 100%);
  border-color: rgba(255, 90, 54, 0.48);
}
.sd-arrow { color: #A8A098; }
.group\\/card:hover .sd-arrow { color: #FF5A36; }
.sd-title { color: #F7F4EE; }
.sd-subtitle { color: #C2BBB3; }

html.light .sd-shell {
  background: rgba(28, 25, 23, 0.10);
}
html.light .sd-shell:hover {
  background: rgba(28, 25, 23, 0.22);
  box-shadow: 0 10px 24px -12px rgba(24, 22, 21, 0.14);
}
html.light .sd-surface {
  background: var(--lo-elevated, #FFFFFF);
  box-shadow: var(--lo-shadow-paper, 0 10px 30px -10px rgba(24, 22, 21, 0.10));
}
html.light .group\\/card:hover .sd-surface {
  background: #FFFDFB;
}
html.light .sd-microgrid {
  background-image: radial-gradient(circle at 1px 1px, rgba(28, 25, 23, 0.06) 1px, transparent 0);
}
html.light .sd-icon-well {
  background: rgba(232, 74, 39, 0.08);
  border-color: rgba(232, 74, 39, 0.22);
  box-shadow: none;
  color: #D13D1C;
}
html.light .group\\/card:hover .sd-icon-well {
  background: rgba(232, 74, 39, 0.14);
  border-color: rgba(232, 74, 39, 0.38);
}
html.light .sd-arrow { color: #78716C; }
html.light .group\\/card:hover .sd-arrow { color: #D13D1C; }
html.light .sd-title { color: var(--lo-ink, #181615); }
html.light .sd-subtitle { color: #4A4540; }
`

/**
 * Pure, crawlable 4-card Hero Launch Dock.
 * Real <Link> tags pointing to the open, SEO-indexable /rgpv directory —
 * zero modal popups, zero clutter.
 */
export function HeroLaunchDock({ className }: { className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-4xl text-left', className)}>
      <style>{SPLIT_DOCK_CSS}</style>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
        {RESOURCE_DOORS.map((door) => {
          const Icon = door.icon
          return (
            <Link
              key={door.tab}
              href={door.href}
              className="sd-shell group/card relative block rounded-2xl p-[1px] text-left transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              <span className="sd-surface relative flex h-full w-full flex-col justify-between gap-6 overflow-hidden rounded-[15px] p-4 transition-colors duration-200 sm:p-5">
                <span
                  aria-hidden="true"
                  className="sd-microgrid pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
                />

                <span className="relative z-10 flex items-center justify-between">
                  <span className="sd-icon-well flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-200">
                    <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="sd-arrow h-4 w-4 transition-all duration-200 group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5"
                  />
                </span>

                <span className="relative z-10 block space-y-1">
                  <span className="sd-title block whitespace-nowrap text-[15.5px] font-semibold tracking-[-0.015em] sm:text-[17px]">
                    {door.title}
                  </span>
                  <span className="sd-subtitle block truncate whitespace-nowrap text-[12.5px] sm:text-[13px]">
                    {door.subtitle}
                  </span>
                </span>
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
