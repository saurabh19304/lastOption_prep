'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, X } from 'lucide-react'
import { ObsidianCard, ObsidianCardGroup } from '@/components/ui/obsidian-surface'
import type { BranchId, SemesterId, StudyTab } from '@/lib/data/study-catalog'
import { buildStudyUrl } from '@/lib/study-navigation'
import { cn } from '@/lib/utils'

export interface HubSubjectItem {
  slug: string
  code: string
  title: string
  papersChecked: number
  repeatRatePercent: number
}

export interface HubSemesterGroup {
  semId: SemesterId
  semester: number
  label: string
  subjects: HubSubjectItem[]
}

export interface HubBranchGroup {
  id: BranchId
  shortLabel: string
  label: string
  semesters: HubSemesterGroup[]
}

export function RgpvIntentFilter({
  branches,
  intent,
}: {
  branches: HubBranchGroup[]
  intent: StudyTab
}) {
  const [selectedBranch, setSelectedBranch] = useState<BranchId | 'all'>('all')
  const [selectedSem, setSelectedSem] = useState<number | 'all'>('all')

  const availableSemesters = useMemo(() => {
    const scope =
      selectedBranch === 'all'
        ? branches
        : branches.filter((b) => b.id === selectedBranch)
    const set = new Set<number>()
    for (const branch of scope) {
      for (const sem of branch.semesters) {
        if (sem.subjects.length > 0) set.add(sem.semester)
      }
    }
    return Array.from(set).sort((a, b) => a - b)
  }, [branches, selectedBranch])

  const filteredBranches = useMemo(() => {
    return branches
      .filter((b) => selectedBranch === 'all' || b.id === selectedBranch)
      .map((branch) => ({
        ...branch,
        semesters: branch.semesters.filter(
          (sem) => selectedSem === 'all' || sem.semester === selectedSem,
        ),
      }))
      .filter((branch) => branch.semesters.length > 0)
  }, [branches, selectedBranch, selectedSem])

  const totalSubjects = useMemo(() => {
    let count = 0
    for (const branch of filteredBranches) {
      for (const sem of branch.semesters) {
        count += sem.subjects.length
      }
    }
    return count
  }, [filteredBranches])

  const hasFilter = selectedBranch !== 'all' || selectedSem !== 'all'

  return (
    <div className="mt-6 space-y-8">
      {/* Compact Branch + Semester filter bar */}
      <div className="rounded-2xl border border-border bg-surface/50 p-3.5 sm:p-4">
        <div className="flex flex-col gap-3">
          {/* Branch row */}
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="mr-1 w-12 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:w-14">
              Branch
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedBranch('all')
                setSelectedSem('all')
              }}
              className={cn(
                'shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors',
                selectedBranch === 'all'
                  ? 'border-primary/50 bg-primary/10 font-semibold text-primary'
                  : 'border-border bg-background/60 text-muted-foreground hover:text-foreground',
              )}
            >
              All
            </button>
            {branches.map((branch) => {
              const active = selectedBranch === branch.id
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => {
                    setSelectedBranch(active ? 'all' : branch.id)
                    setSelectedSem('all')
                  }}
                  className={cn(
                    'shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors',
                    active
                      ? 'border-primary/50 bg-primary/10 font-semibold text-primary'
                      : 'border-border bg-background/60 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {branch.shortLabel}
                </button>
              )
            })}
          </div>

          {/* Semester row */}
          <div className="flex flex-col gap-2.5 border-t border-border/60 pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0">
              <span className="mr-1 w-12 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:w-14">
                Sem
              </span>
              <button
                type="button"
                onClick={() => setSelectedSem('all')}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors',
                  selectedSem === 'all'
                    ? 'border-primary/50 bg-primary/10 font-semibold text-primary'
                    : 'border-border bg-background/60 text-muted-foreground hover:text-foreground',
                )}
              >
                All
              </button>
              {availableSemesters.map((semNum) => {
                const active = selectedSem === semNum
                return (
                  <button
                    key={semNum}
                    type="button"
                    onClick={() => setSelectedSem(active ? 'all' : semNum)}
                    className={cn(
                      'shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1.5 font-mono text-[11px] tabular-nums transition-colors',
                      active
                        ? 'border-primary/50 bg-primary/10 font-semibold text-primary'
                        : 'border-border bg-background/60 text-muted-foreground hover:text-foreground',
                    )}
                  >
                    Sem {semNum}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
              <span className="tabular-nums">
                {totalSubjects} {totalSubjects === 1 ? 'subject' : 'subjects'}
              </span>
              {hasFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBranch('all')
                    setSelectedSem('all')
                  }}
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  <X aria-hidden="true" className="h-3 w-3" />
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Filtered Branch -> Semester -> Subject index */}
      {filteredBranches.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface/40 p-8 text-center text-sm text-muted-foreground">
          No subjects match this branch and semester yet.
        </div>
      ) : (
        <div className="space-y-12">
          {filteredBranches.map((branch) => (
            <section key={branch.id} id={branch.id}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 pb-2">
                <Link
                  href={`/rgpv/${branch.id}`}
                  className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground hover:text-primary"
                >
                  {branch.label}
                </Link>
                <Link
                  href={`/rgpv/${branch.id}`}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary"
                >
                  View branch hub →
                </Link>
              </div>

              <ObsidianCardGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {branch.semesters.map((semRow) => (
                  <ObsidianCard
                    key={semRow.semId}
                    tone="neutral"
                    showGridTexture={false}
                    innerClassName="p-4"
                  >
                    <Link
                      href={`/rgpv/${branch.id}/${semRow.semId}`}
                      className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground hover:text-primary"
                    >
                      {semRow.label}
                    </Link>
                    <ul className="mt-3 space-y-1">
                      {semRow.subjects.map((subject) => {
                        const ready =
                          subject.papersChecked > 0 || subject.repeatRatePercent > 0
                        return (
                          <li key={subject.code}>
                            <Link
                              href={buildStudyUrl({
                                branch: branch.id,
                                sem: semRow.semId,
                                subject: subject.slug,
                                tab: intent,
                              })}
                              className={cn(
                                'group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-background',
                                !ready && 'opacity-70 hover:opacity-100',
                              )}
                            >
                              <span className="min-w-0 flex-1 truncate">
                                <span className="mr-2 font-mono text-xs font-semibold tabular-nums text-primary">
                                  {subject.code}
                                </span>
                                <span className="text-foreground">
                                  {subject.title}
                                </span>
                              </span>
                              <span className="flex shrink-0 items-center gap-1.5">
                                <span
                                  className={cn(
                                    'rounded px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em]',
                                    ready
                                      ? 'bg-primary/12 text-primary'
                                      : 'border border-border text-muted-foreground',
                                  )}
                                >
                                  {ready ? 'Ready' : 'Indexing'}
                                </span>
                                <ArrowRight
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                                />
                              </span>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </ObsidianCard>
                ))}
              </ObsidianCardGroup>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
