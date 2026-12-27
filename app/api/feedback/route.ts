import { NextResponse } from 'next/server'
import { feedbackSchema, getFieldErrors } from '@/lib/validation'
import { createReference, deliverSubmission } from '@/lib/notify'

export const runtime = 'nodejs'

function getHoneypot(body: unknown): string {
  if (typeof body !== 'object' || body === null) return ''
  const value = (body as Record<string, unknown>).company
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request body.' },
      { status: 400 },
    )
  }

  // Honeypot: silently accept, never deliver.
  if (getHoneypot(body)) {
    return NextResponse.json({ ok: true, reference: createReference('F') })
  }

  const parsed = feedbackSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Please check the highlighted fields.',
        fieldErrors: getFieldErrors(parsed.error),
      },
      { status: 422 },
    )
  }

  const reference = createReference('F')
  const backendUrl = process.env.BACKEND_API_URL?.trim().replace(/\/+$/, '')

  if (backendUrl) {
    try {
      const semMatch = parsed.data.semester.match(/([1-8])/)
      const semester = semMatch ? Number(semMatch[1]) : undefined
      const res = await fetch(`${backendUrl}/v1/public/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          category: parsed.data.category,
          subjectCode: parsed.data.subjectCode || undefined,
          branchSlug: parsed.data.branch || undefined,
          semester,
          message: parsed.data.message,
          reporterEmail: parsed.data.email || undefined,
          pageUrl: parsed.data.source,
          website: '',
        }),
        signal: AbortSignal.timeout(4000),
      })
      if (res.ok) {
        const data = (await res.json()) as { id?: string }
        return NextResponse.json({ ok: true, reference: data.id || reference })
      }
      console.warn(`[api/feedback] backend returned HTTP ${res.status}, falling back`)
    } catch (error) {
      console.warn('[api/feedback] backend unreachable, falling back:', error)
    }
  }

  try {
    await deliverSubmission({
      kind: 'feedback',
      reference,
      data: parsed.data,
    })
  } catch (error) {
    console.error('[api/feedback] unexpected delivery error:', error)
  }

  return NextResponse.json({ ok: true, reference })
}
