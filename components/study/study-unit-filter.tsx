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
  questionCountByUnit?: readonly number[]
}

function countForEntry(
  value: string,
  counts: readonly number[] | undefined,
): number | null {
  if (!counts) return null
  if (value === 'all') return counts.reduce((sum, n) => sum + n, 0)
  if (value === 'mst1') return (counts[0] ?? 0) + (counts[1] ?? 0)
  if (value === 'mst2') return (counts[2] ?? 0) + (counts[3] ?? 0)
  const idx = Number(value) - 1
  return Number.isInteger(idx) && idx >= 0 ? (counts[idx] ?? 0) : 0
}

/**
 * Unit & MST filter tree for the Important Questions view. Updates `?unit=`
 * in place (no RSC round-trip) and shows the number of mapped questions per
 * filter so empty units are obvious before clicking.
 */
export function StudyUnitFilter({
  baseSubjectPath,
  questionCountByUnit,
}: StudyUnitFilterProps) {
  const pathname = usePathname()
  const [activeUnitParam, setUnitParam] = useUnitParam()
  const onBaseQuestionsPath = pathname === baseSubjectPath

  return (
    <div>
      <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--world-muted)]">
        Unit &amp; MST Filter
      </p>
      <ul className="space-y-1 font-mono text-[13px]">
        {UNIT_FILTER_ENTRIES.map((entry) => {
          const isActive = onBaseQuestionsPath && activeUnitParam === entry.value
          const count = countForEntry(entry.value, questionCountByUnit)
          const href =
            entry.value === 'all'
              ? baseSubjectPath
              : `${baseSubjectPath}?unit=${entry.value}`
          return (
            <li
              key={entry.value}
              className={cn(
                entry.value === '1' &&
                  'mt-2 border-t border-[var(--world-border)] pt-3',
              )}
            >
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
                  'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--world-accent)]',
                  isActive
                    ? 'study-pill-active font-semibold'
                    : 'border-transparent text-[var(--world-muted)] hover:bg-[var(--world-elevated)] hover:text-[var(--world-text)]',
                )}
              >
                <span className="truncate">{entry.label}</span>
                {count !== null ? (
                  <span
                    className={cn(
                      'shrink-0 text-[11px] tabular-nums',
                      count === 0 && !isActive && 'opacity-40',
                    )}
                  >
                    {count}
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
