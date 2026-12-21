'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'lastoption-theme'

export function ThemeToggle({ className }: { className?: string }) {
  const [isLight, setIsLight] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    setIsLight(document.documentElement.classList.contains('light'))
  }, [])

  const toggle = () => {
    const nextLight = !document.documentElement.classList.contains('light')
    document.documentElement.classList.toggle('light', nextLight)
    setIsLight(nextLight)
    try {
      localStorage.setItem(STORAGE_KEY, nextLight ? 'light' : 'dark')
    } catch {
      // Ignore storage errors (private mode / quota).
    }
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
        initial={reducedMotion ? false : { opacity: 0, rotate: -30, scale: 0.8 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.18, ease: 'easeOut' }}
        className="inline-flex items-center justify-center"
      >
        {isLight ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </motion.span>
    </button>
  )
}
