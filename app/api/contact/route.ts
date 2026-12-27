import { NextResponse } from 'next/server'
import { contactSchema, getFieldErrors } from '@/lib/validation'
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

  // Honeypot: bots that fill `company` get a plausible success and no delivery.
  if (getHoneypot(body)) {
    return NextResponse.json({ ok: true, reference: createReference('C') })
  }

  const parsed = contactSchema.safeParse(body)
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

  const reference = createReference('C')
  const backendUrl = process.env.BACKEND_API_URL?.trim().replace(/\/+$/, '')

  if (backendUrl) {
    try {
      const res = await fetch(`${backendUrl}/v1/public/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          subject: parsed.data.intent,
          message: parsed.data.message,
          website: '',
        }),
        signal: AbortSignal.timeout(4000),
      })
      if (res.ok) {
        const data = (await res.json()) as { id?: string }
        return NextResponse.json({ ok: true, reference: data.id || reference })
      }
      console.warn(`[api/contact] backend returned HTTP ${res.status}, falling back`)
    } catch (error) {
      console.warn('[api/contact] backend unreachable, falling back:', error)
    }
  }

  try {
    await deliverSubmission({
      kind: 'contact',
      reference,
      data: parsed.data,
    })
  } catch (error) {
    // deliverSubmission already falls back to logging; this is a last guard.
    console.error('[api/contact] unexpected delivery error:', error)
  }

  return NextResponse.json({ ok: true, reference })
}
