import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { stripe } from '@/lib/stripe';

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  const searchParams = req.nextUrl.searchParams;
  const sessionId = searchParams.get('session_id');

  if (!userId) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  if (sessionId) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      if (session.payment_status === 'paid' && session.customer) {
        await db.user.update({
          where: { clerkId: userId },
          data: {
            stripeCustomerId: session.customer as string,
            // Update active subscription state/tier here
          },
        });
      }
    } catch (error) {
      console.error('Stripe lazy sync error:', error);
    }
  }

  // Clean redirect to workspace without session_id in the URL
  return NextResponse.redirect(new URL('/workspace', req.url));
}