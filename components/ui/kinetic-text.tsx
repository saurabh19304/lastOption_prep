'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, AnimatePresence } from 'motion/react'
import { cn } from '@/lib/utils'

/**
 * RevealHeadline: masks a line of text and slides it up on reveal.
 *
 * Renders a <span> so it stays valid inside headings, and adds a small
 * padding/negative-margin pair so descenders and italic overhangs are not
 * clipped by the mask.
 */
export function RevealHeadline({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reducedMotion = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, amount: 'some' })

  if (reducedMotion) return <span className={className}>{children}</span>

  return (
    <span
      ref={ref}
      className={cn(
        'inline-block overflow-hidden align-bottom',
        // breathing room for descenders (q, g, y) and italic overhang
        'px-[0.04em] pb-[0.14em] -mx-[0.04em] -mb-[0.14em]',
        className,
      )}
    >
      <motion.span
        className="block"
        initial={{ y: '100%', opacity: 0 }}
        animate={isInView ? { y: '0%', opacity: 1 } : {}}
        transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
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
