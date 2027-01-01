export function AnalysisSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Analyzing project request"
      className="space-y-10"
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 border-y border-beige py-6">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <div className="h-3 w-20 rounded bg-beige animate-pulse" />
            <div className="h-7 w-10 rounded bg-beige animate-pulse" />
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="h-8 w-52 rounded bg-beige animate-pulse" />
        <div className="rounded-lg border border-beige bg-card overflow-hidden">
          <div className="h-12 border-b border-beige bg-ivory-deep px-6 flex items-center">
            <div className="h-4 w-32 rounded bg-beige animate-pulse" />
          </div>
          <div className="divide-y divide-beige">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="px-6 py-5 space-y-2.5">
                <div className="h-4 w-56 rounded bg-beige animate-pulse" />
                <div className="h-3.5 w-3/4 rounded bg-ivory-deep animate-pulse" />
                <div className="h-3.5 w-1/2 rounded bg-ivory-deep animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="h-8 w-64 rounded bg-beige animate-pulse" />
        <div className="rounded-lg border border-beige bg-card divide-y divide-beige">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="px-6 py-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]"
            >
              <div className="space-y-2.5">
                <div className="h-5 w-4/5 rounded bg-beige animate-pulse" />
                <div className="h-4 w-full rounded bg-ivory-deep animate-pulse" />
              </div>
              <div className="space-y-3">
                <div className="h-2 w-full rounded bg-beige animate-pulse" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-3 w-full rounded bg-ivory-deep animate-pulse" />
                  <div className="h-3 w-full rounded bg-ivory-deep animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
