import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma'; // Adjust import path if needed
import DashboardUI from './DashboardUI';

// Keep false during the 14-day pilot so users aren't blocked from /dashboard.
// Set to true once live Pro billing is finalized and enforced.
const STRICT_SUBSCRIPTION_GATE = false;

export default async function DashboardPage() {
  // 1. Check Clerk Authentication
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in?redirect_url=/dashboard');
  }

  // 2. Query Database for Active Subscription / Trial Status
  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { subscriptionStatus: true },
  });

  const isSubscribed =
    user?.subscriptionStatus === 'ACTIVE' ||
    user?.subscriptionStatus === 'TRIALLING';

  // 3. Only redirect to /pricing when strict billing enforcement is turned on
  if (STRICT_SUBSCRIPTION_GATE && !isSubscribed) {
    redirect('/pricing?reason=subscription_required');
  }

  // 4. Render the client console UI
  return <DashboardUI />;
}