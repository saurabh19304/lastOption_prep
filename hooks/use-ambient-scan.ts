'use client'

import { useEffect, useState, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'

export interface UseAmbientScanOptions {
  /** Number of rows/items to cycle through. */
  count: number
  /** Milliseconds between index steps. Default: 3400. */
  intervalMs?: number
  /** Pause cycling (e.g. while user hovers the showcase). */
  paused?: boolean
  /** Container ref observed via IntersectionObserver so off-screen timers never run. */
  containerRef?: RefObject<HTMLElement | null>
}

/**
 * Gently cycles an active index across a showcase's rows while visible in the viewport.
 * Automatically pauses when `paused` is true, when off-screen, or under reduced motion.
 */
export function useAmbientScan({
  count,
  intervalMs = 3400,
  paused = false,
  containerRef,
}: UseAmbientScanOptions): number {
  const prefersReduced = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = containerRef?.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { threshold: 0.15 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [containerRef])

  useEffect(() => {
    if (prefersReduced || paused || !inView || count <= 1) return

    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count)
    }, intervalMs)

    return () => window.clearInterval(id)
  }, [prefersReduced, paused, inView, count, intervalMs])

  if (prefersReduced || count <= 0) return 0
  return activeIndex % count
}
