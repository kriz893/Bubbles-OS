import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';
import Stripe from 'stripe';

export const dynamic = 'force-dynamic';

function getPeriodEnd(subscription: Stripe.Subscription): Date | null {
  const itemPeriodEnd = subscription.items.data[0]?.current_period_end;
  const legacyPeriodEnd = (subscription as unknown as { current_period_end?: number })
    .current_period_end;
  const unix = itemPeriodEnd ?? legacyPeriodEnd;
  return unix ? new Date(unix * 1000) : null;
}

export async function POST(req: Request) {
  const body = await req.text();
  const headerList = await headers();
  const signature = headerList.get('stripe-signature') || '';

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return new Response(`Webhook Error: ${errorMessage}`, { status: 400 });
  }

  // 1. Handle completed checkout session (initial trial or paid signup)
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    if (session.subscription) {
      const subscription = await stripe.subscriptions.retrieve(
        session.subscription as string
      );
      const clerkId = session.metadata?.userId;

      if (clerkId) {
        const periodEnd = getPeriodEnd(subscription);

        await db.user.update({
          where: { clerkId },
          data: {
            stripeCustomerId: session.customer as string,
            stripeSubscriptionId: subscription.id,
            stripePriceId: subscription.items.data[0]?.price.id ?? null,
            subscriptionStatus: subscription.status,
            stripeCurrentPeriodEnd: periodEnd,
            hadTrial: subscription.status === 'trialing' ? true : undefined,
            trialEndsAt: subscription.trial_end
              ? new Date(subscription.trial_end * 1000)
              : undefined,
          },
        });
      }
    }
  }

  // 2. Handle renewals, trial-to-active conversions, and status changes
  if (event.type === 'customer.subscription.updated') {
    const subscription = event.data.object as Stripe.Subscription;
    const periodEnd = getPeriodEnd(subscription);

    await db.user.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: {
        stripePriceId: subscription.items.data[0]?.price.id ?? null,
        subscriptionStatus: subscription.status,
        stripeCurrentPeriodEnd: periodEnd,
        trialEndsAt: subscription.trial_end
          ? new Date(subscription.trial_end * 1000)
          : undefined,
      },
    });
  }

  // 3. Handle canceled / deleted subscription
  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription;

    await db.user.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: {
        stripeSubscriptionId: null,
        stripePriceId: null,
        subscriptionStatus: 'expired',
        stripeCurrentPeriodEnd: null,
      },
    });
  }

  return NextResponse.json({ received: true });
}