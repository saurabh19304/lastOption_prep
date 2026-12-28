import { permanentRedirect } from 'next/navigation'
import {
  SLUG_TO_TAB,
  getCanonicalSubjectPath,
  normalizeBranchSlug,
  normalizeSemSlug,
  normalizeSubjectSlug,
} from '@/lib/study-navigation'

/**
 * Zero-breakage redirect handler for ALL legacy `/study/...` URLs:
 * - `/study` → `/rgpv`
 * - `/study/rgpv/cse/sem-6` → `/rgpv/cse/sem-6`
 * - `/study/rgpv/cse/sem-6?subject=cs-601&tab=pyq` → `/rgpv/cse/sem-6/cs-601/pyq`
 * - `/study/rgpv/cse/sem-7/cs-701/important-questions` → `/rgpv/cse/sem-7/cs-701`
 */
export default async function LegacyStudyRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>
  searchParams: Promise<{ subject?: string; tab?: string }>
}) {
  const { slug = [] } = await params
  const sp = await searchParams

  if (slug.length === 0) {
    permanentRedirect('/rgpv')
  }

  // Strip optional leading `rgpv` segment from old `/study/rgpv/...` URLs
  const segments = slug[0]?.toLowerCase() === 'rgpv' ? slug.slice(1) : slug
  const branchId = segments[0] ? normalizeBranchSlug(segments[0]) : null
  const semId = segments[1] ? normalizeSemSlug(segments[1]) : null
  const subjectSlug = segments[2]
    ? normalizeSubjectSlug(segments[2])
    : sp.subject
      ? normalizeSubjectSlug(sp.subject)
      : null
  const rawTab = segments[3] ?? sp.tab ?? 'questions'
  const tab = SLUG_TO_TAB[rawTab.toLowerCase()] ?? 'questions'

  if (!branchId) {
    permanentRedirect('/rgpv')
  }

  if (!semId) {
    permanentRedirect(`/rgpv/${branchId}`)
  }

  if (subjectSlug) {
    permanentRedirect(
      getCanonicalSubjectPath(branchId, semId, subjectSlug, tab),
    )
  }

  permanentRedirect(`/rgpv/${branchId}/${semId}`)
}
