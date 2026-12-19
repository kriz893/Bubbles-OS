import { BackToParentButton } from '@/Components/BackToParentButton';

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
      <BackToParentButton
        variant="legal"
        label="← Back to Bubbles OS"
        parentHref="/"
      />
      <h1 className="mt-4 text-2xl font-bold">Terms of Service &amp; Subscription Terms</h1>
      <p className="mt-1 text-xs text-neutral-500">Last updated: December 2026</p>

      <section className="mt-6 space-y-4">
        <p>
          <strong>1. Free Trial Pilot:</strong> Eligible new agency workspaces receive a 14-day free
          trial capped at 100 AI build actions. No credit card is required to start the trial.
        </p>
        <p>
          <strong>2. Paid Subscriptions &amp; Renewal:</strong> Paid plans renew automatically on a
          monthly or annual billing cycle via Stripe unless canceled prior to the renewal date.
        </p>
        <p>
          <strong>3. Cancellation Policy:</strong> You may cancel your subscription at any time in
          one click from your workspace billing settings. Cancellations take effect at the end of
          your current billing period, and you retain access until that date.
        </p>
        <p>
          <strong>4. Generated Code &amp; Client Responsibility:</strong> Agencies retain ownership
          of generated UI code and are responsible for reviewing outputs before production client
          deployment.
        </p>
      </section>
    </main>
  );
}