'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, AnimatePresence } from 'motion/react'
import { cn } from '@/lib/utils'

const HEADLINE_EASE = [0.22, 1, 0.36, 1] as const

/**
 * RevealHeadline: masks line(s) of text and slides them up smoothly.
 *
 * Renders <span>s so it stays valid inside headings, with vertical padding/
 * negative-margin compensation so descenders (g, y, p, q) and italic overhangs
 * never clip during or after the rise.
 *
 * Backward-compatible: omits `trigger` -> animates on mount (Hero default).
 * Pass `trigger="view"` for below-the-fold H2s, and `lines` for multi-line stagger.
 */
export function RevealHeadline({
  children,
  lines,
  className,
  delay = 0,
  stagger = 0.07,
  duration = 0.55,
  trigger = 'mount',
}: {
  children?: React.ReactNode
  lines?: readonly string[]
  className?: string
  delay?: number
  stagger?: number
  duration?: number
  trigger?: 'mount' | 'view'
}) {
  const reducedMotion = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  // Wait until the heading enters the lower-middle viewport before rising
  const isInView = useInView(ref, {
    once: true,
    amount: 'some',
    margin: '0px 0px -15% 0px',
  })

  if (lines?.length) {
    if (reducedMotion) {
      return (
        <span className={className}>
          {lines.map((line, i) => (
            <span key={`${line}-${i}`} className="block">
              {line}
            </span>
          ))}
        </span>
      )
    }

    const animateProp =
      trigger === 'view' ? (isInView ? { y: '0%', opacity: 1 } : {}) : { y: '0%', opacity: 1 }

    return (
      <span ref={ref} className={cn('block', className)}>
        {lines.map((line, i) => (
          <span
            key={`${line}-${i}`}
            className="block overflow-hidden pb-[0.08em] -mb-[0.08em]"
          >
            <motion.span
              className="block"
              initial={{ y: '100%', opacity: 0 }}
              animate={animateProp}
              transition={{
                duration,
                delay: delay + i * stagger,
                ease: HEADLINE_EASE,
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </span>
    )
  }

  if (reducedMotion) return <span className={className}>{children}</span>

  const animateProp =
    trigger === 'view' ? (isInView ? { y: '0%', opacity: 1 } : {}) : { y: '0%', opacity: 1 }

  return (
    <span
      ref={ref}
      className={cn(
        'inline-block overflow-hidden align-bottom',
        // breathing room for descenders (q, g, y, p) and italic overhang
        'px-[0.04em] pb-[0.14em] -mx-[0.04em] -mb-[0.14em]',
        className,
      )}
    >
      <motion.span
        className="block"
        initial={{ y: '100%', opacity: 0 }}
        animate={animateProp}
        transition={{ duration, delay, ease: HEADLINE_EASE }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/**
 * ScrambleCode: scrambles text into place once it scrolls into view.
 */
export function ScrambleCode({
  text,
  className,
  durationMs = 280,
}: {
  text: string
  className?: string
  durationMs?: number
}) {
  const reducedMotion = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true })
  // Start from the final text so the first paint is never blank.
  const [displayed, setDisplayed] = useState(() => text.split(''))
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const cancel = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }

    cancel()

    if (!isInView || reducedMotion) {
      setDisplayed(text.split(''))
      return cancel
    }

    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-/'
    const totalFrames = Math.max(1, Math.floor(durationMs / 16))
    const length = text.length || 1
    let frame = 0

    const tick = () => {
      frame++
      const progress = frame / totalFrames
      setDisplayed(
        text.split('').map((char, i) => {
          if (progress >= 1 || i / length < progress) return char
          return chars[Math.floor(Math.random() * chars.length)]
        }),
      )
      if (frame < totalFrames) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return cancel
  }, [isInView, text, durationMs, reducedMotion])

  return (
    <span ref={ref} className={cn('font-mono', className)}>
      <span aria-hidden="true">{displayed.join('')}</span>
      <span className="sr-only">{text}</span>
    </span>
  )
}

/**
 * RollingNumber: rolls digits vertically when the value changes.
 */
export function RollingNumber({
  value,
  className,
}: {
  value: number | string
  className?: string
}) {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) {
    return (
      <span className={cn('inline-flex font-mono num-tabular', className)}>
        {value}
      </span>
    )
  }

  return (
    <span className={cn('inline-flex overflow-hidden font-mono num-tabular', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
