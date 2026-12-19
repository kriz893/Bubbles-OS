'use client';

import { useState } from 'react';
import { rollbackProjectVersion } from '@/app/actions/versions';

interface VersionItem {
  id: string;
  versionNumber: number;
  createdAt: Date;
  shaChecksum: string;
}

interface Props {
  projectId: string;
  versions: VersionItem[];
}

export default function VersionHistoryPanel({ projectId, versions }: Props) {
  const [loadingVersion, setLoadingVersion] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleRollback(versionId: string, versionNumber: number) {
    if (!confirm(`Are you sure you want to restore version v${versionNumber}? This will create a new live build based on this backup.`)) {
      return;
    }

    setLoadingVersion(versionNumber);
    setMessage(null);

    try {
      const result = await rollbackProjectVersion({ projectId, versionId });
      if (result.success) {
        setMessage(`Successfully restored version v${versionNumber}!`);
        window.location.reload();
      } else {
        setMessage(result.error || 'Failed to restore version.');
      }
    } catch (error) {
      console.error('Rollback failed:', error);
      setMessage('Failed to restore version.');
    } finally {
      setLoadingVersion(null);
    }
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Project Version History</h3>
          <p className="text-xs text-zinc-400 mt-0.5">SHA-256 verified immutable build snapshots.</p>
        </div>
        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {versions.length} Snapshots
        </span>
      </div>
      
      {message && (
        <div className="p-3 bg-purple-900/30 border border-purple-500/30 rounded-xl text-purple-300 text-xs">
          {message}
        </div>
      )}

      <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
        {versions.length === 0 ? (
          <p className="text-xs text-zinc-500 italic py-2">No version snapshots recorded yet.</p>
        ) : (
          versions.map((ver, index) => (
            <div 
              key={ver.id}
              className="flex items-center justify-between bg-black/40 border border-zinc-800/80 p-4 rounded-xl"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-400">v{ver.versionNumber}</span>
                  {index === 0 && (
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Current Active
                    </span>
                  )}
                </div>
                <span className="text-xs text-zinc-500 font-mono mt-1 block">
                  Checksum: {ver.shaChecksum?.substring(0, 16) || 'N/A'}...
                </span>
              </div>

              {index !== 0 && (
                <button
                  onClick={() => handleRollback(ver.id, ver.versionNumber)}
                  disabled={loadingVersion === ver.versionNumber}
                  className="px-3 py-1.5 bg-zinc-800 hover:bg-purple-600 text-zinc-300 hover:text-white text-xs font-semibold rounded-lg transition-all disabled:opacity-50"
                >
                  {loadingVersion === ver.versionNumber ? 'Restoring...' : 'Restore Version'}
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}