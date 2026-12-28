'use client'

import { useCallback, useEffect, useState } from 'react'

export const UNIT_PARAM_EVENT = 'lastoption-unit-change'

let historyPatched = false

/**
 * Next's client router updates the URL with `history.pushState` /
 * `replaceState`, which does not emit `popstate`. Wrapping those two methods
 * once lets same-route link navigations (e.g. clicking the active subject or
 * the base Important Questions tab from `?unit=2`) notify every subscriber.
 */
function ensureHistoryEvents() {
  if (typeof window === 'undefined' || historyPatched) return
  historyPatched = true
  try {
    const history = window.history
    const originalPush = history.pushState
    const originalReplace = history.replaceState

    history.pushState = function patchedPushState(
      this: History,
      ...args: Parameters<History['pushState']>
    ) {
      const result = originalPush.apply(this, args)
      queueMicrotask(() => window.dispatchEvent(new Event(UNIT_PARAM_EVENT)))
      return result
    }

    history.replaceState = function patchedReplaceState(
      this: History,
      ...args: Parameters<History['replaceState']>
    ) {
      const result = originalReplace.apply(this, args)
      queueMicrotask(() => window.dispatchEvent(new Event(UNIT_PARAM_EVENT)))
      return result
    }
  } catch {
    // Ignore immutable history objects (sandboxed frames).
  }
}

function readUnitParam(): string {
  if (typeof window === 'undefined') return 'all'
  try {
    const params = new URLSearchParams(window.location.search)
    return params.get('unit') ?? 'all'
  } catch {
    return 'all'
  }
}

/**
 * Lightweight replacement for `useSearchParams()` on Study Mode pages.
 *
 * Subject routes are statically generated; reading the unit filter directly
 * from `window.location` avoids forcing the whole page into a Suspense /
 * client-rendered search-params bailout while keeping the filter URL-driven.
 * Updates use `history.replaceState` (no server round-trip) and notify every
 * subscriber through a custom browser event.
 */
export function useUnitParam() {
  const [unit, setUnit] = useState('all')

  useEffect(() => {
    ensureHistoryEvents()
    const sync = () => setUnit(readUnitParam())
    sync()
    window.addEventListener('popstate', sync)
    window.addEventListener(UNIT_PARAM_EVENT, sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener(UNIT_PARAM_EVENT, sync)
    }
  }, [])

  const setUnitParam = useCallback((nextUnit: string) => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    if (nextUnit === 'all') url.searchParams.delete('unit')
    else url.searchParams.set('unit', nextUnit)
    try {
      window.history.replaceState(
        window.history.state,
        '',
        `${url.pathname}${url.search}${url.hash}`,
      )
    } catch {
      // Ignore history errors (sandboxed iframes / file protocol).
    }
    window.dispatchEvent(new Event(UNIT_PARAM_EVENT))
  }, [])

  return [unit, setUnitParam] as const
}
