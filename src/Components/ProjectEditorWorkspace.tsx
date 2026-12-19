'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  projectId: string;
  initialFiles: Record<string, string>;
}

export default function ProjectEditorWorkspace({ projectId, initialFiles }: Props) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState(initialFiles);
  const router = useRouter();

  const activeFileName = Object.keys(files)[0] || 'index.html';
  const [activeTab, setActiveTab] = useState(activeFileName);

  const handleCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          existingCode: files[activeTab],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update code.');

      setFiles(data.files);
      setPrompt('');
      router.refresh(); // Refresh server data to update live preview iframe
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col h-full">
      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
        <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
          <i className="fa-solid fa-code text-purple-400"></i>
          Workspace Code & AI Corrections
        </h2>
        <span className="text-xs px-2 py-1 bg-purple-950 text-purple-300 border border-purple-800 rounded">
          {activeTab}
        </span>
      </div>

      {/* Code Viewer Box */}
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-xs text-slate-300 h-64 overflow-y-auto mb-4 select-all">
        <pre>{files[activeTab] || '// No code available'}</pre>
      </div>

      {/* AI Correction Form */}
      <form onSubmit={handleCorrection} className="mt-auto space-y-3">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Request an AI correction or code tweak:
          </label><textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Change the background color to dark slate and add a contact telephone number..."
            rows={3}
            className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:border-purple-500 text-xs text-white"
            required
          />
        </div>

        {error && (
          <div className="p-2 bg-red-950/50 border border-red-800 text-red-300 text-xs rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-lg text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <i className="fa-solid fa-circle-notch animate-spin"></i>
              Applying Correction & Re-deploying...
            </>
          ) : (
            <>
              <i className="fa-solid fa-wand-magic-sparkles"></i>
              Apply AI Edit
            </>
          )}
        </button>
      </form>
    </div>
  );
}