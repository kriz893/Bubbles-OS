// src/Components/SandboxModal.tsx
'use client';

import { useState } from 'react';

export default function SandboxModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<'Ready' | 'Refreshing' | 'Cleared'>('Ready');

  if (!isOpen) return null;

  function handleResetCache() {
    setStatus('Refreshing');
    localStorage.removeItem('bubbles_custom_api_key');
    setTimeout(() => {
      setStatus('Cleared');
      setTimeout(() => setStatus('Ready'), 1500);
    }, 1000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Project Sandbox Environment</h2>
            <p className="text-xs text-zinc-400 mt-0.5">Manage live component previews and runtime state.</p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-zinc-800 transition text-sm"
          >
            ✕
          </button>
        </div>

        {/* Details */}
        <div className="space-y-4 text-sm">
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Sandbox Runtime:</span>
              <span className="text-emerald-400 font-mono text-xs">Next.js Edge / React 19</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Self-Healing Error Boundary:</span>
              <span className="text-blue-400 font-mono text-xs">Active & Listening</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Runtime Status:</span>
              <span className="text-white font-mono text-xs font-semibold">{status}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
            <button
              onClick={handleResetCache}
              disabled={status !== 'Ready'}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white text-xs font-medium rounded-xl transition"
            >
              {status === 'Refreshing' ? 'Resetting...' : status === 'Cleared' ? '✓ Cache Cleared' : 'Reset Sandbox Cache'}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-xl transition"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}