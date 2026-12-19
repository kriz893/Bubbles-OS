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
    where: { id: userId },
    select: {
      stripeSubscriptionId: true,
      stripeCurrentPeriodEnd: true,
      stripeCustomerId: true,
      stripePriceId: true,
    },
  });

  if (!user) {
    return false;
  }

  const isValid =
    Boolean(user.stripePriceId) &&
    Boolean(user.stripeCurrentPeriodEnd) &&
    user.stripeCurrentPeriodEnd!.getTime() + DAY_IN_MS > Date.now();

  return isValid;
}