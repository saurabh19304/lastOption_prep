'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type { UnitWeightage } from '@/lib/data/study-catalog'
import { useUnitParam } from '@/hooks/use-unit-param'
import { cn } from '@/lib/utils'

export interface StudyUnitStripProps {
  units: UnitWeightage[]
  baseSubjectPath: string
  questionCount?: number
}

const MST_TAG_TOOLTIP: Record<NonNullable<UnitWeightage['mstTag']>, string> = {
  'MST-1': 'Mid Semester Test 1 — covers Units 1–2',
  'MST-2': 'Mid Semester Test 2 — covers Units 3–4',
  'End-Sem': 'End Semester exam — covers all 5 units',
}

/**
 * Unified Exam Weightage Ledger.
 * Single hairline-divided Swiss block with a true proportional multi-segment
 * bar coupled directly to the 5 unit cells below. Derived weightages come from
 * mapped questions; untouched default values collapse into an honest empty state.
 */
export function StudyUnitStrip({
  units,
  baseSubjectPath,
  questionCount,
}: StudyUnitStripProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [activeUnitParam, setUnitParam] = useUnitParam()
  const [hoveredUnit, setHoveredUnit] = useState<number | null>(null)

  if (units.length === 0) return null

  const onBaseQuestionsPath = pathname === baseSubjectPath
  const totalMarks = units.reduce((sum, u) => sum + u.marksAsked, 0)
  const barTotal = units.reduce((sum, u) => sum + u.weightPercent, 0)
  const hasWeightage = totalMarks > 0 && barTotal > 0
  const maxWeight = Math.max(...units.map((u) => u.weightPercent), 1)

  const selectedUnit =
    onBaseQuestionsPath && /^[1-5]$/.test(activeUnitParam)
      ? Number(activeUnitParam)
      : null
  const scopeUnits: number[] | null = selectedUnit !== null
    ? [selectedUnit]
    : onBaseQuestionsPath && activeUnitParam === 'mst1'
      ? [1, 2]
      : onBaseQuestionsPath && activeUnitParam === 'mst2'
        ? [3, 4]
        : null
  const scopeLabel =
    selectedUnit !== null
      ? `Showing Unit ${selectedUnit}`
      : activeUnitParam === 'mst1'
        ? 'Showing MST-1 (Units 1–2)'
        : activeUnitParam === 'mst2'
          ? 'Showing MST-2 (Units 3–4)'
          : null

  const focusUnits = hoveredUnit !== null ? [hoveredUnit] : scopeUnits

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
        {scopeLabel && scopeUnits ? (
          <button
            type="button"
            onClick={() => setUnitParam('all')}
            className="font-mono text-[10px] font-medium text-[var(--world-accent)] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:underline"
          >
            {scopeLabel} — Clear
          </button>
        ) : hasWeightage ? (
          <span className="font-mono text-[10px] tabular-nums text-[var(--world-muted)]">
            {totalMarks} total marks mapped
            {questionCount !== undefined
              ? ` · ${questionCount} ${questionCount === 1 ? 'question' : 'questions'}`
              : ''}
          </span>
        ) : (
          <span className="font-mono text-[10px] text-[var(--world-muted)]">
            Not mapped yet
          </span>
        )}
      </div>

      {hasWeightage ? (
        <>
          {/* True Proportional Multi-Segment Bar */}
          <div className="px-4 pb-1 pt-3">
            <div className="flex h-2 w-full gap-[3px]" aria-hidden="true">
              {units
                .filter((unit) => unit.weightPercent > 0)
                .map((unit) => {
                  const baseOpacity =
                    0.4 + 0.6 * (unit.weightPercent / maxWeight)
                  const isFocused = focusUnits !== null && focusUnits.includes(unit.unit)
                  const isDimmed = focusUnits !== null && !isFocused

                  return (
                    <div
                      key={unit.unit}
                      style={{
                        flexGrow: unit.weightPercent,
                        flexBasis: 0,
                        opacity: isDimmed ? 0.22 : isFocused ? 1 : baseOpacity,
                      }}
                      className={cn(
                        'h-full min-w-[3px] rounded-[2px] bg-[var(--world-accent)] transition-all duration-200',
                        isFocused && 'scale-y-110',
                      )}
                    />
                  )
                })}
            </div>
          </div>

          {/* 5-Column Hairline Ledger */}
          <div className="mt-2.5 grid grid-cols-2 divide-y divide-[var(--world-border)] border-t border-[var(--world-border)] sm:grid-cols-5 sm:divide-x sm:divide-y-0">
            {units.map((unit, idx) => {
              const isSelected = selectedUnit === unit.unit
              const isInScope = scopeUnits?.includes(unit.unit) ?? false
              const hasDescriptiveTitle =
                Boolean(unit.title) && unit.title !== `Unit ${unit.unit}`
              const tag = unit.mstTag === 'End-Sem' ? null : unit.mstTag
              const isOddLast = units.length % 2 === 1 && idx === units.length - 1

              return (
                <button
                  key={unit.unit}
                  type="button"
                  aria-pressed={isInScope}
                  onMouseEnter={() => setHoveredUnit(unit.unit)}
                  onFocus={() => setHoveredUnit(unit.unit)}
                  onBlur={() => setHoveredUnit(null)}
                  onClick={() => handleSelect(unit.unit)}
                  className={cn(
                    'px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--world-accent)] sm:px-4',
                    isOddLast && 'col-span-2 sm:col-span-1',
                    isInScope
                      ? 'bg-[var(--world-accent-soft)] shadow-[inset_0_2px_0_var(--world-accent)]'
                      : 'hover:bg-[var(--world-surface)]',
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2 font-mono">
                    <span
                      className={cn(
                        'text-xs font-semibold',
                        isInScope
                          ? 'text-[var(--world-accent)]'
                          : 'text-[var(--world-text)]',
                      )}
                    >
                      U{unit.unit}
                    </span>
                    {tag ? (
                      <span
                        title={MST_TAG_TOOLTIP[tag]}
                        className="text-[10px] text-[var(--world-muted)]"
                      >
                        {tag}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-lg font-semibold tabular-nums leading-none text-[var(--world-text)]">
                      {unit.marksAsked}m
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--world-muted)]">
                      {unit.weightPercent}%
                    </span>
                  </div>
                  <div className="mt-1.5 flex h-4 items-center">
                    {hasDescriptiveTitle ? (
                      <span
                        title={unit.title}
                        className="block w-full truncate text-[11px] text-[var(--world-muted)]"
                      >
                        {unit.title}
                      </span>
                    ) : null}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Exam-scope legend */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--world-border)] px-4 py-2 font-mono text-[10px] text-[var(--world-muted)]">
            <span>MST-1: Units 1–2</span>
            <span>MST-2: Units 3–4</span>
            <span>End-Sem: all 5 units</span>
          </div>
        </>
      ) : (
        <p className="px-4 py-4 text-xs text-[var(--world-muted)]">
          Unit weightage appears once important questions are mapped to this subject.
        </p>
      )}
    </section>
  )
}
