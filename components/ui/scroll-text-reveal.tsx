'use client'

import { Fragment, useRef } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { cn } from '@/lib/utils'

export type ScrollTextSegment = {
  /** Text chunk. Keep punctuation attached to its word (e.g., "left."). */
  text: string
  /** True applies the project's editorial italic font + brand coral (1–2 focal words max). */
  accent?: boolean
}

export type ScrollTextRevealProps = {
  segments: readonly ScrollTextSegment[]
  as?: 'p' | 'h2' | 'blockquote'
  className?: string
  inkClassName?: string
  accentClassName?: string
  /** Starting dim ghost opacity. Default: 0.18 (clamped 0.12–0.40; never 0). */
  minOpacity?: number
  /** Scroll progress slice per word for smooth wave overlap. Default: 0.22 (clamped 0.08–0.45). */
  windowSize?: number
}

type Token = {
  word: string
  accent: boolean
  key: string
}

function tokenizeSegments(segments: readonly ScrollTextSegment[]): {
  tokens: Token[]
  fullText: string
} {
  const tokens: Token[] = []
  segments.forEach((segment, segIndex) => {
    const words = segment.text.trim().split(/\s+/).filter(Boolean)
    words.forEach((word, wordIndex) => {
      tokens.push({
        word,
        accent: Boolean(segment.accent),
        key: `${segIndex}-${wordIndex}-${word}`,
      })
    })
  })
  return {
    tokens,
    fullText: tokens.map((t) => t.word).join(' '),
  }
}

type RevealWordProps = {
  word: string
  accent: boolean
  index: number
  total: number
  progress: MotionValue<number>
  minOpacity: number
  windowSize: number
  inkClassName: string
  accentClassName: string
}

function RevealWord({
  word,
  accent,
  index,
  total,
  progress,
  minOpacity,
  windowSize,
  inkClassName,
  accentClassName,
}: RevealWordProps) {
  const clampedMin = Math.min(Math.max(minOpacity, 0.12), 0.4)
  const clampedWindow = Math.min(Math.max(windowSize, 0.08), 0.45)
  const maxIndex = Math.max(1, total - 1)
  const start = total <= 1 ? 0 : (index / maxIndex) * (1 - clampedWindow)
  const end = total <= 1 ? 1 : Math.min(1, start + clampedWindow)

  const opacity = useTransform(progress, [start, end], [clampedMin, 1])

  return (
    <motion.span
      style={{ opacity }}
      className={accent ? `${accentClassName} pr-[0.06em]` : inkClassName}
    >
      {word}
    </motion.span>
  )
}

function StaticScrollText({
  as: Tag,
  tokens,
  fullText,
  className,
  inkClassName,
  accentClassName,
}: {
  as: 'p' | 'h2' | 'blockquote'
  tokens: Token[]
  fullText: string
  className?: string
  inkClassName: string
  accentClassName: string
}) {
  return (
    <Tag className={className}>
      <span className="sr-only">{fullText}</span>
      <span aria-hidden="true">
        {tokens.map((token, index) => (
          <Fragment key={token.key}>
            <span
              className={
                token.accent ? `${accentClassName} pr-[0.06em]` : inkClassName
              }
            >
              {token.word}
            </span>
            {index < tokens.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  )
}

function AnimatedScrollText({
  as: Tag,
  tokens,
  fullText,
  className,
  inkClassName,
  accentClassName,
  minOpacity,
  windowSize,
}: {
  as: 'p' | 'h2' | 'blockquote'
  tokens: Token[]
  fullText: string
  className?: string
  inkClassName: string
  accentClassName: string
  minOpacity: number
  windowSize: number
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.45'],
  })

  return (
    <div ref={containerRef} className="relative">
      <Tag className={className}>
        <span className="sr-only">{fullText}</span>
        <span aria-hidden="true">
          {tokens.map((token, index) => (
            <Fragment key={token.key}>
              <RevealWord
                word={token.word}
                accent={token.accent}
                index={index}
                total={tokens.length}
                progress={scrollYProgress}
                minOpacity={minOpacity}
                windowSize={windowSize}
                inkClassName={inkClassName}
                accentClassName={accentClassName}
              />
              {index < tokens.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </span>
      </Tag>
    </div>
  )
}

const DEFAULT_INK = 'text-foreground'
const DEFAULT_ACCENT =
  'font-editorial italic font-normal text-primary text-[1.12em] tracking-normal'

export function ScrollTextReveal({
  segments,
  as = 'p',
  className,
  inkClassName = DEFAULT_INK,
  accentClassName = DEFAULT_ACCENT,
  minOpacity = 0.18,
  windowSize = 0.22,
}: ScrollTextRevealProps) {
  const prefersReducedMotion = Boolean(useReducedMotion())
  const { tokens, fullText } = tokenizeSegments(segments)
  const mergedClassName = cn(className)

  if (prefersReducedMotion) {
    return (
      <StaticScrollText
        as={as}
        tokens={tokens}
        fullText={fullText}
        className={mergedClassName}
        inkClassName={inkClassName}
        accentClassName={accentClassName}
      />
    )
  }

  return (
    <AnimatedScrollText
      as={as}
      tokens={tokens}
      fullText={fullText}
      className={mergedClassName}
      inkClassName={inkClassName}
      accentClassName={accentClassName}
      minOpacity={minOpacity}
      windowSize={windowSize}
    />
  )
}
