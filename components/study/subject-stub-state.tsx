import Link from 'next/link'
import { ArrowRight, BookOpen, Clock } from 'lucide-react'
import {
  getCuratedSubjects,
  getSubjectsFor,
  isSubjectCurated,
  type BranchId,
  type SemesterId,
  type StudySubject,
  type StudyTab,
} from '@/lib/data/study-catalog'
import { TAB_TITLE_LABEL } from '@/lib/seo/rgpv-schema'
import { getCanonicalSubjectPath } from '@/lib/study-navigation'

export interface SubjectStubStateProps {
  branchId: BranchId
  semId: SemesterId
  subject: StudySubject
  tab: StudyTab
}

/**
 * Study-first, high-readability placeholder for index-only subject stubs.
 * Surfaces up to 3 fully analyzed subjects so students can jump straight into
 * verified study material without hitting a dead end.
 */
export function SubjectStubState({
  branchId,
  semId,
  subject,
  tab,
}: SubjectStubStateProps) {
  const siblings = getSubjectsFor(branchId, semId)
  const curatedPool = getCuratedSubjects()
  const orderedRecommended = [
    ...siblings.filter(
      (item) => item.slug !== subject.slug && isSubjectCurated(item),
    ),
    ...curatedPool.filter(
      (item) =>
        item.slug !== subject.slug &&
        !siblings.some((sib) => sib.slug === item.slug),
    ),
  ].slice(0, 3)

  const feedbackHref = `/feedback?category=missing-pyq&subject=${encodeURIComponent(subject.code)}`

  return (
    <div className="space-y-7">
      <div className="pb-1">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[var(--world-accent)] sm:text-[13px]">
          {subject.code} · Analysis in progress
        </p>
        <h1 className="mt-2.5 text-balance font-display text-3xl font-bold tracking-[-0.03em] text-[var(--world-text)] sm:text-[2.45rem] sm:leading-[1.12]">
          {subject.title} ({subject.code}) — {TAB_TITLE_LABEL[tab]}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-[1.65] text-[var(--world-muted)] sm:text-[17px]">
          {subject.entitySummary}
        </p>
      </div>

      <section className="study-surface rounded-[20px] border p-6 sm:p-9">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--world-accent-border)] bg-[var(--world-accent-soft)] text-[var(--world-accent)]">
            <Clock aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--world-text)] sm:text-2xl">
              Indexing in progress
            </h2>
            <p className="mt-2 max-w-[66ch] text-base leading-[1.68] text-[var(--world-muted)] sm:text-[17px]">
              We publish repeat counts, ranked questions, solved PYQs, and
              revision sheets only after checking the actual RGPV papers for a
              subject. Nothing here is estimated — this page stays an index
              entry until that analysis is complete.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 sm:pl-[4.25rem]">
          <Link
            href={feedbackHref}
            className="study-panic-cta inline-flex h-12 items-center gap-2 rounded-xl px-6 text-[15px] font-semibold transition-colors"
          >
            Request priority / send papers
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            href={`/rgpv/${branchId}/${semId}`}
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--world-border-strong)] bg-[var(--world-elevated)] px-5 text-[15px] font-medium text-[var(--world-text)] transition-colors hover:border-[var(--world-accent-border)]"
          >
            <BookOpen aria-hidden="true" className="h-4 w-4" />
            Browse semester subjects
          </Link>
        </div>
      </section>

      {orderedRecommended.length > 0 ? (
        <section className="space-y-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--world-muted)]">
            Fully analyzed right now
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {orderedRecommended.map((item) => {
              const href = getCanonicalSubjectPath(
                item.branchId,
                item.semId,
                item.slug,
                'questions',
              )
              return (
                <Link
                  key={item.code}
                  href={href}
                  className="study-surface group flex h-full flex-col justify-between gap-5 rounded-[20px] border p-6 transition-colors hover:border-[var(--world-accent-border)]"
                >
                  <div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--world-accent)] sm:text-[13px]">
                      {item.code}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-bold leading-snug tracking-[-0.02em] text-[var(--world-text)] group-hover:text-[var(--world-accent)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 font-mono text-xs tabular-nums text-[var(--world-muted)] sm:text-[13px]">
                      {item.papersChecked} papers · {item.repeatRatePercent}% repeat
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--world-accent)] sm:text-[13px]">
                    Open subject
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      ) : null}
    </div>
  )
}
