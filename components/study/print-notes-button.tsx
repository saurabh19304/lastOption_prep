'use client'

import { Printer } from 'lucide-react'

export function PrintNotesButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="study-no-print inline-flex items-center gap-1.5 rounded-lg border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--world-accent)] transition-opacity hover:opacity-85"
    >
      <Printer aria-hidden="true" className="h-3.5 w-3.5" />
      Print / Save PDF
    </button>
  )
}
