export default function PublicLoading() {
  return (
    <div className="min-h-[60vh]">
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-[var(--bg-tint-100)] overflow-hidden pointer-events-none">
        <div className="h-full w-1/3 bg-[var(--accent-400)] animate-pulse rounded-r-full" />
      </div>

      {/* Matching blue-sky hero placeholder so page never flashes blank white */}
      <section className="weave hero-wash py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <div className="h-4 w-40 rounded bg-white/15 animate-pulse" />
          <div className="h-9 w-72 sm:w-96 rounded-lg bg-white/20 animate-pulse" />
          <div className="h-4 w-64 sm:w-80 rounded bg-white/10 animate-pulse" />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-[var(--bg-tint-50)] border border-[var(--border-subtle)] animate-pulse"
            />
          ))}
        </div>
        <div className="h-48 rounded-2xl bg-[var(--bg-tint-50)]/60 border border-[var(--border-subtle)] animate-pulse" />
      </section>
    </div>
  );
}
