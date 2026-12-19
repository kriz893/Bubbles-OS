import Link from 'next/link';
import { checkSubscription } from '@/lib/subscription';
import { createCheckoutSession, createCustomerPortal } from '@/actions/stripe';
import { BackToParentButton } from '@/Components/BackToParentButton';
import { Check } from 'lucide-react';

const PRO_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || 'price_123456789';

// Keep false during pilot outreach until your final Pro price is locked in.
// Set to true when you are ready to display live final pricing and trigger Stripe Checkout.
const PILOT_PRICING_FINALIZED = false;
const PRO_DISPLAY_AMOUNT = '$20';
const PRO_BILLING_PERIOD = '/month';

export default async function PricingPage() {
  const isPro = await checkSubscription();

  // Explicit action wrapper for Checkout
  async function handleCheckout() {
    'use server';
    await createCheckoutSession(PRO_PRICE_ID);
  }

  // Explicit action wrapper for Customer Portal
  async function handlePortal() {
    'use server';
    await createCustomerPortal();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Top Navigation */}
        <div className="flex items-center justify-between mb-8">
          <BackToParentButton
            variant="home"
            label="← Back to Bubbles OS"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          />
          <Link
  href="/workspace"
  className="w-full py-3 px-4 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition text-center block"
>
  Start 14-Day Free Trial → Workspace
</Link>
        </div>

        {/* Page Heading */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300 mb-4">
            {PILOT_PRICING_FINALIZED
              ? 'Plans & Billing'
              : 'Pilot Preview • Final Pricing TBD'}
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-white mb-3">
            Choose the right plan for Bubbles AI
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            {PILOT_PRICING_FINALIZED
              ? 'Unlock advanced features, faster responses, and dedicated cloud compute.'
              : 'We are currently running our 14-day free trial pilot (up to 100 AI actions, no card required). Final Pro pricing is previewed below while we onboard pilot agencies.'}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Starter / Trial Card */}
          <div className="border border-slate-800 rounded-2xl p-8 bg-slate-900 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                {PILOT_PRICING_FINALIZED ? 'Starter' : 'Pilot Trial'}
              </h2>
              <p className="text-slate-300 text-sm mb-6">
                {PILOT_PRICING_FINALIZED
                  ? 'Essential features for casual users.'
                  : '14-day free trial for agencies — 100 AI actions, no card required.'}
              </p>

              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-4xl font-extrabold text-white">$0</span>
                <span className="text-sm font-medium text-slate-300">
                  {PILOT_PRICING_FINALIZED ? '/month' : '/ 14-day trial'}
                </span>
              </div>

              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  14-day free trial (up to 100 AI actions)
                </li>
                <li className="flex items-center gap-3 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  Live URL, GitHub &amp; CMS pathway testing
                </li>
                <li className="flex items-center gap-3 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  Preview sandbox &amp; instant share links
                </li>
              </ul>
            </div>

            {PILOT_PRICING_FINALIZED ? (
              <button
                type="button"
                disabled
                className="w-full py-3 px-4 rounded-xl font-medium bg-slate-800 text-slate-400 cursor-not-allowed text-center"
              >
                {isPro ? 'Included' : 'Current Plan'}
              </button>
            ) : (
              <Link
                href="/waitlist"
                className="w-full py-3 px-4 rounded-xl font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition text-center block"
              >
                Join 14-Day Pilot Waitlist
              </Link>
            )}
          </div>

          {/* Pro Cloud Card */}
          <div className="border-2 border-indigo-500 rounded-2xl p-8 bg-slate-900 flex flex-col justify-between relative shadow-lg shadow-indigo-950/50">
            <div className="absolute -top-3 right-6 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              {PILOT_PRICING_FINALIZED ? 'Popular' : 'Pilot Preview'}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Pro Cloud</h2>
              <p className="text-slate-300 text-sm mb-6">
                For agencies and scaling applications needing full engine access.
              </p>

              <div className="flex flex-wrap items-baseline gap-2 mb-2">
                <span className="text-4xl font-extrabold text-emerald-400">
                  {PRO_DISPLAY_AMOUNT}
                </span>
                <span className="text-sm font-medium text-slate-300">
                  {PRO_BILLING_PERIOD}
                </span>
              </div>
              {!PILOT_PRICING_FINALIZED && (
                <p className="text-xs font-medium text-amber-300 mb-6">
                  Indicative pilot preview — final rate subject to confirmation before billing opens.
                </p>
              )}
              {PILOT_PRICING_FINALIZED && <div className="mb-6" />}

              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  Unlimited Projects &amp; Generations
                </li>
                <li className="flex items-center gap-3 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  Self-Healing, NL Database &amp; Voice-to-Feature
                </li>
                <li className="flex items-center gap-3 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  Automated Repository &amp; Live Deployments
                </li>
                <li className="flex items-center gap-3 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  Priority Support &amp; Self-Serve Portal
                </li>
              </ul>
            </div>

            {isPro ? (
              <form action={handlePortal}>
                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition text-center cursor-pointer"
                >
                  Manage Subscription
                </button>
              </form>
            ) : PILOT_PRICING_FINALIZED ? (
              <form action={handleCheckout}>
                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition text-center cursor-pointer"
                >
                  Upgrade to Pro ({PRO_DISPLAY_AMOUNT}
                  {PRO_BILLING_PERIOD})
                </button>
              </form>
            ) : (
              <Link
                href="/waitlist"
                className="w-full py-3 px-4 rounded-xl font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition text-center block"
              >
                Request Pilot Access First
              </Link>
            )}
          </div>
        </div>

        {/* Policy Links */}
        <p className="mt-10 text-center text-xs text-slate-400">
          Review our{' '}
          <Link href="/terms" className="underline hover:text-slate-200">
            Terms &amp; Subscription Policy
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="underline hover:text-slate-200">
            Privacy Policy
          </Link>{' '}
          for full trial and cancellation details.
        </p>
      </div>
    </div>
  );
}