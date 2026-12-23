'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  ListChecks,
  Sparkles,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  BRANCHES,
  SEMESTERS,
  getSubjectsFor,
  type BranchId,
  type SemesterId,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { buildStudyUrl, saveStudyPref } from '@/lib/study-navigation'

const RESOURCE_DOORS: readonly {
  tab: StudyTab
  title: string
  subtitle: string
  icon: typeof Sparkles
}[] = [
  {
    tab: 'questions',
    title: 'Important Qs',
    subtitle: 'Repeat-ranked',
    icon: Sparkles,
  },
  {
    tab: 'pyq',
    title: 'PYQ Papers',
    subtitle: '2019–2025 PDFs',
    icon: FileText,
  },
  {
    tab: 'syllabus',
    title: 'Syllabus',
    subtitle: '5 units · % tag',
    icon: ListChecks,
  },
  {
    tab: 'revision',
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

.sd-modal-backdrop { background-color: rgba(7, 6, 5, 0.72); }
.sd-modal {
  background-color: #141210;
  border-color: rgba(245, 242, 235, 0.12);
  box-shadow: 0 32px 80px -20px rgba(0, 0, 0, 0.86);
}
.sd-modal-divider { border-color: rgba(245, 242, 235, 0.08); }
.sd-option {
  background-color: rgba(245, 242, 235, 0.035);
  border-color: rgba(245, 242, 235, 0.09);
  color: #F5F2EB;
}
.sd-option:hover {
  background-color: rgba(245, 242, 235, 0.075);
  border-color: rgba(245, 242, 235, 0.22);
}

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

html.light .sd-modal-backdrop { background-color: rgba(28, 25, 23, 0.30); }
html.light .sd-modal {
  background-color: var(--lo-elevated, #FFFFFF);
  border-color: var(--lo-border-strong, rgba(24, 22, 21, 0.16));
  box-shadow: var(--lo-shadow-paper, 0 10px 30px -10px rgba(24, 22, 21, 0.16));
}
html.light .sd-modal-divider { border-color: var(--lo-border, rgba(24, 22, 21, 0.09)); }
html.light .sd-option {
  background-color: var(--lo-surface, #F2EDE6);
  border-color: var(--lo-border, rgba(24, 22, 21, 0.10));
  color: var(--lo-ink, #181615);
}
html.light .sd-option:hover {
  background-color: var(--lo-surface-hover, #EAE3DA);
  border-color: rgba(24, 22, 21, 0.20);
}
`

const STEP_EASE = [0.22, 1, 0.36, 1] as const

export function HeroLaunchDock({ className }: { className?: string }) {
  const router = useRouter()
  const reducedMotion = Boolean(useReducedMotion())
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])

  const [mounted, setMounted] = useState(false)
  const [targetTab, setTargetTab] = useState<StudyTab | null>(null)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [branchId, setBranchId] = useState<BranchId>('cse')
  const [semId, setSemId] = useState<SemesterId>('sem-7')

  useEffect(() => {
    setMounted(true)
  }, [])

  const closeModal = useCallback(() => {
    setTargetTab(null)
    setStep(1)
  }, [])

  useEffect(() => {
    if (!targetTab) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeModal()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [closeModal, targetTab])

  const handleGridPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || event.pointerType === 'touch') return
      const { clientX, clientY } = event
      for (const el of cardRefs.current) {
        if (!el) continue
        const rect = el.getBoundingClientRect()
        el.style.setProperty('--glow-x', `${clientX - rect.left}px`)
        el.style.setProperty('--glow-y', `${clientY - rect.top}px`)
      }
    },
    [reducedMotion],
  )

  const openFlow = (tab: StudyTab) => {
    setTargetTab(tab)
    setStep(1)
  }

  const pickBranch = (id: BranchId) => {
    setBranchId(id)
    setStep(2)
  }

  const pickSemester = (id: SemesterId) => {
    setSemId(id)
    setStep(3)
  }

  const pickSubject = (slug: string) => {
    saveStudyPref({ branch: branchId, sem: semId })
    const tab = targetTab ?? 'questions'
    closeModal()
    router.push(buildStudyUrl({ branch: branchId, sem: semId, subject: slug, tab }))
  }

  const branchObj = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[1]
  const semObj = SEMESTERS[semId] ?? SEMESTERS['sem-7']
  const subjects = getSubjectsFor(branchId, semId)
  const resourceLabel =
    RESOURCE_DOORS.find((d) => d.tab === targetTab)?.title ?? 'Important Qs'

  const stepHeading =
    step === 1
      ? 'Select your branch'
      : step === 2
        ? 'Select your semester'
        : 'Pick a subject'

  return (
    <div className={cn('mx-auto w-full max-w-3xl text-left', className)}>
      <style>{SPLIT_DOCK_CSS}</style>

      {/* Pure 4-card Hero Launch Dock */}
      <div
        onPointerMove={handleGridPointerMove}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {RESOURCE_DOORS.map((door, idx) => {
          const Icon = door.icon
          return (
            <button
              key={door.tab}
              ref={(el) => {
                cardRefs.current[idx] = el
              }}
              type="button"
              onClick={() => openFlow(door.tab)}
              className="sd-shell group/card relative rounded-xl p-[1px] text-left transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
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
            </button>
          )
        })}
      </div>

      {/* Clean 3-Step Selector Modal: Branch → Semester → Subject */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {targetTab && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`${resourceLabel} selector`}
                className="fixed inset-0 z-[90] flex items-center justify-center px-4"
              >
                <motion.div
                  aria-hidden="true"
                  onClick={closeModal}
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.16 }}
                  className="sd-modal-backdrop fixed inset-0 backdrop-blur-sm"
                />

                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.97, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2, ease: STEP_EASE }}
                  className="sd-modal relative z-10 w-[calc(100vw-2rem)] max-w-md overflow-hidden rounded-2xl border"
                >
                  {/* Header */}
                  <div className="sd-modal-divider flex items-center justify-between border-b px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      {step > 1 ? (
                        <button
                          type="button"
                          onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                          aria-label="Go back"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                      ) : null}
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                        {resourceLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                        {step} / 3
                      </span>
                      <button
                        type="button"
                        onClick={closeModal}
                        aria-label="Close selector"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Step body */}
                  <div className="p-5">
                    {/* Breadcrumb trail for steps 2 & 3 */}
                    {step > 1 && (
                      <p className="mb-1.5 font-mono text-[11px] text-primary">
                        {branchObj.shortLabel}
                        {step === 3 ? ` · ${semObj.shortLabel}` : ''}
                      </p>
                    )}

                    <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                      {stepHeading}
                    </h2>

                    <AnimatePresence mode="wait" initial={false}>
                      {step === 1 && (
                        <motion.div
                          key="step-branch"
                          initial={reducedMotion ? false : { opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={reducedMotion ? undefined : { opacity: 0, x: -10 }}
                          transition={{ duration: reducedMotion ? 0 : 0.16, ease: STEP_EASE }}
                          className="mt-4 grid grid-cols-2 gap-2.5"
                        >
                          {BRANCHES.map((branch) => (
                            <button
                              key={branch.id}
                              type="button"
                              onClick={() => pickBranch(branch.id)}
                              className="sd-option group flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors duration-150"
                            >
                              <span>
                                <span className="block text-sm font-semibold">
                                  {branch.shortLabel}
                                </span>
                                <span className="block text-[11px] text-muted-foreground">
                                  {branch.id === 'first-year'
                                    ? 'Common'
                                    : 'Sem 3–8'}
                                </span>
                              </span>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                              />
                            </button>
                          ))}
                        </motion.div>
                      )}

                      {step === 2 && (
                        <motion.div
                          key="step-sem"
                          initial={reducedMotion ? false : { opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={reducedMotion ? undefined : { opacity: 0, x: -10 }}
                          transition={{ duration: reducedMotion ? 0 : 0.16, ease: STEP_EASE }}
                          className="mt-4 grid grid-cols-2 gap-2.5"
                        >
                          {branchObj.semesters.map((id) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => pickSemester(id)}
                              className="sd-option group flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors duration-150"
                            >
                              <span className="text-sm font-semibold">
                                {branchId === 'first-year'
                                  ? id === 'group-a'
                                    ? 'Group A (Phy)'
                                    : 'Group B (Chem)'
                                  : SEMESTERS[id].label}
                              </span>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                              />
                            </button>
                          ))}
                        </motion.div>
                      )}

                      {step === 3 && (
                        <motion.div
                          key="step-subject"
                          initial={reducedMotion ? false : { opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={reducedMotion ? undefined : { opacity: 0, x: -10 }}
                          transition={{ duration: reducedMotion ? 0 : 0.16, ease: STEP_EASE }}
                          className="mt-4 max-h-[50vh] space-y-2 overflow-y-auto pr-0.5"
                        >
                          {subjects.map((subject) => (
                            <button
                              key={subject.code}
                              type="button"
                              onClick={() => pickSubject(subject.slug)}
                              className="sd-option group flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-150"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block font-mono text-[11px] font-semibold tabular-nums text-primary">
                                  {subject.code}
                                </span>
                                <span className="block truncate text-sm font-medium">
                                  {subject.title}
                                </span>
                              </span>
                              <span className="flex shrink-0 items-center gap-2">
                                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                                  {subject.repeatRate}%
                                </span>
                                <ArrowRight
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                                />
                              </span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  )
}
