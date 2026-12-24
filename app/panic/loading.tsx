export default function PanicLoading() {
  return (
    <div
      data-world="panic"
      aria-busy="true"
      aria-label="Loading Panic Mode"
      className="min-h-screen w-full"
      style={{ backgroundColor: 'var(--world-bg)' }}
    >
      <div
        className="h-28 border-b"
        style={{
          backgroundColor: 'var(--world-surface)',
          borderColor: 'var(--world-border)',
        }}
      />

      <main className="mx-auto max-w-4xl animate-pulse px-4 py-8 sm:px-6">
        <div className="flex flex-wrap justify-between gap-3">
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-7 w-12 rounded-full bg-foreground/10" />
            ))}
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-7 w-10 rounded-full bg-foreground/10" />
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-xl border p-5"
              style={{
                backgroundColor: 'var(--world-surface)',
                borderColor: 'var(--world-border)',
              }}
            >
              <div className="flex gap-2">
                <div className="h-4 w-8 rounded bg-foreground/10" />
                <div className="h-4 w-20 rounded-full bg-foreground/10" />
              </div>
              <div className="mt-3 h-5 w-10/12 rounded bg-foreground/10" />
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
