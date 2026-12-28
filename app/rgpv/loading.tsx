export default function RgpvLoading() {
  return (
    <main className="min-h-screen bg-background px-6 pb-20 pt-24">
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-3 w-40 rounded bg-surface" />
        <div className="h-9 w-2/3 rounded-lg bg-surface" />
        <div className="h-4 w-1/2 rounded bg-surface" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-36 rounded-2xl border border-border bg-surface/50" />
          ))}
        </div>
      </div>
    </main>
  )
}
