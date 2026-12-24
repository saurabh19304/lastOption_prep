import { Container } from '@/components/ui/section'

export default function RgpvLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading RGPV directory"
      className="min-h-screen bg-background pb-20 pt-24"
    >
      <Container className="max-w-5xl animate-pulse">
        <div className="h-3 w-36 rounded bg-surface" />
        <div className="mt-3 h-10 w-64 rounded-lg bg-surface" />
        <div className="mt-3 h-4 w-full max-w-xl rounded bg-surface" />

        <div className="mt-7 flex gap-2 border-b border-border pb-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-28 rounded-full bg-surface" />
          ))}
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-surface/40 p-4"
            >
              <div className="h-3 w-24 rounded bg-surface" />
              <div className="mt-4 space-y-2.5">
                <div className="h-7 rounded-lg bg-background/60" />
                <div className="h-7 rounded-lg bg-background/60" />
                <div className="h-7 rounded-lg bg-background/60" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </main>
  )
}
