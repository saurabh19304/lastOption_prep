import type { ApiSearchResponse } from './backend-types'

function getPublicApiBase(): string | null {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim()
  return raw && raw.length > 0 ? raw.replace(/\/+$/, '') : null
}

export async function searchSubjectsLive(
  q: string,
  branch?: string,
): Promise<ApiSearchResponse | null> {
  const base = getPublicApiBase()
  if (!base) return null
  const trimmed = q.trim()
  if (!trimmed) return null

  const params = new URLSearchParams({ q: trimmed })
  if (branch) params.set('branch', branch.trim().toLowerCase())

  try {
    const res = await fetch(`${base}/v1/catalog/search?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(3500),
    })
    if (!res.ok) return null
    return (await res.json()) as ApiSearchResponse
  } catch {
    return null
  }
}

export interface PublicFeedbackPayload {
  category: 'wrong-answer' | 'missing-pyq' | 'bug' | 'feature'
  subjectCode?: string
  branchSlug?: string
  semester?: number
  message: string
  reporterEmail?: string
  pageUrl?: string
  website?: string
}

export async function submitPublicFeedback(
  payload: PublicFeedbackPayload,
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const base = getPublicApiBase()
  if (!base) {
    return { ok: false, error: 'Backend API URL is not configured' }
  }

  try {
    const res = await fetch(`${base}/v1/public/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...payload, website: payload.website ?? '' }),
      signal: AbortSignal.timeout(5000),
    })
    const data = (await res.json().catch(() => ({}))) as {
      id?: string
      accepted?: boolean
      error?: { message?: string }
    }
    if (!res.ok) {
      return { ok: false, error: data.error?.message ?? 'Could not submit feedback' }
    }
    return { ok: true, id: data.id }
  } catch {
    return { ok: false, error: 'Network error submitting feedback' }
  }
}

export interface PublicContactPayload {
  name: string
  email: string
  subject: string
  message: string
  website?: string
}

export async function submitPublicContact(
  payload: PublicContactPayload,
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const base = getPublicApiBase()
  if (!base) {
    return { ok: false, error: 'Backend API URL is not configured' }
  }

  try {
    const res = await fetch(`${base}/v1/public/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...payload, website: payload.website ?? '' }),
      signal: AbortSignal.timeout(5000),
    })
    const data = (await res.json().catch(() => ({}))) as {
      id?: string
      accepted?: boolean
      error?: { message?: string }
    }
    if (!res.ok) {
      return { ok: false, error: data.error?.message ?? 'Could not submit message' }
    }
    return { ok: true, id: data.id }
  } catch {
    return { ok: false, error: 'Network error submitting message' }
  }
}
