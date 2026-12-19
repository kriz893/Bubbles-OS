import { prisma } from "@/lib/prisma";

type EffectivePlan = "PRO" | "TRIAL" | "FREE";

export async function checkAndConsumeAction(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { allowed: false, code: "UNAUTHORIZED" };

  const now = new Date();
  const hasActiveSubscription = Boolean(user.stripeSubscriptionId);
  const trialExpired = Boolean(user.trialEndsAt && user.trialEndsAt < now);

  const effectivePlan: EffectivePlan = hasActiveSubscription
    ? "PRO"
    : !trialExpired && user.trialActionLimit > 0
      ? "TRIAL"
      : "FREE";

  // Paid subscribers bypass trial limits
  if (effectivePlan === "PRO") {
    return { allowed: true };
  }

  // Check if trial expired
  if (trialExpired) {
    return { allowed: false, code: "TRIAL_EXPIRED" };
  }

  // Atomically increment usage only if under the cap
  if (effectivePlan === "TRIAL") {
    const updated = await prisma.user.updateMany({
      where: {
        id: userId,
        trialActionsUsed: { lt: user.trialActionLimit },
      },
      data: { trialActionsUsed: { increment: 1 } },
    });

    if (updated.count === 0) {
      return { allowed: false, code: "TRIAL_LIMIT_REACHED" };
    }
    return { allowed: true };
  }

  return { allowed: false, code: "UPGRADE_REQUIRED" };
}