'use client';

import { useState } from 'react';

interface ManageSubscriptionButtonProps {
  label?: string;
  className?: string;
}

export function ManageSubscriptionButton({
  label = 'Manage / Cancel Subscription',
  className = 'px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded transition disabled:opacity-50',
}: ManageSubscriptionButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleOpenPortal() {
    setLoading(true);
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.url) {
        window.location.href = data.url;
        return;
      }

      alert(
        data?.error ||
          'You are currently on the 14-day free trial. No active paid subscription to cancel.'
      );
    } catch {
      alert('Unable to connect to billing portal. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleOpenPortal}
      disabled={loading}
      className={className}
    >
      {loading ? 'Opening Billing...' : label}
    </button>
  );
}