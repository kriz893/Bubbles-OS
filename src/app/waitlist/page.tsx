import type { Metadata } from 'next';
import Link from 'next/link';
import { WaitlistSignupForm } from '@/Components/WaitlistSignupForm';
import { BackToParentButton } from '@/Components/BackToParentButton';

export const metadata: Metadata = {
  title: 'Agency Pilot Waitlist — Bubbles OS',
  description:
    'Join the Bubbles OS 14-day free trial pilot for agencies. 100 AI actions included, no credit card required.',
};

export default function WaitlistPage() {
  const pilotInviteUrl = process.env.NEXT_PUBLIC_DISCORD_PILOT_INVITE_URL;

  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-16 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <div className="mx-auto max-w-xl">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BackToParentButton
              variant="legal"
              label="← Back"
              parentHref="/"
            />
            <span className="text-neutral-300 dark:text-neutral-700">|</span>
            <BackToParentButton
              variant="brand"
              label="Bubbles OS"
              className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100"
            />
          </div>
          <Link
            href="/sign-in"
            className="text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
          >
            Already invited? Sign in →
          </Link>
        </div>

        <div className="mb-8">
          <span className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
            Agency Pilot Program
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Ship client UI features in minutes, not sprints.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            We are onboarding a small batch of web and product agencies onto Bubbles OS with a{' '}
            <strong className="font-semibold text-neutral-900 dark:text-neutral-100">
              14-day free trial (100 AI actions, no card required)
            </strong>
            . Reserve your spot below.
          </p>
        </div>

        <WaitlistSignupForm defaultReferralSource="warm_outreach" />

        {pilotInviteUrl && (
          <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 text-center dark:border-neutral-800 dark:bg-neutral-900">
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Already signed up or want to talk directly with the team?
            </p>
            <a
              href={pilotInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              Join Bubbles OS Pilot Discord →
            </a>
          </div>
        )}
      </div>
    </main>
  );
}