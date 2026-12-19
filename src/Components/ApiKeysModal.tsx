// src/Components/ApiKeysModal.tsx
'use client';

import { useState, useEffect } from 'react';

export default function ApiKeysModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  // Load existing saved key on mount/open
  useEffect(() => {
    if (isOpen) {
      const existingKey = localStorage.getItem('bubbles_gemini_api_key') || '';
      setApiKey(existingKey);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem('bubbles_gemini_api_key', apiKey.trim());
    setSaved(true);
    
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1200);
  }

  function handleClear() {
    localStorage.removeItem('bubbles_gemini_api_key');
    setApiKey('');
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
    }, 1200);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">API Keys & Tokens</h2>
            <p className="text-xs text-zinc-400 mt-0.5">Configure custom AI provider keys for your workspace.</p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-zinc-800 transition text-sm"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Google Gemini API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-mono transition"
            />
            <p className="text-[11px] text-zinc-500 mt-1.5">
              Leave blank to use default workspace quota, or enter your personal Gemini API key for unlimited generation bounds.
            </p>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs text-center font-medium animate-in fade-in duration-150">
              ✓ API Settings saved successfully!
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
            {apiKey ? (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-red-400 hover:text-red-300 transition"
              >
                Clear Key
              </button>
            ) : <div />}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs text-zinc-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-semibold rounded-xl shadow-lg transition"
              >
                Save Configuration
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}