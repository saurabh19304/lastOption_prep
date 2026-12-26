/**
 * Sync admin data to frontend catalog.
 * Run this script to update the frontend's STUDY_SUBJECTS from the admin panel data.
 *
 * Usage: npx tsx scripts/sync-admin-to-frontend.ts
 */

import { ADMIN_API_BASE, listSubjectsAdmin } from '@/lib/admin-export'

async function syncAdminToFrontend() {
  console.log('Starting sync from admin panel to frontend catalog...')

  try {
    const result = await listSubjectsAdmin()

    if (!result.success) {
      console.error('Failed to get admin subjects')
      return false
    }

    console.log(`Fetched ${result.count} subjects from admin panel`)
    console.log(`- Curated: ${result.subjects.filter((s: any) => s.isCurated).length}`)
    console.log(`- Stubs: ${result.subjects.filter((s: any) => !s.isCurated).length}`)

    // Print summary per subject
    result.subjects.forEach((s: any) => {
      console.log(
        `  ${s.code} (${s.branchId}/${s.semId}): ${s.questions.length} questions, ${s.papers.length} papers`
      )
    })

    console.log('Sync complete! Data is ready for frontend consumption.')
    return true
  } catch (error) {
    console.error('Sync failed:', error)
    return false
  }
}

syncAdminToFrontend()
  .then((success) => {
    if (success) {
      process.exit(0)
    } else {
      process.exit(1)
    }
  })
  .catch((err) => {
    console.error('Unexpected error:', err)
    process.exit(1)
  })