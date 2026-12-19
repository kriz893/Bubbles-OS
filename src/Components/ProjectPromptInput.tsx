'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { buildProjectAction } from '@/app/actions/buildProject';

const BUILD_STEPS = [
  'Analyzing prompt instructions...',
  'Synthesizing virtual file system & components...',
  'Computing SHA-256 integrity snapshot...',
  'Saving version record to database...'
];

export default function ProjectPromptInput({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [isBuilding, setIsBuilding] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  async function handleSend() {
    if (!prompt.trim() || isBuilding) return;

    setIsBuilding(true);
    setCurrentStepIndex(0);

    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < BUILD_STEPS.length - 1) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 800);

    try {
      const result = await buildProjectAction(projectId, prompt);

      if (!result.success) {
        throw new Error(result.error);
      }

      setPrompt('');
      router.refresh(); // Soft-refreshes server components & latest versions instantly
    } catch (err) {
      console.error('Build failed:', err);
      alert('Build failed. Check console for details.');
    } finally {
      setIsBuilding(false);
      clearInterval(interval);
    }
  }

  return (
    <div className="p-4 bg-zinc-900/40 mt-auto sticky bottom-0 border-t border-zinc-800 space-y-3">
      {isBuilding && (
        <div className="px-3 py-2 rounded-xl bg-blue-950/40 border border-blue-500/30 flex items-center gap-2.5 animate-pulse">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-ping" />
          <span className="text-xs font-mono text-blue-300">
            [{currentStepIndex + 1}/{BUILD_STEPS.length}] {BUILD_STEPS[currentStepIndex]}
          </span>
        </div>
      )}

      <div className="relative">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isBuilding}
          placeholder="Ask Bubbles AI to update code or components..."
          rows={3}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 resize-none pr-28 transition disabled:opacity-50"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={isBuilding || !prompt.trim()}
          className="absolute right-2.5 bottom-3.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow transition flex items-center gap-1.5"
        >
          {isBuilding ? 'Building...' : 'Send ↵'}
        </button>
      </div>
    </div>
  );
}