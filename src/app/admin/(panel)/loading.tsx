export default function AdminPanelLoading() {
  return (
    <div className="space-y-6">
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-[#fee2e2] overflow-hidden pointer-events-none">
        <div className="h-full w-1/3 bg-[#e3a72f] animate-pulse rounded-r-full" />
      </div>
      <div className="h-8 w-64 rounded-lg bg-[#fee2e2] animate-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl bg-white border border-[#e6e3d9] animate-pulse"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white border border-[#e6e3d9] animate-pulse" />
    </div>
  );
}
