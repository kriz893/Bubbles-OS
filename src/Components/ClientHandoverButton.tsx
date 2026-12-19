'use client';

import { useState } from 'react';
import { createClientHandoverLink } from '@/lib/client-share'; // Or invoke via a Server Action wrapper

interface Props {
  projectId: string;
}

export default function ClientHandoverButton({ projectId }: Props) {
  const [loading, setLoading] = useState(false);
  const [handoverUrl, setHandoverUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      // If using a server action or API call to trigger creation:
      const result = await createClientHandoverLink(projectId);
      if (result.success && result.handoverUrl) {
        setHandoverUrl(result.handoverUrl);
      }
    } catch (error) {
      console.error('Failed to generate link:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (handoverUrl) {
      navigator.clipboard.writeText(handoverUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {!handoverUrl ? (
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-xl text-sm transition-all shadow-lg shadow-purple-900/20 disabled:opacity-50"
        >
          {loading ? 'Generating Secure Link...' : '🔗 Generate Client Handover Link'}
        </button>
      ) : (
        <div className="flex items-center gap-2 bg-black/40 border border-purple-500/30 p-2 rounded-xl">
          <input
            type="text"
            readOnly
            value={handoverUrl}
            className="bg-transparent text-xs text-gray-300 px-2 py-1 w-full outline-none font-mono"
          />
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs font-semibold rounded-lg transition-all whitespace-nowrap"
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      )}
    </div>
  );
}