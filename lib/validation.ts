/* Shared Zod schemas — imported by both the client forms (for instant inline
   validation) and the route handlers (as the authoritative check). */

import { z } from 'zod'

/* ----------------------------- Contact ----------------------------- */

export const CONTACT_INTENTS = [
  'general',
  'collab',
  'copyright',
  'press',
] as const
export type ContactIntent = (typeof CONTACT_INTENTS)[number]

const emailField = z
  .string()
  .trim()
  .max(160, 'That email address is a little too long.')
  .pipe(z.email('Enter a valid email address, like you@college.edu.'))

export const contactSchema = z.object({
  intent: z.enum(CONTACT_INTENTS, {
    error: 'Pick what your message is about.',
  }),
  name: z
    .string()
    .trim()
    .min(2, 'Please tell us your name.')
    .max(80, 'Please keep your name under 80 characters.'),
  email: emailField,
  message: z
    .string()
    .trim()
    .min(10, 'Add a little more detail (at least 10 characters).')
    .max(4000, 'Please keep your message under 4,000 characters.'),
  /* Honeypot: real users never fill this. Route handlers drop submissions
     with a non-empty value silently. */
  company: z.string().max(200).optional().default(''),
})

export type ContactInput = z.infer<typeof contactSchema>

/* ----------------------------- Feedback ----------------------------- */

export const FEEDBACK_CATEGORIES = [
  'wrong-answer',
  'missing-pyq',
  'bug',
  'feature',
] as const
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number]

export const FEEDBACK_SENTIMENTS = ['frustrated', 'neutral', 'loving'] as const
export type FeedbackSentiment = (typeof FEEDBACK_SENTIMENTS)[number]

export const FEEDBACK_SOURCES = ['feedback-page', 'study', 'panic'] as const
export type FeedbackSource = (typeof FEEDBACK_SOURCES)[number]

const optionalEmail = z
  .union([
    z.literal(''),
    z
      .string()
      .trim()
      .max(160, 'That email address is a little too long.')
      .pipe(z.email('That email does not look right — or leave it blank.')),
  ])
  .optional()

export const feedbackSchema = z
  .object({
    category: z.enum(FEEDBACK_CATEGORIES, {
      error: 'Pick the kind of feedback you are sending.',
    }),
    message: z
      .string()
      .trim()
      .min(8, 'Add a few words so we know what to fix.')
      .max(4000, 'Please keep it under 4,000 characters.'),
    /* Missing Subject / PYQ context */
    branch: z.string().trim().max(60).optional().default(''),
    semester: z.string().trim().max(60).optional().default(''),
    subjectCode: z.string().trim().max(30).optional().default(''),
    /* Question context (from the in-app popover or URL prefill) */
    subjectTitle: z.string().trim().max(120).optional().default(''),
    questionId: z.string().trim().max(80).optional().default(''),
    questionText: z.string().trim().max(500).optional().default(''),
    /* Bug context */
    device: z.string().trim().max(200).optional().default(''),
    /* Optional extras */
    sentiment: z
      .union([z.enum(FEEDBACK_SENTIMENTS), z.literal('')])
      .optional(),
    email: optionalEmail,
    source: z.enum(FEEDBACK_SOURCES).optional().default('feedback-page'),
    company: z.string().max(200).optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.category === 'missing-pyq' && !data.subjectCode) {
      ctx.addIssue({
        code: 'custom',
        path: ['subjectCode'],
        message: 'Add the subject code so we know which paper to look for.',
      })
    }
    if (data.category === 'bug' && data.device.trim().length < 2) {
      ctx.addIssue({
        code: 'custom',
        path: ['device'],
        message: 'Tell us the device and browser you were using.',
      })
    }
  })

export type FeedbackInput = z.infer<typeof feedbackSchema>

/* Flatten Zod issues into `{ field: firstMessage }` for inline display. */
export function getFieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '_form'
    if (!errors[key]) errors[key] = issue.message
  }
  return errors
}
