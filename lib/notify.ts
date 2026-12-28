/* Server-side delivery for contact + feedback submissions.

   Delivery is pluggable and env-driven (see `.env.example`):
   1. Resend REST API     → RESEND_API_KEY + CONTACT_TO_EMAIL (+ CONTACT_FROM_EMAIL)
   2. Webhook             → SUBMISSIONS_WEBHOOK_URL (JSON) or DISCORD_WEBHOOK_URL
   3. Console fallback    → structured log so forms work on day one

   Multiple channels can be active at once. Failures are logged and never
   thrown back at the student — the submission is always recorded in the
   server log so nothing is silently lost. */

import type { ContactInput, FeedbackInput } from '@/lib/validation'

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Short, human-readable reference like `LO-C-7KQ4X2`. */
export function createReference(prefix: 'C' | 'F'): string {
  const bytes = new Uint8Array(6)
  globalThis.crypto.getRandomValues(bytes)
  let code = ''
  for (const byte of bytes) {
    code += REF_ALPHABET[byte % REF_ALPHABET.length]
  }
  return `LO-${prefix}-${code}`
}

type DeliveryPayload =
  | {
      kind: 'contact'
      reference: string
      receivedAt: string
      data: ContactInput
    }
  | {
      kind: 'feedback'
      reference: string
      receivedAt: string
      data: FeedbackInput
    }

export interface DeliveryReport {
  reference: string
  channels: string[]
}

function contactSubject(payload: Extract<DeliveryPayload, { kind: 'contact' }>) {
  const { data, reference } = payload
  const label =
    data.intent === 'collab'
      ? 'Collab / Campus'
      : data.intent === 'copyright'
        ? 'Copyright / Removal'
        : data.intent === 'press'
          ? 'Press'
          : 'General'
  return `[Contact · ${label}] ${reference} — ${data.name}`
}

function contactText(payload: Extract<DeliveryPayload, { kind: 'contact' }>) {
  const { data, reference, receivedAt } = payload
  return [
    `Reference: ${reference}`,
    `Received: ${receivedAt}`,
    `Intent: ${data.intent}`,
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    '',
    'Message:',
    data.message,
  ].join('\n')
}

function feedbackSubject(
  payload: Extract<DeliveryPayload, { kind: 'feedback' }>,
) {
  const { data, reference } = payload
  const labels: Record<FeedbackInput['category'], string> = {
    'wrong-answer': 'Wrong answer / Typo',
    'missing-pyq': 'Missing subject / PYQ',
    bug: 'Bug / UI glitch',
    feature: 'Feature idea',
  }
  return `[Feedback · ${labels[data.category]}] ${reference}`
}

function feedbackText(payload: Extract<DeliveryPayload, { kind: 'feedback' }>) {
  const { data, reference, receivedAt } = payload
  const lines = [
    `Reference: ${reference}`,
    `Received: ${receivedAt}`,
    `Category: ${data.category}`,
    `Source: ${data.source}`,
  ]
  if (data.subjectCode) lines.push(`Subject code: ${data.subjectCode}`)
  if (data.subjectTitle) lines.push(`Subject title: ${data.subjectTitle}`)
  if (data.questionId) lines.push(`Question ID: ${data.questionId}`)
  if (data.questionText) lines.push(`Question: ${data.questionText}`)
  if (data.branch) lines.push(`Branch: ${data.branch}`)
  if (data.semester) lines.push(`Semester: ${data.semester}`)
  if (data.device) lines.push(`Device / browser: ${data.device}`)
  if (data.sentiment) lines.push(`Sentiment: ${data.sentiment}`)
  if (data.email) lines.push(`Reply email: ${data.email}`)
  lines.push('', 'Message:', data.message)
  return lines.join('\n')
}

function subjectFor(payload: DeliveryPayload) {
  return payload.kind === 'contact'
    ? contactSubject(payload)
    : feedbackSubject(payload)
}

function textFor(payload: DeliveryPayload) {
  return payload.kind === 'contact'
    ? contactText(payload)
    : feedbackText(payload)
}

async function postJson(url: string, body: unknown, headers: Record<string, string>) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`HTTP ${response.status} ${detail.slice(0, 200)}`)
  }
}

async function sendViaResend(payload: DeliveryPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  if (!apiKey || !to) return false

  const from =
    process.env.CONTACT_FROM_EMAIL || 'LastOption <onboarding@resend.dev>'
  const replyTo =
    payload.kind === 'contact'
      ? payload.data.email
      : payload.data.email || undefined

  await postJson(
    'https://api.resend.com/emails',
    {
      from,
      to: to
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
      subject: subjectFor(payload),
      text: textFor(payload),
      ...(replyTo ? { reply_to: replyTo } : {}),
    },
    { Authorization: `Bearer ${apiKey}` },
  )
  return true
}

async function sendViaWebhook(payload: DeliveryPayload): Promise<string[]> {
  const channels: string[] = []

  const genericUrl = process.env.SUBMISSIONS_WEBHOOK_URL
  if (genericUrl) {
    await postJson(genericUrl, {
      event: payload.kind === 'contact' ? 'contact.submitted' : 'feedback.submitted',
      reference: payload.reference,
      receivedAt: payload.receivedAt,
      kind: payload.kind,
      data: payload.data,
    }, {})
    channels.push('webhook')
  }

  const discordUrl = process.env.DISCORD_WEBHOOK_URL
  if (discordUrl) {
    const content = `${subjectFor(payload)}\n\n${textFor(payload)}`.slice(0, 1900)
    await postJson(discordUrl, { content, allowed_mentions: { parse: [] } }, {})
    channels.push('discord')
  }

  return channels
}

export async function deliverSubmission(
  input:
    | { kind: 'contact'; reference: string; data: ContactInput }
    | { kind: 'feedback'; reference: string; data: FeedbackInput },
): Promise<DeliveryReport> {
  const payload: DeliveryPayload = {
    ...input,
    receivedAt: new Date().toISOString(),
  }
  const channels: string[] = []

  // 1. Resend (primary email channel)
  try {
    if (await sendViaResend(payload)) channels.push('resend')
  } catch (error) {
    console.error('[notify] Resend delivery failed:', error)
  }

  // 2. Generic JSON webhook + Discord webhook
  try {
    channels.push(...(await sendViaWebhook(payload)))
  } catch (error) {
    console.error('[notify] Webhook delivery failed:', error)
  }

  // 3. Console fallback — always logs when nothing else succeeded, so the
  //    submission is recoverable from server logs on day one.
  if (channels.length === 0) {
    console.info(
      `[notify] ${payload.kind} submission stored in server log only:`,
      JSON.stringify(payload, null, 2),
    )
    channels.push('console')
  }

  return { reference: payload.reference, channels }
}
