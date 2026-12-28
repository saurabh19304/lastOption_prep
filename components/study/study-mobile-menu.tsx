'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Menu, X } from 'lucide-react'

export interface StudyMobileMenuProps {
  children: ReactNode
}

/**
 * Mobile/tablet subject drawer for the Study Mode cockpit.
 *
 * The drawer is portaled to `document.body` because the sticky header uses
 * `backdrop-filter`, which makes it a containing block for fixed descendants.
 * It closes on the backdrop, the close button, Escape, or any link tap inside
 * the drawer, and locks background scroll while open.
 */
export function StudyMobileMenu({ children }: StudyMobileMenuProps) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const drawerRef = useRef<HTMLElement | null>(null)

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
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--world-border)] text-[var(--world-text)] lg:hidden"
      >
        <Menu aria-hidden="true" className="h-4 w-4" />
      </button>

      {mounted && open
        ? createPortal(
            <div
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setOpen(false)}
            >
              <aside
                ref={drawerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Subjects and filters"
                onClick={(event) => {
                  const target = event.target as HTMLElement | null
                  if (target?.closest('a')) setOpen(false)
                }}
                className="study-sidebar relative h-full w-[280px] overflow-y-auto border-r shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[var(--world-border)] px-4 py-3">
                  <span className="font-mono text-xs font-semibold text-[var(--world-text)]">
                    Subjects &amp; Filters
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close menu"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--world-border)] text-[var(--world-text)]"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
                {children}
              </aside>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
