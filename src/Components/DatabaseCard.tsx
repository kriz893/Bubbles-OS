// src/Components/DatabaseCard.tsx
'use client';

import { useState } from 'react';
import DatabaseModal from './DatabaseModal';

export default function DatabaseCard({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div 
        onClick={() => setIsOpen(true)}
        className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-purple-500/50 hover:bg-zinc-900/60 transition cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-purple-400 group-hover:text-purple-300 transition">Database & Users</h3>
          <span className="text-xs text-zinc-500 group-hover:text-zinc-300 transition">Configure →</span>
        </div>
        <p className="text-zinc-400 text-sm mb-4">Synced with Prisma & Clerk authentication.</p>
        <span className="text-xs text-emerald-400 font-mono">Connected</span>
      </div>

      <DatabaseModal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        userData={userData} 
      />
    </>
  );
}