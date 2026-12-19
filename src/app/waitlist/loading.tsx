export default function WaitlistLoading() {
  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-16 dark:bg-neutral-950 animate-pulse">
      <div className="mx-auto max-w-xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="h-4 w-24 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-4 w-28 rounded bg-neutral-200 dark:bg-neutral-800" />
        </div>

        <div className="space-y-3">
          <div className="h-6 w-36 rounded-full bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-9 w-4/5 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-4 w-2/3 rounded bg-neutral-200 dark:bg-neutral-800" />
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="h-5 w-48 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-10 rounded-lg bg-neutral-100 dark:bg-neutral-900" />
            <div className="h-10 rounded-lg bg-neutral-100 dark:bg-neutral-900" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-10 rounded-lg bg-neutral-100 dark:bg-neutral-900" />
            <div className="h-10 rounded-lg bg-neutral-100 dark:bg-neutral-900" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="h-9 rounded-lg bg-neutral-100 dark:bg-neutral-900" />
            <div className="h-9 rounded-lg bg-neutral-100 dark:bg-neutral-900" />
            <div className="h-9 rounded-lg bg-neutral-100 dark:bg-neutral-900" />
          </div>
          <div className="h-11 w-full rounded-lg bg-neutral-200 dark:bg-neutral-800" />
        </div>
      </div>
    </main>
  );
}