import type { SubjectFaqItem } from '@/lib/seo/rgpv-schema'

export interface SubjectFaqProps {
  items: SubjectFaqItem[]
}

/**
 * Visible subject FAQ. Rendered from the exact same items as the FAQPage
 * JSON-LD (`buildSubjectFaqItems`) so visible copy and structured data match.
 */
export function SubjectFaq({ items }: SubjectFaqProps) {
  if (items.length === 0) return null

  return (
    <section
      aria-labelledby="subject-faq-heading"
      className="study-surface mt-8 rounded-2xl border p-5 sm:p-6"
    >
      <h2
        id="subject-faq-heading"
        className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--world-text)]"
      >
        Frequently asked questions
      </h2>
      <div className="mt-2 divide-y divide-[var(--world-border)]">
        {items.map((item) => (
          <div key={item.question} className="py-4 first:pt-2 last:pb-0">
            <h3 className="text-sm font-semibold leading-snug text-[var(--world-text)]">
              {item.question}
            </h3>
            <p className="mt-1.5 font-reading text-[15px] leading-relaxed text-[var(--world-muted)]">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
