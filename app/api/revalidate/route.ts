import { createHmac, timingSafeEqual } from 'node:crypto'
import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'

const MAX_CLOCK_SKEW_SECONDS = 300

function verifySignature(secret: string, timestamp: string, rawBody: string, providedHex: string): boolean {
  const expectedHex = createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex')

  const expectedBuf = Buffer.from(expectedHex, 'utf8')
  const providedBuf = Buffer.from(providedHex, 'utf8')
  if (expectedBuf.length !== providedBuf.length) {
    return false
  }
  return timingSafeEqual(expectedBuf, providedBuf)
}

export async function POST(request: Request) {
  const secret = process.env.MAIN_SITE_REVALIDATE_SECRET?.trim()
  if (!secret) {
    return NextResponse.json(
      { error: 'Revalidation secret is not configured' },
      { status: 503 },
    )
  }

  const timestampHeader = request.headers.get('x-lastoption-timestamp')?.trim() ?? ''
  const signatureHeader = request.headers.get('x-lastoption-signature')?.trim() ?? ''

  if (!/^\d+$/.test(timestampHeader) || signatureHeader.length === 0) {
    return NextResponse.json(
      { error: 'Missing or invalid signature headers' },
      { status: 401 },
    )
  }

  const timestampSeconds = Number.parseInt(timestampHeader, 10)
  const nowSeconds = Math.floor(Date.now() / 1000)
  if (
    !Number.isFinite(timestampSeconds) ||
    Math.abs(nowSeconds - timestampSeconds) > MAX_CLOCK_SKEW_SECONDS
  ) {
    return NextResponse.json(
      { error: 'Revalidation timestamp expired' },
      { status: 401 },
    )
  }

  const rawBody = await request.text()
  if (!verifySignature(secret, timestampHeader, rawBody, signatureHeader)) {
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 401 },
    )
  }

  let parsed: { tags?: unknown; paths?: unknown }
  try {
    parsed = JSON.parse(rawBody) as { tags?: unknown; paths?: unknown }
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body' },
      { status: 400 },
    )
  }

  const appliedTags: string[] = []
  if (Array.isArray(parsed.tags)) {
    for (const tag of parsed.tags) {
      if (typeof tag === 'string' && tag.trim().length > 0) {
        const cleanTag = tag.trim()
        revalidateTag(cleanTag)
        appliedTags.push(cleanTag)
      }
    }
  }

  const appliedPaths: string[] = []
  if (Array.isArray(parsed.paths)) {
    for (const path of parsed.paths) {
      if (typeof path === 'string' && path.startsWith('/')) {
        revalidatePath(path)
        appliedPaths.push(path)
      }
    }
  }

  return NextResponse.json({
    revalidated: true,
    tags: appliedTags,
    paths: appliedPaths,
    timestamp: Date.now(),
  })
}
