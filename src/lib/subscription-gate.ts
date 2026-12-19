import { prisma } from "@/lib/prisma";

export async function checkAndConsumeAction(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { allowed: false, code: "UNAUTHORIZED" };

  // Paid subscribers bypass trial limits
  if (user.plan === "PRO" || user.plan === "AGENCY") {
    return { allowed: true };
  }

  // Check if trial expired
  if (user.plan === "TRIAL" && user.trialEndsAt && user.trialEndsAt < new Date()) {
    await prisma.user.update({
      where: { id: userId },
      data: { plan: "FREE" },
    });
    return { allowed: false, code: "TRIAL_EXPIRED" };
  }

  // Atomically increment usage only if under the cap
  if (user.plan === "TRIAL") {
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