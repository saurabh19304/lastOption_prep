'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useReducedMotion } from 'motion/react'
import { ArrowLeft, Compass } from 'lucide-react'
import { cn } from '@/lib/utils'

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@$?/\\'
const SCRAMBLE_MS = 700
const TICK_MS = 45

const NF_CSS = `
.nf-glow {
  background: radial-gradient(ellipse at center, rgba(255, 90, 54, 0.14) 0%, transparent 70%);
}
.nf-eyebrow {
  color: #FF5A36;
}
.nf-code {
  color: #F5F2EB;
}
.nf-ghost-a {
  color: #FF5A36;
  mix-blend-mode: screen;
}
.nf-ghost-b {
  color: #F97316;
  mix-blend-mode: screen;
}
.nf-title {
  color: #F5F2EB;
}
.nf-accent {
  color: #FF5A36;
}
.nf-desc {
  color: #A6A09A;
}
.nf-btn-primary {
  background-color: #FF5A36;
  color: #FFFFFF;
}
.nf-btn-primary:hover {
  background-color: #FF6B4A;
}
.nf-btn-secondary {
  background-color: #141210;
  border-color: rgba(245, 242, 235, 0.12);
  color: #F5F2EB;
}
.nf-btn-secondary:hover {
  background-color: #1C1917;
  border-color: rgba(245, 242, 235, 0.22);
}

html.light .nf-glow {
  background: radial-gradient(ellipse at center, rgba(232, 74, 39, 0.09) 0%, transparent 70%);
}
html.light .nf-eyebrow {
  color: #B83214;
}
html.light .nf-code {
  color: var(--lo-ink, #181615);
}
html.light .nf-ghost-a {
  color: #E84A27;
  mix-blend-mode: multiply;
}
html.light .nf-ghost-b {
  color: #EA580C;
  mix-blend-mode: multiply;
}
html.light .nf-title {
  color: var(--lo-ink, #181615);
}
html.light .nf-accent {
  color: #E84A27;
}
html.light .nf-desc {
  color: var(--lo-body, #57524D);
}
html.light .nf-btn-primary {
  background-color: #D13D1C;
  color: #FFFFFF;
}
html.light .nf-btn-primary:hover {
  background-color: #B83214;
}
html.light .nf-btn-secondary {
  background-color: var(--lo-surface, #F2EDE6);
  border-color: rgba(24, 22, 21, 0.12);
  color: var(--lo-ink, #181615);
}
html.light .nf-btn-secondary:hover {
  background-color: var(--lo-surface-hover, #EAE3DA);
}
`

function useScramble(text: string) {
  const reducedMotion = Boolean(useReducedMotion())
  const [display, setDisplay] = useState(text)
  const rafRef = useRef<number | null>(null)
  const runningRef = useRef(false)

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    runningRef.current = false
  }, [])

  const replay = useCallback(() => {
    if (reducedMotion || runningRef.current) {
      if (reducedMotion) setDisplay(text)
      return
    }

    runningRef.current = true
    const start = performance.now()
    let lastTick = 0

    const step = (now: number) => {
      const elapsed = now - start
      if (elapsed >= SCRAMBLE_MS) {
        setDisplay(text)
        runningRef.current = false
        rafRef.current = null
        return
      }

      if (now - lastTick >= TICK_MS) {
        lastTick = now
        const settled = Math.floor((elapsed / SCRAMBLE_MS) * text.length)
        let next = ''
        for (let i = 0; i < text.length; i++) {
          if (i < settled || text[i] === ' ') {
            next += text[i]
          } else {
            next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          }
        }
        setDisplay(next)
      }

      rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)
  }, [reducedMotion, text])

  useEffect(() => {
    setDisplay(text)
    if (!reducedMotion) {
      replay()
    }
    return stop
  }, [reducedMotion, replay, stop, text])

  return { display: reducedMotion ? text : display, replay }
}

export interface NotFoundGlitchProps {
  className?: string
  code?: string
  eyebrow?: string
  titlePrefix?: string
  titleAccent?: string
  description?: string
  primaryHref?: string
  primaryLabel?: string
  secondaryHref?: string
  secondaryLabel?: string
}

export function NotFoundGlitch({
  className,
  code = '404',
  eyebrow = 'ERROR 404 · OUT OF SYLLABUS',
  titlePrefix = 'This page is',
  titleAccent = 'out of syllabus.',
  description = "The subject code or route you opened doesn't exist — or hasn't been tagged yet.",
  primaryHref = '/',
  primaryLabel = 'Back to Home',
  secondaryHref = '/#preview',
  secondaryLabel = 'Browse Preview',
}: NotFoundGlitchProps) {
  const { display, replay } = useScramble(code)

  return (
    <section
      className={cn(
        'relative flex min-h-[calc(100vh-8rem)] w-full flex-col items-center justify-center gap-7 overflow-hidden bg-background px-6 py-24 text-center',
        className,
      )}
    >
      <style>{NF_CSS}</style>

      {/* Subtle overhead coral horizon glow */}
      <div
        aria-hidden="true"
        className="nf-glow pointer-events-none absolute left-1/2 top-[-10rem] h-[28rem] w-[52rem] max-w-[130vw] -translate-x-1/2 rounded-full blur-3xl"
      />

      <p className="nf-eyebrow text-kicker relative z-10 font-mono text-xs uppercase tracking-[0.18em]">
        {eyebrow}
      </p>

      {/* Synchronized single-loop chromatic 404 */}
      <div
        onPointerEnter={replay}
        className="group relative z-10 cursor-default select-none font-mono font-bold tabular-nums leading-none tracking-tighter [font-size:clamp(5.5rem,18vw,11.5rem)]"
      >
        <h1 className="nf-code relative z-10">
          <span className="sr-only">Error {code} — page not found</span>
          <span aria-hidden="true">{display}</span>
        </h1>
        <span
          aria-hidden="true"
          className="nf-ghost-a pointer-events-none absolute inset-0 opacity-0 transition-[transform,opacity] duration-200 group-hover:translate-x-[3px] group-hover:opacity-75 motion-reduce:hidden"
        >
          {display}
        </span>
        <span
          aria-hidden="true"
          className="nf-ghost-b pointer-events-none absolute inset-0 opacity-0 transition-[transform,opacity] duration-200 group-hover:-translate-x-[3px] group-hover:opacity-65 motion-reduce:hidden"
        >
          {display}
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-3">
        <p className="nf-title font-display text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
          {titlePrefix}{' '}
          <span className="nf-accent font-editorial text-[1.12em] font-normal italic tracking-normal">
            {titleAccent}
          </span>
        </p>
        <p className="nf-desc max-w-md text-sm leading-relaxed sm:text-base">
          {description}
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={primaryHref}
          className="nf-btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-[background-color,transform] active:scale-[0.97]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {primaryLabel}
        </Link>
        <Link
          href={secondaryHref}
          className="nf-btn-secondary inline-flex h-11 items-center justify-center gap-2 rounded-full border px-6 text-sm font-medium transition-colors active:scale-[0.97]"
        >
          <Compass aria-hidden="true" className="h-4 w-4" />
          {secondaryLabel}
        </Link>
      </div>
    </section>
  )
}
