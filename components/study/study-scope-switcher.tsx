'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ChevronDown } from 'lucide-react'
import {
  BRANCHES,
  SEMESTERS,
  type BranchId,
  type SemesterId,
} from '@/lib/data/study-catalog'
import { saveStudyPref } from '@/lib/study-navigation'
import { cn } from '@/lib/utils'

export interface StudyScopeSwitcherProps {
  branchId: BranchId
  semId: SemesterId
  /** "breadcrumb" renders inline themed popovers inside the top bar; "sidebar" is used in mobile drawer. */
  variant?: 'breadcrumb' | 'sidebar'
}

export function StudyScopeSwitcher({
  branchId,
  semId,
  variant = 'breadcrumb',
}: StudyScopeSwitcherProps) {
  const router = useRouter()
  const [openMenu, setOpenMenu] = useState<'branch' | 'sem' | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    saveStudyPref({ branch: branchId, sem: semId })
  }, [branchId, semId])

  useEffect(() => {
    if (!openMenu) return
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [openMenu])

  const branchObj = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[1]
  const semObj = SEMESTERS[semId] ?? SEMESTERS['sem-7']

  const handleBranchChange = (nextBranch: BranchId) => {
    const targetBranch = BRANCHES.find((b) => b.id === nextBranch)
    const nextSem = targetBranch?.semesters.includes(semId)
      ? semId
      : targetBranch?.semesters[0] ?? 'sem-3'
    saveStudyPref({ branch: nextBranch, sem: nextSem })
    setOpenMenu(null)
    router.push(`/rgpv/${nextBranch}/${nextSem}`)
  }

  const handleSemChange = (nextSem: SemesterId) => {
    saveStudyPref({ branch: branchId, sem: nextSem })
    setOpenMenu(null)
    router.push(`/rgpv/${branchId}/${nextSem}`)
  }

  if (variant === 'sidebar') {
    return (
      <div className="space-y-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--world-muted)]">
          RGPV Scope
        </p>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Select branch"
            value={branchId}
            onChange={(e) => handleBranchChange(e.target.value as BranchId)}
            className="min-w-0 rounded-lg border border-[var(--world-border-strong)] bg-[var(--world-elevated)] px-2.5 py-2 font-mono text-sm text-[var(--world-text)] outline-none focus:border-[var(--world-accent)] sm:text-xs"
          >
            {BRANCHES.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.shortLabel}
              </option>
            ))}
          </select>
          <select
            aria-label="Select semester"
            value={semId}
            onChange={(e) => handleSemChange(e.target.value as SemesterId)}
            className="min-w-0 rounded-lg border border-[var(--world-border-strong)] bg-[var(--world-elevated)] px-2.5 py-2 font-mono text-sm text-[var(--world-text)] outline-none focus:border-[var(--world-accent)] sm:text-xs"
          >
            {branchObj.semesters.map((id) => (
              <option key={id} value={id}>
                {SEMESTERS[id].shortLabel}
              </option>
            ))}
          </select>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="inline-flex items-center gap-1">
      {/* Branch Pill Dropdown */}
      <div className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={openMenu === 'branch'}
          onClick={() =>
            setOpenMenu((prev) => (prev === 'branch' ? null : 'branch'))
          }
          className={cn(
            'inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors',
            openMenu === 'branch'
              ? 'border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] text-[var(--world-accent)]'
              : 'border-[var(--world-border)] bg-[var(--world-elevated)] text-[var(--world-text)] hover:border-[var(--world-accent-border)]',
          )}
        >
          {branchObj.shortLabel}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-3 w-3 text-[var(--world-muted)] transition-transform duration-150',
              openMenu === 'branch' && 'rotate-180',
            )}
          />
        </button>

        {openMenu === 'branch' ? (
          <ul
            role="listbox"
            aria-label="Select RGPV branch"
            className="absolute left-0 top-full z-50 mt-1.5 w-52 overflow-hidden rounded-xl border border-[var(--world-border-strong)] bg-[var(--world-elevated)] p-1 shadow-2xl"
          >
            {BRANCHES.map((branch) => {
              const selected = branch.id === branchId
              return (
                <li key={branch.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleBranchChange(branch.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors',
                      selected
                        ? 'bg-[var(--world-accent-soft)] font-semibold text-[var(--world-accent)]'
                        : 'text-[var(--world-text)] hover:bg-[var(--world-surface)]',
                    )}
                  >
                    <span className="truncate">{branch.label}</span>
                    {selected ? (
                      <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>

      <span aria-hidden="true" className="text-[var(--world-muted)]">
        /
      </span>

      {/* Semester Pill Dropdown */}
      <div className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={openMenu === 'sem'}
          onClick={() =>
            setOpenMenu((prev) => (prev === 'sem' ? null : 'sem'))
          }
          className={cn(
            'inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors',
            openMenu === 'sem'
              ? 'border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] text-[var(--world-accent)]'
              : 'border-[var(--world-border)] bg-[var(--world-elevated)] text-[var(--world-text)] hover:border-[var(--world-accent-border)]',
          )}
        >
          {semObj.shortLabel}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-3 w-3 text-[var(--world-muted)] transition-transform duration-150',
              openMenu === 'sem' && 'rotate-180',
            )}
          />
        </button>

        {openMenu === 'sem' ? (
          <ul
            role="listbox"
            aria-label="Select semester"
            className="absolute left-0 top-full z-50 mt-1.5 w-44 overflow-hidden rounded-xl border border-[var(--world-border-strong)] bg-[var(--world-elevated)] p-1 shadow-2xl"
          >
            {branchObj.semesters.map((id) => {
              const selected = id === semId
              return (
                <li key={id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSemChange(id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors',
                      selected
                        ? 'bg-[var(--world-accent-soft)] font-semibold text-[var(--world-accent)]'
                        : 'text-[var(--world-text)] hover:bg-[var(--world-surface)]',
                    )}
                  >
                    <span className="truncate">{SEMESTERS[id].label}</span>
                    {selected ? (
                      <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </div>
  )
}
