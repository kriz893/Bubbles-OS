// src/Components/DatabaseModal.tsx
'use client';

import Link from 'next/link';

interface DatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: {
    email?: string | null;
    clerkId?: string;
    createdAt?: Date;
    projectCount?: number;
    subscriptionStatus?: string;
  } | null;
}

export default function DatabaseModal({ isOpen, onClose, userData }: DatabaseModalProps) {
  if (!isOpen) return null;

  const statusLabel = userData?.subscriptionStatus || 'Pilot Trial (14 Days)';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Database &amp; User Profile</h2>
            <p className="text-xs text-zinc-400 mt-0.5">Synced via Prisma ORM &amp; Clerk authentication</p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-zinc-800 transition text-sm"
          >
            ✕
          </button>
        </div>

        {/* Content details */}
        <div className="space-y-4 text-sm">
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Account Email:</span>
              <span className="text-white font-mono text-xs">{userData?.email || 'Authenticated User'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Clerk User ID:</span>
              <span className="text-white font-mono text-xs">{userData?.clerkId || 'Synced'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Subscription Status:</span>
              <span className="text-emerald-400 font-semibold text-xs">{statusLabel}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Total Projects:</span>
              <span className="text-white font-semibold text-xs">{userData?.projectCount ?? 0} Projects</span>
            </div>
          </div>

          <div className="pt-2 flex justify-between items-center">
            <Link
              href="/pricing"
              onClick={onClose}
              className="text-xs text-blue-400 hover:text-blue-300 underline font-medium transition"
            >
              Manage Billing &amp; Plans →
            </Link>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-medium rounded-xl transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}