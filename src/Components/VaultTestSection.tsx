'use client';

import { useState } from 'react';
import VaultPlayground from './VaultPlayground';

export default function VaultTestSection() {
  const [showVaultTest, setShowVaultTest] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
        <div>
          <h2 className="text-sm font-semibold text-white">Bubbles Vault Cryptographic Test</h2>
          <p className="text-xs text-zinc-400">Verify zero-knowledge browser encryption for secure S3 blobs.</p>
        </div>
        <button
          onClick={() => setShowVaultTest(!showVaultTest)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition shadow-md"
        >
          {showVaultTest ? 'Hide Vault Test' : '🧪 Test Vault Encryption'}
        </button>
      </div>

      {showVaultTest && (
        <div className="p-4 bg-zinc-900/90 border border-zinc-800 rounded-xl">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Diagnostic Overlay</span>
            <button 
              onClick={() => setShowVaultTest(false)}
              className="text-zinc-500 hover:text-zinc-300 text-xs"
            >
              Close [X]
            </button>
          </div>
          <VaultPlayground />
        </div>
      )}
    </div>
  );
}