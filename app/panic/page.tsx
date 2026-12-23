import { PanicCockpit, type PanicMode } from '@/components/panic/panic-cockpit'

const VALID_MODES: readonly PanicMode[] = ['panic', 'safe-pass', 'mst']

export default async function PanicPage({
  searchParams,
}: {
  searchParams: Promise<{
    course?: string
    mode?: string
    h?: string
    hours?: string
    skip?: string
  }>
}) {
  const sp = await searchParams
  const initialCourse = sp.course ?? 'cs-701'
  const initialMode: PanicMode = VALID_MODES.includes(sp.mode as PanicMode)
    ? (sp.mode as PanicMode)
    : 'panic'
  const parsedHours = Number(sp.h ?? sp.hours ?? 6)
  const initialHours = Number.isFinite(parsedHours) ? parsedHours : 6
  const initialSkipUnits = sp.skip
    ? sp.skip
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
    : []

  return (
    <PanicCockpit
      initialCourse={initialCourse}
      initialMode={initialMode}
      initialHours={initialHours}
      initialSkipUnits={initialSkipUnits}
    />
  )
}
