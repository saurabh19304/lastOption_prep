import 'server-only'

export type BackendResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number | 'UNREACHABLE' }

export interface FetchBackendOptions {
  tags: string[]
  revalidate?: number
}

const REQUEST_TIMEOUT_MS = 15000

export async function fetchBackend<T>(
  path: string,
  opts: FetchBackendOptions,
): Promise<BackendResult<T>> {
  const baseUrl = process.env.BACKEND_API_URL?.trim()
  if (!baseUrl) {
    return { ok: false, status: 'UNREACHABLE' }
  }

  const normalizedBase = baseUrl.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }

  const internalKey = process.env.INTERNAL_SSR_API_KEY?.trim()
  if (internalKey) {
    headers['x-internal-key'] = internalKey
  }

  try {
    const res = await fetch(`${normalizedBase}${normalizedPath}`, {
      method: 'GET',
      headers,
      next: {
        revalidate: opts.revalidate ?? 300,
        tags: opts.tags,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })

    if (res.status === 404) {
      return { ok: false, status: 404 }
    }

    if (!res.ok) {
      if (res.status >= 500) {
        console.warn(`[backend-client] ${normalizedPath} returned HTTP ${res.status}`)
        return { ok: false, status: 'UNREACHABLE' }
      }
      return { ok: false, status: res.status }
    }

    const data = (await res.json()) as T
    return { ok: true, data }
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err)
    console.warn(`[backend-client] ${normalizedPath} unreachable: ${reason}`)
    return { ok: false, status: 'UNREACHABLE' }
  }
}
