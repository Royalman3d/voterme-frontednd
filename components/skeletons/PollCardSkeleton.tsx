export function PollCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="grid h-full grid-rows-[minmax(0,38%)_minmax(0,1fr)] gap-2 overflow-hidden rounded-xl border border-stone-300 bg-[#ede8dd] p-2 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:grid-rows-[minmax(0,1fr)]"
    >
      {/* LEFT PANEL — image + category + closes + title placeholders */}
      <div className="relative flex min-h-0 flex-col justify-between overflow-hidden rounded-xl bg-stone-300/50 p-6 lg:p-8">
        <div className="flex items-center justify-between gap-3">
          <div className="h-6 w-28 animate-pulse rounded-full bg-stone-400/40" />
          <div className="h-3 w-20 animate-pulse rounded bg-stone-400/40" />
        </div>

        <div className="mt-6 space-y-3">
          <div className="h-3 w-20 animate-pulse rounded bg-stone-400/40" />
          <div className="h-7 w-full animate-pulse rounded bg-stone-400/40" />
          <div className="h-7 w-4/5 animate-pulse rounded bg-stone-400/40" />
        </div>
      </div>

      {/* RIGHT PANEL — meta + context + options + footer placeholders */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-xl bg-white p-5 lg:p-7">
        {/* Meta bar */}
        <div className="flex flex-none items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div className="flex items-center gap-4">
            <div className="h-3 w-16 animate-pulse rounded bg-stone-200" />
            <div className="h-3 w-20 animate-pulse rounded bg-stone-200" />
          </div>
          <div className="h-5 w-14 animate-pulse rounded-full bg-stone-200" />
        </div>

        {/* Context + options */}
        <div className="min-h-0 flex-1 space-y-3 py-4">
          <div className="h-3 w-full animate-pulse rounded bg-stone-100" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-stone-100" />
          <div className="h-3 w-3/5 animate-pulse rounded bg-stone-100" />

          <div className="space-y-2 pt-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-lg border border-stone-200 bg-white px-4 py-3"
              >
                <div className="h-5 w-5 shrink-0 animate-pulse rounded-md bg-stone-200" />
                <div
                  className="h-4 animate-pulse rounded bg-stone-200"
                  style={{ width: `${65 + ((i * 17) % 25)}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-none items-center justify-between border-t border-stone-200 pt-3">
          <div className="h-3 w-14 animate-pulse rounded bg-stone-200" />
          <div className="h-5 w-28 animate-pulse rounded-full bg-stone-200" />
        </div>
      </div>
    </article>
  );
}
