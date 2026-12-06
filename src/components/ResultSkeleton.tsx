export function ResultSkeleton() {
  return (
    <section
      aria-label="Loading media details"
      aria-busy="true"
      className="bg-[#111114] border border-[#27272A] rounded-2xl p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left media preview & metadata skeleton */}
        <div className="lg:col-span-5 space-y-4">
          <div className="aspect-video w-full rounded-xl skeleton-shimmer border border-[#27272A]" />

          <div className="space-y-2.5">
            <div className="h-3 w-24 rounded skeleton-shimmer" />
            <div className="h-4 w-3/4 rounded skeleton-shimmer" />
            <div className="h-4 w-[45%] rounded skeleton-shimmer" />
            <div className="pt-1 flex items-center gap-3">
              <div className="h-3.5 w-24 rounded skeleton-shimmer" />
              <div className="h-3.5 w-20 rounded skeleton-shimmer" />
            </div>
          </div>
        </div>

        {/* Right tabs & format rows skeleton */}
        <div className="lg:col-span-7 space-y-3">
          <div className="h-10 w-64 max-w-full rounded-xl skeleton-shimmer border border-[#27272A]" />

          <div className="space-y-2.5">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-[52px] w-full rounded-xl bg-[#09090B] border border-[#27272A] px-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-4 h-4 rounded skeleton-shimmer shrink-0" />
                  <div className="h-4 w-28 rounded skeleton-shimmer" />
                  <div className="h-3.5 w-16 rounded skeleton-shimmer" />
                </div>
                <div className="h-8 w-24 rounded-lg skeleton-shimmer shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
