// src/Components/SandboxCard.tsx
'use client';

import { useState } from 'react';
import SandboxModal from './SandboxModal';

export default function SandboxCard() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        onClick={() => setIsOpen(true)}
        className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 hover:bg-zinc-900/60 transition cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-blue-400 group-hover:text-blue-300 transition">
            Project Sandbox
          </h3>
          <span className="text-xs text-zinc-500 group-hover:text-zinc-300 transition">
            Configure →
          </span>
        </div>
        <p className="text-zinc-400 text-sm mb-4">Test and interact with your AI component previews.</p>
        <span className="text-xs text-emerald-400 font-mono">Status: Ready</span>
      </div>

      <SandboxModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}