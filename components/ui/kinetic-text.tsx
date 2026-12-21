'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, AnimatePresence } from 'motion/react'
import { cn } from '@/lib/utils'

/**
 * RevealHeadline: Animates lines upward on reveal
 */
export function RevealHeadline({ children, className, delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  const reducedMotion = useReducedMotion()
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: "some" })

  if (reducedMotion) return <div className={className}>{children}</div>

  return (
    <div ref={ref} className={cn("overflow-hidden inline-block align-bottom", className)}>
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={isInView ? { y: "0%", opacity: 1 } : {}}
        transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  )
}

/**
 * ScrambleCode: Scrambles text on view
 */
export function ScrambleCode({ text, className, durationMs = 280 }: { text: string, className?: string, durationMs?: number }) {
  const reducedMotion = useReducedMotion()
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })
  const [displayed, setDisplayed] = useState(text.split('').map(() => ''))
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-/'

  useEffect(() => {
    if (!isInView || reducedMotion) {
      setDisplayed(text.split(''))
      return
    }

    let frame = 0
    const totalFrames = Math.floor(durationMs / 16)

    const animate = () => {
      frame++
      const progress = frame / totalFrames
      const current = text.split('').map((char, i) => {
        if (progress >= 1 || (i / text.length) < progress) return char
        return chars[Math.floor(Math.random() * chars.length)]
      })
      setDisplayed(current)
      if (frame < totalFrames) requestAnimationFrame(animate)
    }
    animate()
  }, [isInView, text, durationMs, reducedMotion])

  return (
    <span ref={ref} className={cn("font-mono", className)}>
      {displayed.join('')}
    </span>
  )
}

/**
 * RollingNumber: Rolls digits vertically
 */
export function RollingNumber({ value, className }: { value: number | string, className?: string }) {
  return (
    <span className={cn("inline-flex overflow-hidden font-mono num-tabular", className)}>
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/**
 * RollLink: Pure CSS slot-roll link
 */
export function RollLink({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={cn("group relative inline-block overflow-hidden cursor-pointer", className)}>
      <span className="block transition-transform duration-200 ease-out group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 block translate-y-full transition-transform duration-200 ease-out group-hover:translate-y-0 text-[#F5F2EB]"
      >
        {children}
      </span>
    </span>
  )
}