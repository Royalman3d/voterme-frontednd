function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className="min-h-dvh bg-app px-4 py-10 sm:px-6 lg:px-9"
    >
      <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6">
        <div className="h-5 w-24 rounded-full bg-[#e6ebe3]" />
        <div className="h-10 w-72 rounded-xl bg-[#e6ebe3]" />
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-[#e6ebe3]" />
          ))}
        </div>
        <div className="h-72 rounded-card bg-[#e6ebe3]" />
      </div>
    </div>
  );
}

export default DashboardSkeleton;
