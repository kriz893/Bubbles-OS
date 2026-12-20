'use server';

import { auth, currentUser } from '@clerk/nextjs/server';
import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';

export async function createCheckoutSession(priceId: string) {
  const { userId } = await auth();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (!userId) {
    redirect(`${appUrl}/sign-in?redirect_url=/pricing`);
  }

  let clerkUser = null;
  try {
    clerkUser = await currentUser();
  } catch (err) {
    console.error('Clerk API fetch failed in checkout, using fallback session data:', err);
  }

  const userEmail = clerkUser?.emailAddresses[0]?.emailAddress || `${userId}@placeholder-clerk.user`;

  // 1. Look up existing user by clerkId, id, or email
  let user = await db.user.findFirst({
    where: {
      OR: [
        { clerkId: userId },
        { id: userId },
        { email: userEmail },
      ],
    },
  });

  // 2. Link existing user or create a new user record
  if (user) {
    if (!user.clerkId) {
      user = await db.user.update({
        where: { id: user.id },
        data: { clerkId: userId },
      });
    }
  } else {
    user = await db.user.create({
      data: {
        clerkId: userId,
        email: userEmail,
        name: clerkUser ? `${clerkUser?.firstName || ''} ${clerkUser?.lastName || ''}`.trim() : 'User',
      },
    });
  }

  const sessionData: any = {
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    metadata: {
      userId,
    },
    subscription_data: {
      metadata: {
        userId,
      },
      // Give a 14-day free trial only if the user hasn't already had one
      ...(!user.hadTrial ? { trial_period_days: 14 } : {}),
    },
    // Routes through Lazy Sync Handler
    success_url: `${appUrl}/api/stripe/verify?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/pricing?canceled=true`,
  };

  if (user?.stripeCustomerId) {
    sessionData.customer = user.stripeCustomerId;
  } else if (userEmail) {
    sessionData.customer_email = userEmail;
  }

  const session = await stripe.checkout.sessions.create(sessionData);

  if (!session.url) {
    throw new Error('Failed to create checkout session');
  }

  redirect(session.url);
}

export async function createCustomerPortal() {
  const { userId } = await auth();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (!userId) {
    redirect(`${appUrl}/sign-in`);
  }

  let user = null;
  try {
    user = await db.user.findFirst({
      where: {
        OR: [
          { clerkId: userId },
          { id: userId },
        ],
      },
    });
  } catch (dbErr) {
    console.error('Database error in customer portal lookup:', dbErr);
  }

  if (!user?.stripeCustomerId) {
    throw new Error('No active Stripe customer found.');
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${appUrl}/workspace`,
  });

  if (!portalSession.url) {
    throw new Error('Failed to create billing portal session');
  }

  redirect(portalSession.url);
}