'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useUnitParam } from '@/hooks/use-unit-param'
import { cn } from '@/lib/utils'

const UNIT_FILTER_ENTRIES = [
  { value: 'all', label: 'All Units (1–5)' },
  { value: 'mst1', label: 'MST-1 (Units 1–2)' },
  { value: 'mst2', label: 'MST-2 (Units 3–4)' },
  { value: '1', label: 'Unit 1' },
  { value: '2', label: 'Unit 2' },
  { value: '3', label: 'Unit 3' },
  { value: '4', label: 'Unit 4' },
  { value: '5', label: 'Unit 5' },
] as const

export interface StudyUnitFilterProps {
  baseSubjectPath: string
}

/**
 * Unit & MST filter tree. On the base Important Questions route it updates the
 * `?unit=` query in place (no RSC round-trip); from other tabs each item is a
 * real crawlable <Link> back to the filtered questions view.
 */
export function StudyUnitFilter({ baseSubjectPath }: StudyUnitFilterProps) {
  const pathname = usePathname()
  const [activeUnitParam, setUnitParam] = useUnitParam()
  const onBaseQuestionsPath = pathname === baseSubjectPath

  return (
    <div>
      <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--world-muted)]">
        {onBaseQuestionsPath ? 'Unit & MST Filter' : 'Jump to Questions'}
      </p>
      <ul className="space-y-1 font-mono text-[13px]">
        {UNIT_FILTER_ENTRIES.map((entry) => {
          const isActive = onBaseQuestionsPath && activeUnitParam === entry.value
          const href =
            entry.value === 'all'
              ? baseSubjectPath
              : `${baseSubjectPath}?unit=${entry.value}`
          return (
            <li key={entry.value}>
              <Link
                href={href}
                scroll={false}
                aria-current={isActive ? 'true' : undefined}
                onClick={(event) => {
                  if (!onBaseQuestionsPath) return
                  event.preventDefault()
                  setUnitParam(entry.value)
                }}
                className={cn(
                  'block rounded-xl border px-3 py-2 transition-colors',
                  isActive
                    ? 'study-pill-active font-semibold'
                    : 'border-transparent text-[var(--world-muted)] hover:bg-[var(--world-elevated)] hover:text-[var(--world-text)]',
                )}
              >
                {entry.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
