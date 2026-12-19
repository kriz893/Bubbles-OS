export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans animate-pulse">
      {/* Header Bar Skeleton */}
      <header className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 rounded-full bg-slate-800" />
          <div className="h-5 w-28 rounded bg-slate-800" />
          <div className="h-5 w-24 rounded bg-slate-900 border border-slate-800" />
        </div>

        {/* Center Orb Skeleton */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-slate-800" />
          <div className="h-3 w-32 rounded bg-slate-800" />
        </div>

        {/* Right Nav Skeleton */}
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-20 rounded bg-slate-800" />
          <div className="h-7 w-24 rounded bg-slate-800" />
          <div className="h-7 w-24 rounded bg-slate-800" />
        </div>
      </header>

      {/* Main Split Workspace Skeleton */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Controls Skeleton */}
        <div className="w-full md:w-1/3 border-r border-slate-800 p-5 flex flex-col gap-5 bg-slate-900/30">
          <div className="space-y-2.5 pb-4 border-b border-slate-800">
            <div className="h-3 w-28 rounded bg-slate-800" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-8 rounded-lg bg-slate-800" />
              <div className="h-8 rounded-lg bg-slate-800" />
              <div className="h-8 rounded-lg bg-slate-800" />
            </div>
            <div className="h-8 w-full rounded-xl bg-slate-900 border border-slate-800" />
            <div className="h-8 w-full rounded-xl bg-slate-900 border border-slate-800" />
            <div className="h-9 w-full rounded-xl bg-slate-800" />
          </div>

          <div className="space-y-2">
            <div className="h-3 w-36 rounded bg-slate-800" />
            <div className="h-28 w-full rounded-lg bg-slate-900 border border-slate-800" />
          </div>

          <div className="h-10 w-full rounded-lg bg-slate-800" />
        </div>

        {/* Right Preview Sandbox Skeleton */}
        <div className="flex-1 bg-slate-950 p-4 flex flex-col">
          <div className="flex-1 rounded-lg border border-slate-800/80 bg-slate-900/20 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-slate-800/70 pb-4">
              <div className="h-4 w-40 rounded bg-slate-800" />
              <div className="flex gap-2">
                <div className="h-6 w-16 rounded bg-slate-800" />
                <div className="h-6 w-16 rounded bg-slate-800" />
              </div>
            </div>

            <div className="my-auto mx-auto flex flex-col items-center gap-3 text-center">
              <div className="h-10 w-10 rounded-full bg-slate-800" />
              <div className="h-4 w-56 rounded bg-slate-800" />
              <div className="h-3 w-40 rounded bg-slate-900" />
            </div>

            <div className="h-3 w-32 rounded bg-slate-900" />
          </div>
        </div>
      </main>

      {/* Footer Skeleton */}
      <footer className="border-t border-slate-800 bg-slate-900/60 px-6 py-2.5 flex items-center justify-between">
        <div className="h-3 w-64 rounded bg-slate-800" />
        <div className="flex gap-4">
          <div className="h-3 w-16 rounded bg-slate-800" />
          <div className="h-3 w-28 rounded bg-slate-800" />
          <div className="h-3 w-16 rounded bg-slate-800" />
        </div>
      </footer>
    </div>
  );
}