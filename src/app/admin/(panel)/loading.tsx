export default function AdminPanelLoading() {
  return (
    <div className="space-y-6">
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-[var(--bg-tint-100)] overflow-hidden pointer-events-none">
        <div className="h-full w-1/3 bg-[var(--accent-400)] animate-pulse rounded-r-full" />
      </div>
      <div className="h-8 w-64 rounded-lg bg-[var(--bg-tint-100)] animate-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl bg-white border border-[var(--border-subtle)] animate-pulse"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white border border-[var(--border-subtle)] animate-pulse" />
    </div>
  );
}
