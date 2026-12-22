'use client';

import React, { useState } from 'react';
import Link from 'next/link';

type TeamSizeOption = '1-5' | '6-20' | '20+';
type ReferralSourceOption = 'warm_outreach' | 'landing_page' | 'direct';

interface WaitlistSignupFormProps {
  defaultReferralSource?: ReferralSourceOption;
  onSuccess?: (data: {
    alreadyRegistered: boolean;
    message: string;
  }) => void;
}

const TEAM_SIZE_OPTIONS: { value: TeamSizeOption; label: string }[] = [
  { value: '1-5', label: '1–5 people' },
  { value: '6-20', label: '6–20 people' },
  { value: '20+', label: '20+ people' },
];

export function WaitlistSignupForm({
  defaultReferralSource = 'warm_outreach',
  onSuccess,
}: WaitlistSignupFormProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [teamSize, setTeamSize] = useState<TeamSizeOption | ''>('1-5');
  const [needsWhiteLabel, setNeedsWhiteLabel] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);

  const pilotInviteUrl = process.env.NEXT_PUBLIC_DISCORD_PILOT_INVITE_URL;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter a work email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          name: name.trim() || undefined,
          agencyName: agencyName.trim() || undefined,
          websiteUrl: websiteUrl.trim() || undefined,
          teamSize: teamSize || undefined,
          needsWhiteLabel,
          referralSource: defaultReferralSource,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setErrorMessage(data?.error || 'Could not join the waitlist. Please try again.');
        return;
      }

      const message =
        data?.message || 'Added to the Bubbles OS 14-day free trial pilot waitlist.';
      const wasRegistered = Boolean(data?.alreadyRegistered);

      setAlreadyRegistered(wasRegistered);
      setSuccessMessage(message);
      onSuccess?.({ alreadyRegistered: wasRegistered, message });
    } catch {
      setErrorMessage('Network error while submitting. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setEmail('');
    setName('');
    setAgencyName('');
    setWebsiteUrl('');
    setTeamSize('1-5');
    setNeedsWhiteLabel(false);
    setErrorMessage(null);
    setSuccessMessage(null);
    setAlreadyRegistered(false);
  }

  if (successMessage) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <div className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {alreadyRegistered ? 'Already on List' : 'Pilot Spot Reserved'}
        </div>
        <h3 className="mt-3 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          {alreadyRegistered
            ? 'You are already registered'
            : 'Request received for Bubbles OS'}
        </h3>
        <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
          {successMessage} Includes a 14-day free trial (no credit card required, up to 100 AI actions).
        </p>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {pilotInviteUrl && (
            <a
              href={pilotInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-indigo-500"
            >
              Join Bubbles OS Pilot Discord →
            </a>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center rounded-lg border border-neutral-300 px-3.5 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900"
          >
            Register another agency contact
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
    >
      <div>
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Request Early Agency Pilot Access
        </h3>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Start with a 14-day free trial (100 AI actions, no card required).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="waitlist-name"
            className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
          >
            Your Name
          </label>
          <input
            id="waitlist-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:text-neutral-100 dark:focus:border-neutral-300"
          />
        </div>

        <div>
          <label
            htmlFor="waitlist-email"
            className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
          >
            Work Email <span className="text-rose-500">*</span>
          </label>
          <input
            id="waitlist-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@northstaragency.com"
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:text-neutral-100 dark:focus:border-neutral-300"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="waitlist-agency"
            className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
          >
            Agency Name
          </label>
          <input
            id="waitlist-agency"
            name="agencyName"
            type="text"
            value={agencyName}
            onChange={(e) => setAgencyName(e.target.value)}
            placeholder="Northstar Studio"
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:text-neutral-100 dark:focus:border-neutral-300"
          />
        </div>

        <div>
          <label
            htmlFor="waitlist-website"
            className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
          >
            Agency Website
          </label>
          <input
            id="waitlist-website"
            name="websiteUrl"
            type="text"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://northstaragency.com"
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:text-neutral-100 dark:focus:border-neutral-300"
          />
        </div>
      </div>

      <div>
        <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
          Agency Team Size
        </span>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {TEAM_SIZE_OPTIONS.map((option) => {
            const selected = teamSize === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTeamSize(option.value)}
                className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  selected
                    ? 'border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                    : 'border-neutral-300 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
        <input
          type="checkbox"
          checked={needsWhiteLabel}
          onChange={(e) => setNeedsWhiteLabel(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
        />
        <span className="text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
          <strong className="font-semibold text-neutral-900 dark:text-neutral-100">
            Interested in white-labeling for client handovers
          </strong>{' '}
          (custom branding and domain options—let us know if this matters for your agency).
        </span>
      </label>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
        >
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200"
      >
        {isSubmitting ? 'Joining Pilot Waitlist...' : 'Join Pilot Waitlist'}
      </button>

      <p className="text-center text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
        By joining the waitlist, you agree to our{' '}
        <Link
          href="/terms"
          className="underline hover:text-neutral-800 dark:hover:text-neutral-200"
        >
          Terms &amp; Subscription Policy
        </Link>{' '}
        and{' '}
        <Link
          href="/privacy"
          className="underline hover:text-neutral-800 dark:hover:text-neutral-200"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}