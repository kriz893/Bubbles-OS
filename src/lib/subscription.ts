'use server';

import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';

const DAY_IN_MS = 86_400_000;

export async function checkSubscription(): Promise<boolean> {
  const { userId } = await auth();

  if (!userId) {
    return false;
  }

  const user = await db.user.findUnique({
    where: { clerkId: userId },
    select: {
      subscriptionStatus: true,
      stripeSubscriptionId: true,
      stripeCurrentPeriodEnd: true,
      trialEndsAt: true,
      stripePriceId: true,
    },
  });

  if (!user) {
    return false;
  }

  const status = user.subscriptionStatus;
  const now = Date.now();

  if (status === 'active') {
    return (
      Boolean(user.stripePriceId) &&
      Boolean(user.stripeCurrentPeriodEnd) &&
      user.stripeCurrentPeriodEnd!.getTime() + DAY_IN_MS > now
    );
  }

  if (status === 'trialing') {
    const trialEnd = user.trialEndsAt ?? user.stripeCurrentPeriodEnd;
    return Boolean(trialEnd) && trialEnd!.getTime() + DAY_IN_MS > now;
  }

  return false;
}