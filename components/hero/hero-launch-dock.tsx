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
    href: '/rgpv',
    title: 'Important Qs',
    subtitle: 'Repeat-ranked',
    icon: Sparkles,
  },
  {
    tab: 'pyq',
    href: '/rgpv?tab=pyq',
    title: 'PYQ Papers',
    subtitle: '2019–2025 PDFs',
    icon: FileText,
  },
  {
    tab: 'syllabus',
    href: '/rgpv?tab=syllabus',
    title: 'Syllabus',
    subtitle: '5 units · % tag',
    icon: ListChecks,
  },
  {
    tab: 'revision',
    href: '/rgpv?tab=revision',
    title: 'Revision Notes',
    subtitle: '1-page sheets',
    icon: BookOpen,
  },
]

const SPLIT_DOCK_CSS = `
.sd-shell {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.06) 100%);
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), background 200ms ease, box-shadow 200ms ease;
}
.sd-shell:hover {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.12) 100%);
  box-shadow: 0 14px 28px -10px rgba(0, 0, 0, 0.85);
}
.sd-surface {
  background: linear-gradient(180deg, #1E1B18 0%, #141210 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 14px 32px -10px rgba(0, 0, 0, 0.85);
}
.group\\/card:hover .sd-surface {
  background: linear-gradient(180deg, #25211D 0%, #181513 100%);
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
.sd-title { color: #F5F2EB; }
.sd-subtitle { color: #B2AAA2; }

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
html.light .sd-subtitle { color: var(--lo-body, #57524D); }
`

/**
 * Pure, crawlable 4-card Hero Launch Dock.
 * Real <Link> tags pointing to the open, SEO-indexable /rgpv directory —
 * zero modal popups, zero clutter.
 */
export function HeroLaunchDock({ className }: { className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-3xl text-left', className)}>
      <style>{SPLIT_DOCK_CSS}</style>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {RESOURCE_DOORS.map((door) => {
          const Icon = door.icon
          return (
            <Link
              key={door.tab}
              href={door.href}
              className="sd-shell group/card relative block rounded-xl p-[1px] text-left transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              <span className="sd-surface relative flex h-full w-full flex-col justify-between gap-4 overflow-hidden rounded-[11px] p-3.5 transition-colors duration-200 sm:p-4">
                <span
                  aria-hidden="true"
                  className="sd-microgrid pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
                />

                <span className="relative z-10 flex items-center justify-between">
                  <span className="sd-icon-well flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-200">
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="sd-arrow h-4 w-4 transition-all duration-200 group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5"
                  />
                </span>

                <span className="relative z-10 block space-y-0.5">
                  <span className="sd-title block whitespace-nowrap text-[14.5px] font-medium tracking-[-0.01em] sm:text-[15px]">
                    {door.title}
                  </span>
                  <span className="sd-subtitle block truncate whitespace-nowrap text-xs">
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
