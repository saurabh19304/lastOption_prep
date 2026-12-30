import type { UnitWeightage } from '@/lib/data/study-catalog'

export interface WeightageQuestion {
  unit: number
  marks: number
  repeatCount: number
}

export function isDefaultUnitWeightage(
  unit: Pick<UnitWeightage, 'marksAsked' | 'weightPercent'>,
): boolean {
  return unit.marksAsked === 0 && unit.weightPercent === 20
}

/**
 * Fallback for API responses whose unit weightages are still untouched
 * defaults: derive real distribution from mapped questions so the public page
 * never shows fabricated 20% slices.
 */
export function deriveUnitWeightages(
  units: UnitWeightage[],
  questions: readonly WeightageQuestion[],
): UnitWeightage[] {
  if (units.length === 0) return units
  if (!units.every(isDefaultUnitWeightage)) return units

  const byUnit = new Map<number, WeightageQuestion[]>()
  for (const q of questions) {
    const list = byUnit.get(q.unit) ?? []
    list.push(q)
    byUnit.set(q.unit, list)
  }

  const marksByUnit = new Map<number, number>()
  for (const unit of units) {
    const qs = byUnit.get(unit.unit) ?? []
    marksByUnit.set(unit.unit, qs.reduce((sum, q) => sum + q.marks, 0))
  }

  const totalMarks = [...marksByUnit.values()].reduce((sum, m) => sum + m, 0)
  const weightByUnit = new Map<number, number>()

  if (totalMarks > 0) {
    const raw = units.map((u) => {
      const exact = ((marksByUnit.get(u.unit) ?? 0) / totalMarks) * 100
      const floor = Math.floor(exact)
      return { unit: u.unit, floor, frac: exact - floor }
    })
    let remaining = 100 - raw.reduce((sum, r) => sum + r.floor, 0)
    const ordered = [...raw].sort((a, b) => b.frac - a.frac || a.unit - b.unit)
    const assigned = new Map<number, number>(raw.map((r) => [r.unit, r.floor]))
    for (const r of ordered) {
      if (remaining <= 0) break
      assigned.set(r.unit, (assigned.get(r.unit) ?? 0) + 1)
      remaining -= 1
    }
    for (const [unit, value] of assigned) weightByUnit.set(unit, value)
  } else {
    for (const u of units) weightByUnit.set(u.unit, 0)
  }

  return units.map((u) => ({
    ...u,
    marksAsked: marksByUnit.get(u.unit) ?? 0,
    weightPercent: weightByUnit.get(u.unit) ?? 0,
  }))
}
