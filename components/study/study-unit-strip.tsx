'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type { UnitWeightage } from '@/lib/data/study-catalog'
import { useUnitParam } from '@/hooks/use-unit-param'
import { cn } from '@/lib/utils'

export interface StudyUnitStripProps {
  units: UnitWeightage[]
  baseSubjectPath: string
}

const SLICE_OPACITIES = [1, 0.85, 0.68, 0.52, 0.38] as const

/**
 * Unified Exam Weightage Ledger.
 * Single hairline-divided Swiss block with a true proportional multi-segment
 * bar coupled directly to the 5 unit cells below.
 */
export function StudyUnitStrip({ units, baseSubjectPath }: StudyUnitStripProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [activeUnitParam, setUnitParam] = useUnitParam()
  const [hoveredUnit, setHoveredUnit] = useState<number | null>(null)

  if (units.length === 0) return null

  const onBaseQuestionsPath = pathname === baseSubjectPath
  const totalMarks = units.reduce((sum, u) => sum + u.marksAsked, 0)
  const selectedUnit =
    onBaseQuestionsPath && /^[1-5]$/.test(activeUnitParam)
      ? Number(activeUnitParam)
      : null

  // Rank units by weight descending to assign stepped tonal hierarchy.
  const rankedOrder = [...units]
    .sort((a, b) => b.weightPercent - a.weightPercent)
    .map((u) => u.unit)

  const focusUnit = hoveredUnit ?? selectedUnit

  const handleSelect = (unitNum: number) => {
    const isActive = selectedUnit === unitNum
    const nextUnit = isActive ? 'all' : String(unitNum)
    if (onBaseQuestionsPath) {
      setUnitParam(nextUnit)
    } else {
      router.push(
        nextUnit === 'all'
          ? baseSubjectPath
          : `${baseSubjectPath}?unit=${nextUnit}`,
      )
    }
  }

  return (
    <section
      aria-label="Exam weightage distribution by unit"
      className="study-no-print mb-7 overflow-hidden rounded-xl border border-[var(--world-border)] bg-[var(--world-elevated)]"
      onMouseLeave={() => setHoveredUnit(null)}
    >
      {/* Top Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--world-border)] px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--world-muted)]">
          Exam weightage distribution
        </span>
        {selectedUnit !== null ? (
          <button
            type="button"
            onClick={() => setUnitParam('all')}
            className="font-mono text-[10px] font-medium text-[var(--world-accent)] transition-opacity hover:opacity-80"
          >
            Showing Unit {selectedUnit} · Clear
          </button>
        ) : (
          <span className="font-mono text-[10px] tabular-nums text-[var(--world-muted)]">
            {totalMarks} total marks mapped
          </span>
        )}
      </div>

      {/* True Proportional Multi-Segment Bar */}
      <div className="px-4 pb-1 pt-3">
        <div className="flex h-2 w-full gap-[3px]" aria-hidden="true">
          {units.map((unit) => {
            const rankIdx = rankedOrder.indexOf(unit.unit)
            const baseOpacity =
              SLICE_OPACITIES[Math.min(rankIdx, SLICE_OPACITIES.length - 1)]
            const isFocused = focusUnit === unit.unit
            const isDimmed = focusUnit !== null && !isFocused

            return (
              <div
                key={unit.unit}
                style={{
                  width: `${unit.weightPercent}%`,
                  opacity: isDimmed ? 0.35 : isFocused ? 1 : baseOpacity,
                }}
                className={cn(
                  'h-full rounded-[2px] bg-[var(--world-accent)] transition-all duration-200',
                  isFocused && 'scale-y-110',
                )}
              />
            )
          })}
        </div>
      </div>

      {/* 5-Column Hairline Ledger */}
      <div className="mt-2.5 grid grid-cols-2 divide-y divide-[var(--world-border)] border-t border-[var(--world-border)] sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {units.map((unit) => {
          const isActive = selectedUnit === unit.unit
          return (
            <button
              key={unit.unit}
              type="button"
              aria-pressed={isActive}
              onMouseEnter={() => setHoveredUnit(unit.unit)}
              onFocus={() => setHoveredUnit(unit.unit)}
              onBlur={() => setHoveredUnit(null)}
              onClick={() => handleSelect(unit.unit)}
              className={cn(
                'px-4 py-3 text-left transition-colors',
                isActive
                  ? 'bg-[var(--world-accent-soft)] shadow-[inset_0_2px_0_var(--world-accent)]'
                  : 'hover:bg-[var(--world-surface)]',
              )}
            >
              <div className="flex items-baseline justify-between gap-2 font-mono">
                <span
                  className={cn(
                    'text-xs font-semibold',
                    isActive
                      ? 'text-[var(--world-accent)]'
                      : 'text-[var(--world-text)]',
                  )}
                >
                  U{unit.unit}
                </span>
                <span className="text-[10px] text-[var(--world-muted)]">
                  {unit.mstTag ?? 'End-Sem'}
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-lg font-semibold tabular-nums leading-none text-[var(--world-text)]">
                  {unit.marksAsked}m
                </span>
                <span className="font-mono text-xs tabular-nums text-[var(--world-muted)]">
                  {unit.weightPercent}%
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
