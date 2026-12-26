'use client'

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'lastoption-theme'
const WIPE_DURATION_MS = 480
const WIPE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

type ViewTransitionHandle = {
  ready: Promise<void>
  finished: Promise<void>
  skipTransition?: () => void
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionHandle
}

export function ThemeToggle({ className }: { className?: string }) {
  const [isLight, setIsLight] = useState(false)
  const reducedMotion = useReducedMotion()
  const activeTransitionRef = useRef<ViewTransitionHandle | null>(null)

  useEffect(() => {
    setIsLight(document.documentElement.classList.contains('light'))

    const media = window.matchMedia('(prefers-color-scheme: light)')
    const syncFromSystem = (event: MediaQueryListEvent) => {
      let stored: string | null = null
      try {
        stored = localStorage.getItem(STORAGE_KEY)
      } catch {
        // Ignore storage errors (private mode / quota).
      }
      if (stored) return
      document.documentElement.classList.toggle('light', event.matches)
      setIsLight(event.matches)
      window.dispatchEvent(new Event('lastoption-theme-sync'))
    }

    media.addEventListener('change', syncFromSystem)
    return () => media.removeEventListener('change', syncFromSystem)
  }, [])

  const applyThemeChange = () => {
    const nextLight = !document.documentElement.classList.contains('light')
    document.documentElement.classList.toggle('light', nextLight)
    try {
      localStorage.setItem(STORAGE_KEY, nextLight ? 'light' : 'dark')
    } catch {
      // Ignore storage errors (private mode / quota).
    }
    flushSync(() => {
      setIsLight(nextLight)
    })
    window.dispatchEvent(new Event('lastoption-theme-sync'))
  }

  const toggle = () => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const doc = document as ViewTransitionDocument

    if (prefersReduced || typeof doc.startViewTransition !== 'function') {
      applyThemeChange()
      return
    }

    activeTransitionRef.current?.skipTransition?.()

    const transition = doc.startViewTransition(() => {
      document.documentElement.setAttribute('data-theme-switching', 'true')
      applyThemeChange()
    })

    activeTransitionRef.current = transition

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'],
          },
          {
            duration: WIPE_DURATION_MS,
            easing: WIPE_EASING,
            pseudoElement: '::view-transition-new(root)',
          },
        )
      })
      .catch(() => {
        // Transition skipped or interrupted — safe no-op.
      })

    transition.finished
      .finally(() => {
        if (activeTransitionRef.current === transition) {
          activeTransitionRef.current = null
        }
        document.documentElement.removeAttribute('data-theme-switching')
      })
      .catch(() => {
        // Safe no-op.
      })
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className={cn(
        'theme-toggle-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface/60 text-muted-foreground transition-colors hover:border-border/80 hover:text-foreground',
        className,
      )}
    >
      <motion.span
        key={isLight ? 'sun' : 'moon'}
        /* Keep `initial` identical on server and client: switching it on
           `useReducedMotion()` caused a hydration style mismatch for users
           with reduced motion. A zero duration still snaps straight to rest. */
        initial={{ opacity: 0, rotate: -30, scale: 0.8 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.18, ease: 'easeOut' }}
        className="inline-flex items-center justify-center"
      >
        {isLight ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </motion.span>
    </button>
  )
}
