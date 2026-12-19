export function TrialBanner({
  trialEndsAt,
  used,
  limit,
}: {
  trialEndsAt: Date | null;
  used: number;
  limit: number;
}) {
  if (!trialEndsAt) return null;
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / 86_400_000)
  );

  return (
    <div className="flex items-center justify-between bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs">
      <span>
        Free Trial: <strong>{daysLeft} days left</strong> ({used}/{limit} AI actions used)
      </span>
      <a href="/billing" className="font-semibold underline">
        Upgrade to Agency Plan
      </a>
    </div>
  );
}