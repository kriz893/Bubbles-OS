import { BackToParentButton } from '@/Components/BackToParentButton';

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
      <BackToParentButton
        variant="legal"
        label="← Back to Bubbles OS"
        parentHref="/"
      />
      <h1 className="mt-4 text-2xl font-bold">Privacy Policy</h1>
      <p className="mt-1 text-xs text-neutral-500">Last updated: December 2026</p>

      <section className="mt-6 space-y-4">
        <p>
          Bubbles OS collects account details (name, work email, agency name, and website URL) when
          you join our pilot waitlist or create a workspace account.
        </p>
        <p>
          <strong>How We Use Data:</strong> To provision your 14-day free trial, deliver AI build
          actions, send pilot onboarding updates, and process subscriptions via Stripe. We do not
          sell your personal or client project data.
        </p>
        <p>
          <strong>Third-Party Processors:</strong> Authentication (Clerk), database hosting
          (Supabase/PostgreSQL), AI generation (Google Gemini API), and billing (Stripe).
        </p>
        <p>
          <strong>Data Deletion &amp; Contact:</strong> To request export or deletion of your waitlist
          or workspace data, contact us at your agency support email.
        </p>
      </section>
    </main>
  );
}