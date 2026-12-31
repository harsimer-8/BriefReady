export function AnalysisSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Analyzing project request"
      className="space-y-10"
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 border-y border-[#E8DED2] py-6">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <div className="h-3 w-20 rounded bg-[#E8DED2] animate-pulse" />
            <div className="h-7 w-10 rounded bg-[#E8DED2] animate-pulse" />
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="h-8 w-52 rounded bg-[#E8DED2] animate-pulse" />
        <div className="rounded-lg border border-[#E8DED2] bg-[#FFFFFF] overflow-hidden">
          <div className="h-12 border-b border-[#E8DED2] bg-[#F1EAE0] px-6 flex items-center">
            <div className="h-4 w-32 rounded bg-[#E8DED2] animate-pulse" />
          </div>
          <div className="divide-y divide-[#E8DED2]">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="px-6 py-5 space-y-2.5">
                <div className="h-4 w-56 rounded bg-[#E8DED2] animate-pulse" />
                <div className="h-3.5 w-3/4 rounded bg-[#F1EAE0] animate-pulse" />
                <div className="h-3.5 w-1/2 rounded bg-[#F1EAE0] animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="h-8 w-64 rounded bg-[#E8DED2] animate-pulse" />
        <div className="rounded-lg border border-[#E8DED2] bg-[#FFFFFF] divide-y divide-[#E8DED2]">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="px-6 py-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]"
            >
              <div className="space-y-2.5">
                <div className="h-5 w-4/5 rounded bg-[#E8DED2] animate-pulse" />
                <div className="h-4 w-full rounded bg-[#F1EAE0] animate-pulse" />
              </div>
              <div className="space-y-3">
                <div className="h-2 w-full rounded bg-[#E8DED2] animate-pulse" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-3 w-full rounded bg-[#F1EAE0] animate-pulse" />
                  <div className="h-3 w-full rounded bg-[#F1EAE0] animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
