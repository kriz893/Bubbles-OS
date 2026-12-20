import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('Missing STRIPE_SECRET_KEY');
  }
  return new Stripe(key);
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  const sessionId = req.nextUrl.searchParams.get('session_id');

  if (!userId) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  if (sessionId) {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['subscription'],
      });

      const isCompletedCheckout = session.status === 'complete';
      const isPaidOrTrial =
        session.payment_status === 'paid' ||
        session.payment_status === 'no_payment_required' ||
        session.payment_status === 'unpaid';

      const customerId =
        typeof session.customer === 'string'
          ? session.customer
          : session.customer?.id;

      const subscription =
        session.subscription && typeof session.subscription !== 'string'
          ? session.subscription
          : null;

      if (isCompletedCheckout && isPaidOrTrial && customerId) {
        const subscriptionStatus = subscription?.status ?? 'active';
        const firstItem = subscription?.items.data[0];
        const priceId = firstItem?.price?.id ?? undefined;
        const periodEndUnix = firstItem?.current_period_end;

        await db.user.update({
          where: { clerkId: userId },
          data: {
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscription?.id ?? undefined,
            stripePriceId: priceId,
            subscriptionStatus,
            stripeCurrentPeriodEnd: periodEndUnix
              ? new Date(periodEndUnix * 1000)
              : undefined,
            hadTrial: subscriptionStatus === 'trialing' ? true : undefined,
          },
        });
      }
    } catch (error) {
      console.error('Stripe lazy sync error:', error);
    }
  }

  return NextResponse.redirect(new URL('/workspace', req.url));
}