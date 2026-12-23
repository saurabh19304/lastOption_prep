'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

const HERO_WORDS = [
  'most-repeated',
  'previous-year',
  'most-important',
  'highest-mark',
  'night-before',
] as const

const INTERVAL_MS = 3000
const FLIP_EASE = [0.22, 1, 0.36, 1] as const

export interface RotatingHeroWordProps {
  className?: string
  /** Pause rotation externally (e.g., while the user is focused/typing in search). */
  paused?: boolean
}

/**
 * Locked-width inline 3D Card / Page Flip word rotator with smart pause controls.
 * Pauses automatically on: `paused` prop, reduced motion, scrolled out of view,
 * or hidden browser tab. Zero layout shift (`Find the` and `questions.` stay fixed).
 */
export function RotatingHeroWord({
  className,
  paused = false,
}: RotatingHeroWordProps) {
  const [index, setIndex] = useState(0)
  const [isTabHidden, setIsTabHidden] = useState(false)
  const slotRef = useRef<HTMLSpanElement>(null)
  const isInView = useInView(slotRef, { amount: 'some' })
  const reducedMotion = Boolean(useReducedMotion())

  useEffect(() => {
    const syncVisibility = () => {
      setIsTabHidden(document.visibilityState === 'hidden')
    }
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => document.removeEventListener('visibilitychange', syncVisibility)
  }, [])

  const shouldPause = paused || reducedMotion || !isInView || isTabHidden

  useEffect(() => {
    if (shouldPause) return
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_WORDS.length)
    }, INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [shouldPause])

  const wordClass =
    'col-start-1 row-start-1 justify-self-end whitespace-nowrap font-editorial italic font-normal text-primary text-[1.12em] tracking-normal pr-[0.06em] [transform-style:preserve-3d] [backface-visibility:hidden]'

  if (reducedMotion) {
    return (
      <span
        aria-live="off"
        className={cn('inline-grid items-baseline', className)}
      >
        <span className={wordClass}>repeat</span>
      </span>
    )
  }

  return (
    <span
      ref={slotRef}
      aria-live="off"
      className={cn(
        'relative inline-grid items-baseline [perspective:900px]',
        className,
      )}
    >
      {/* Invisible sizers lock exact slot width & baseline to the widest word */}
      {HERO_WORDS.map((word) => (
        <span
          key={`sizer-${word}`}
          aria-hidden="true"
          className={cn(wordClass, 'invisible pointer-events-none select-none')}
        >
          {word}
        </span>
      ))}

      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={HERO_WORDS[index]}
          initial={{ rotateX: 72, opacity: 0, y: 8 }}
          animate={{ rotateX: 0, opacity: 1, y: 0 }}
          exit={{ rotateX: -72, opacity: 0, y: -8 }}
          transition={{ duration: 0.36, ease: FLIP_EASE }}
          style={{ transformOrigin: '50% 55%' }}
          className={wordClass}
        >
          {HERO_WORDS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
