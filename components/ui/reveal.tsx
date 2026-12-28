'use client'

import type React from 'react'
import { motion, useReducedMotion, type Variants } from 'motion/react'

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const

export type RevealGroupProps = {
  children: React.ReactNode
  className?: string
  stagger?: number
  delay?: number
  trigger?: 'view' | 'mount'
}

export function RevealGroup({
  children,
  className,
  stagger = 0.06,
  delay = 0,
  trigger = 'view',
}: RevealGroupProps) {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  const variants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  }

  if (trigger === 'mount') {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export type RevealItemProps = {
  children: React.ReactNode
  className?: string
  blur?: boolean
  y?: number
  duration?: number
}

export function RevealItem({
  children,
  className,
  blur = false,
  y = 16,
  duration = 0.55,
}: RevealItemProps) {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  const variants: Variants = {
    hidden: {
      opacity: 0,
      y,
      ...(blur ? { filter: 'blur(6px)' } : {}),
    },
    visible: {
      opacity: 1,
      y: 0,
      ...(blur ? { filter: 'blur(0px)' } : {}),
      transition: { duration, ease: REVEAL_EASE },
    },
  }

  return (
    <motion.div variants={variants} className={className}>
      {children}
    </motion.div>
  )
}

export type BlurFadeProps = {
  children: React.ReactNode
  className?: string
  delay?: number
  duration?: number
  y?: number
  trigger?: 'view' | 'mount'
}

export function BlurFade({
  children,
  className,
  delay = 0,
  duration = 0.45,
  y = 14,
  trigger = 'view',
}: BlurFadeProps) {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  const motionProps = {
    initial: { opacity: 0, y, filter: 'blur(5px)' },
    transition: { duration, delay, ease: REVEAL_EASE },
    className,
  }

  if (trigger === 'mount') {
    return (
      <motion.div {...motionProps} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}>
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      {...motionProps}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -15% 0px' }}
    >
      {children}
    </motion.div>
  )
}
