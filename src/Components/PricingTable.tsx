'use client';

import { createCheckoutSession } from '@/app/actions/stripe';

const PLANS = [
  {
    name: 'Developer Tier',
    price: '$29/mo',
    priceId: 'price_DEVELOPER_TIER_ID', // Replace with Stripe Price ID
    features: ['Up to 5 Projects', 'Standard Self-Healing Engine', 'Community Support'],
  },
  {
    name: 'Enterprise Cloud OS',
    price: '$199/mo',
    priceId: 'price_ENTERPRISE_TIER_ID', // Replace with Stripe Price ID
    features: [
      'Unlimited Projects',
      'Priority Gemini 1.5 AST Patching',
      'Multi-Tenant Isolation',
      '24/7 Priority Support',
    ],
    popular: true,
  },
];

export function PricingTable() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto py-12">
      {PLANS.map((plan) => (
        <div
          key={plan.name}
          className={`p-8 rounded-2xl bg-slate-900 border ${
            plan.popular ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-800'
          } flex flex-col justify-between`}
        >
          <div>
            {plan.popular && (
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
                Most Popular
              </span>
            )}
            <h3 className="text-xl font-bold text-white mt-4">{plan.name}</h3>
            <p className="text-3xl font-extrabold text-white mt-2">{plan.price}</p>
            <ul className="mt-6 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="text-slate-300 text-sm flex items-center gap-2">
                  <span className="text-indigo-400">✓</span> {feature}
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={() => createCheckoutSession(plan.priceId)}
            className="mt-8 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition text-sm"
          >
            Subscribe to {plan.name}
          </button>
        </div>
      ))}
    </div>
  );
}