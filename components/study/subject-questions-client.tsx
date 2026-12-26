'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { QuestionCard } from '@/components/study/question-card'
import type { StudyQuestion } from '@/lib/data/study-catalog'
import { cn } from '@/lib/utils'

const PROGRESS_KEY = 'lastoption_progress_v1'

function readProgress(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, boolean>)
      : {}
  } catch {
    return {}
  }
}

function writeProgress(next: Record<string, boolean>) {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

export interface SubjectQuestionsClientProps {
  subjectCode: string
  questions: StudyQuestion[]
}

export function SubjectQuestionsClient({
  subjectCode,
  questions,
}: SubjectQuestionsClientProps) {
  const searchParams = useSearchParams()
  const unitParam = searchParams.get('unit') ?? 'all'

  const [repeatOnly, setRepeatOnly] = useState(false)
  const [marksFilter, setMarksFilter] = useState<null | 7 | 14>(null)
  const [testMe, setTestMe] = useState(false)
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setDoneMap(readProgress())
  }, [])

  const toggleDone = (id: string) => {
    setDoneMap((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      writeProgress(next)
      return next
    })
  }

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (unitParam === 'mst1' && q.unit > 2) return false
      if (unitParam === 'mst2' && (q.unit < 3 || q.unit > 4)) return false
      if (/^[1-5]$/.test(unitParam) && q.unit !== Number(unitParam)) return false
      if (repeatOnly && q.repeatCount < 3) return false
      if (marksFilter !== null && q.marks !== marksFilter) return false
      return true
    })
  }, [marksFilter, questions, repeatOnly, unitParam])

  const completedCount = questions.filter((q) => doneMap[q.id]).length

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="study-no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--world-border)] bg-[var(--world-surface)] px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setRepeatOnly((prev) => !prev)}
            className={cn(
              'rounded-lg border px-2.5 py-1 transition-colors',
              repeatOnly
                ? 'study-pill-active font-semibold'
                : 'border-[var(--world-border)] text-[var(--world-muted)] hover:text-[var(--world-text)]',
            )}
          >
            Repeat ≥ 3×
          </button>
          <button
            type="button"
            onClick={() => setMarksFilter((prev) => (prev === 7 ? null : 7))}
            className={cn(
              'rounded-lg border px-2.5 py-1 transition-colors',
              marksFilter === 7
                ? 'study-pill-active font-semibold'
                : 'border-[var(--world-border)] text-[var(--world-muted)] hover:text-[var(--world-text)]',
            )}
          >
            7 Marks
          </button>
          <button
            type="button"
            onClick={() => setMarksFilter((prev) => (prev === 14 ? null : 14))}
            className={cn(
              'rounded-lg border px-2.5 py-1 transition-colors',
              marksFilter === 14
                ? 'study-pill-active font-semibold'
                : 'border-[var(--world-border)] text-[var(--world-muted)] hover:text-[var(--world-text)]',
            )}
          >
            14 Marks
          </button>
          <button
            type="button"
            onClick={() => setTestMe((prev) => !prev)}
            className={cn(
              'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 transition-colors',
              testMe
                ? 'study-pill-active font-semibold'
                : 'border-[var(--world-border)] text-[var(--world-muted)] hover:text-[var(--world-text)]',
            )}
          >
            {testMe ? (
              <EyeOff aria-hidden="true" className="h-3 w-3" />
            ) : (
              <Eye aria-hidden="true" className="h-3 w-3" />
            )}
            Test Me
          </button>
        </div>

        <span className="font-mono text-[11px] tabular-nums text-[var(--world-muted)]">
          {completedCount}/{questions.length} done
        </span>
      </div>

      {/* Question List */}
      {filtered.length === 0 ? (
        <div className="study-surface rounded-2xl border p-8 text-center">
          <p className="text-sm font-medium text-[var(--world-text)]">
            No questions match these filters.
          </p>
          <p className="mt-1 text-xs text-[var(--world-muted)]">
            Reset the unit or marks filter to see all repeat-ranked questions.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              subjectCode={subjectCode}
              done={Boolean(doneMap[q.id])}
              onToggleDone={toggleDone}
              testMe={testMe}
              defaultOpen={idx === 0}
            />
          ))}
        </div>
      )}
    </div>
  )
}
