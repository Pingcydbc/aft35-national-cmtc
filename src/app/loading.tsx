export default function Loading() {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-[#e0f2fe]/80 overflow-hidden pointer-events-none">
      <div className="h-full w-1/3 bg-[#38bdf8] animate-pulse rounded-r-full" />
    </div>
  );
}
