// src/Components/ApiKeysCard.tsx
'use client';

import { useState } from 'react';
import ApiKeysModal from './ApiKeysModal';

export default function ApiKeysCard() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        onClick={() => setIsOpen(true)}
        className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 hover:bg-zinc-900/60 transition cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-amber-400 group-hover:text-amber-300 transition">
            API Keys & Tokens
          </h3>
          <span className="text-xs text-zinc-500 group-hover:text-zinc-300 transition">
            Manage →
          </span>
        </div>
        <p className="text-zinc-400 text-sm mb-4">Configure models and environment variables.</p>
        <span className="text-xs text-emerald-400 font-mono">Active</span>
      </div>

      <ApiKeysModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}