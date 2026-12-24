'use client'

import {
  useCallback,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

export type ObsidianTone = 'coral' | 'gold' | 'neutral'

export interface ObsidianShowcaseFrameProps {
  children: ReactNode
  tone?: ObsidianTone
  backlight?: boolean
  /** Wraps inner content in pointer-events-none select-none so display mockups never feel like broken buttons. */
  displayOnly?: boolean
  /** Single crisp scroll-triggered entrance settle. Set false inside sticky scroll containers. */
  animateEntrance?: boolean
  /** Lets parents pause autonomous scanning while the user inspects the showcase. */
  onHoverChange?: (hovered: boolean) => void
  className?: string
  innerClassName?: string
}

/**
 * Flagship flat double-bezel showcase frame.
 * Zero 3D tilt, zero useState on pointer move — rim glow & sheen driven purely via CSS vars.
 */
export function ObsidianShowcaseFrame({
  children,
  tone = 'coral',
  backlight = true,
  displayOnly = true,
  animateEntrance = true,
  onHoverChange,
  className,
  innerClassName,
}: ObsidianShowcaseFrameProps) {
  const prefersReduced = useReducedMotion()
  const bezelRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (prefersReduced || e.pointerType === 'touch') return
      const bezel = bezelRef.current
      if (bezel) {
        const rect = bezel.getBoundingClientRect()
        bezel.style.setProperty('--glow-x', `${e.clientX - rect.left}px`)
        bezel.style.setProperty('--glow-y', `${e.clientY - rect.top}px`)
      }
      const inner = innerRef.current
      if (inner) {
        const rect = inner.getBoundingClientRect()
        inner.style.setProperty('--glow-x', `${e.clientX - rect.left}px`)
        inner.style.setProperty('--glow-y', `${e.clientY - rect.top}px`)
      }
    },
    [prefersReduced],
  )

  const frame = (
    <div
      data-os-tone={tone}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => onHoverChange?.(true)}
      onPointerLeave={() => onHoverChange?.(false)}
      className={cn('group/specimen relative', className)}
    >
      {backlight && tone !== 'neutral' ? (
        <div
          aria-hidden="true"
          className="os-backlight pointer-events-none absolute -inset-4 -z-10 rounded-[28px] opacity-55 blur-2xl transition-opacity duration-500 group-hover/specimen:opacity-90 motion-reduce:hidden"
        />
      ) : null}

      <div
        ref={bezelRef}
        className="os-bezel relative overflow-hidden rounded-[20px] p-[1px]"
      >
        <div
          aria-hidden="true"
          className="os-bezel-glow pointer-events-none absolute inset-0 rounded-[20px] opacity-0 transition-opacity duration-300 group-hover/specimen:opacity-100 motion-reduce:hidden"
        />

        <div className="os-bezel-well relative rounded-[19px] p-1.5">
          <div
            ref={innerRef}
            className={cn(
              'os-specimen-inner relative overflow-hidden rounded-[13px]',
              innerClassName,
            )}
          >
            <div
              className={cn(
                'relative z-10 h-full',
                displayOnly && 'pointer-events-none select-none',
              )}
            >
              {children}
            </div>

            <div
              aria-hidden="true"
              className="os-specimen-sheen pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover/specimen:opacity-100 motion-reduce:hidden"
            />
          </div>
        </div>
      </div>
    </div>
  )

  if (!animateEntrance || prefersReduced) {
    return frame
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {frame}
    </motion.div>
  )
}

export interface ObsidianCardGroupProps {
  children: ReactNode
  className?: string
}

/**
 * Lightweight parent wrapper that broadcasts --glow-x / --glow-y to every
 * child [data-obsidian-card] in a single pointer handler (zero React re-renders).
 */
export function ObsidianCardGroup({
  children,
  className,
}: ObsidianCardGroupProps) {
  const prefersReduced = useReducedMotion()
  const groupRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (prefersReduced || e.pointerType === 'touch') return
      const group = groupRef.current
      if (!group) return
      const cards = group.querySelectorAll<HTMLElement>('[data-obsidian-card]')
      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i]
        const rect = card.getBoundingClientRect()
        card.style.setProperty('--glow-x', `${e.clientX - rect.left}px`)
        card.style.setProperty('--glow-y', `${e.clientY - rect.top}px`)
      }
    },
    [prefersReduced],
  )

  return (
    <div
      ref={groupRef}
      data-obsidian-group=""
      onPointerMove={handlePointerMove}
      className={cn('group/obsidian-grid', className)}
    >
      {children}
    </div>
  )
}

export interface ObsidianCardProps {
  children: ReactNode
  tone?: ObsidianTone
  /** Adds a subtle -2px upward lift on hover. */
  interactive?: boolean
  /** Reveals a faint 16px top-right masked micro-grid on hover. */
  showGridTexture?: boolean
  as?: 'div' | 'article' | 'section'
  className?: string
  innerClassName?: string
}

/**
 * Reusable everyday Living Obsidian card.
 * Works standalone (tracks its own pointer) or synchronized inside <ObsidianCardGroup>.
 */
export function ObsidianCard({
  children,
  tone = 'coral',
  interactive = false,
  showGridTexture = false,
  as = 'div',
  className,
  innerClassName,
}: ObsidianCardProps) {
  const prefersReduced = useReducedMotion()
  const cardRef = useRef<HTMLElement>(null)

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (prefersReduced || e.pointerType === 'touch') return
      const el = cardRef.current
      if (!el || el.closest('[data-obsidian-group]')) return
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--glow-x', `${e.clientX - rect.left}px`)
      el.style.setProperty('--glow-y', `${e.clientY - rect.top}px`)
    },
    [prefersReduced],
  )

  const shellClass = cn(
    'os-card-shell group/obsidian-card relative overflow-hidden rounded-2xl p-[1px] transition-transform duration-200',
    interactive && 'hover:-translate-y-0.5',
    className,
  )

  const inner = (
    <>
      <div
        aria-hidden="true"
        className="os-card-glow pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover/obsidian-card:opacity-100 group-hover/obsidian-grid:opacity-100 motion-reduce:hidden"
      />
      <div
        className={cn(
          'os-card-inner relative h-full w-full overflow-hidden rounded-[15px]',
          innerClassName,
        )}
      >
        {showGridTexture ? (
          <div
            aria-hidden="true"
            className="os-card-grid pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/obsidian-card:opacity-100 motion-reduce:hidden"
          />
        ) : null}
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </>
  )

  if (as === 'article') {
    return (
      <article
        ref={cardRef as React.RefObject<HTMLElement>}
        data-obsidian-card=""
        data-os-tone={tone}
        onPointerMove={handlePointerMove}
        className={shellClass}
      >
        {inner}
      </article>
    )
  }

  if (as === 'section') {
    return (
      <section
        ref={cardRef as React.RefObject<HTMLElement>}
        data-obsidian-card=""
        data-os-tone={tone}
        onPointerMove={handlePointerMove}
        className={shellClass}
      >
        {inner}
      </section>
    )
  }

  return (
    <div
      ref={cardRef as React.RefObject<HTMLDivElement>}
      data-obsidian-card=""
      data-os-tone={tone}
      onPointerMove={handlePointerMove}
      className={shellClass}
    >
      {inner}
    </div>
  )
}
