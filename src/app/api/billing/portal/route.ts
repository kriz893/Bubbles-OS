import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';
import { AuthError, requireDbUser } from '@/lib/auth-guard';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const dbUser = await requireDbUser();
    const user = await prisma.user.findUnique({
      where: { id: dbUser.id },
      select: { stripeCustomerId: true },
    });

    if (!user?.stripeCustomerId) {
      return NextResponse.json(
        { error: 'No active Stripe billing account found for this user.' },
        { status: 400 }
      );
    }

    const origin = new URL(req.url).origin;
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${origin}/dashboard`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('[Billing Portal Error]:', error);
    return NextResponse.json({ error: 'Unable to open billing portal' }, { status: 500 });
  }
}