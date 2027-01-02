'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Menu, X } from 'lucide-react'

export interface StudyMobileMenuProps {
  children: ReactNode
}

/**
 * Mobile/tablet subject drawer for the Study Mode cockpit.
 *
 * The drawer is portaled to `document.body` because the sticky header uses
 * `backdrop-filter`, which makes it a containing block for fixed descendants.
 * `data-world="study"` is placed directly on the drawer `<aside>` so all
 * Study Mode CSS variables and `.study-pill-active` styles resolve inside the
 * portal without turning the full-screen backdrop opaque.
 */
export function StudyMobileMenu({ children }: StudyMobileMenuProps) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const drawerRef = useRef<HTMLElement | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open subjects menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--world-border)] bg-[var(--world-elevated)] text-[var(--world-text)] transition-colors active:scale-95 lg:hidden"
      >
        <Menu aria-hidden="true" className="h-4 w-4" />
      </button>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {open ? (
                <motion.div
                  key="study-mobile-menu-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.22 }}
                  className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm lg:hidden"
                  onClick={() => setOpen(false)}
                >
                  <motion.aside
                    key="study-mobile-menu-drawer"
                    ref={drawerRef}
                    data-world="study"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Subjects and filters"
                    initial={reducedMotion ? { opacity: 0 } : { x: '-100%' }}
                    animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { x: '-100%' }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 380, damping: 36, mass: 0.85 }
                    }
                    onClick={(event) => {
                      event.stopPropagation()
                      const target = event.target as HTMLElement | null
                      if (target?.closest('a')) setOpen(false)
                    }}
                    className="study-sidebar relative flex h-full w-[86vw] max-w-[304px] flex-col rounded-r-2xl border-r border-[var(--world-border-strong)] bg-[var(--world-surface)] text-[var(--world-text)] shadow-2xl"
                  >
                    <div className="flex shrink-0 items-center justify-between border-b border-[var(--world-border)] px-4 pb-3 pt-[max(0.85rem,env(safe-area-inset-top))]">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--world-text)]">
                        Subjects &amp; Filters
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Close menu"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--world-border-strong)] bg-[var(--world-elevated)] text-[var(--world-text)] transition-colors active:scale-95"
                      >
                        <X aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
                      {children}
                    </div>
                  </motion.aside>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  )
}
