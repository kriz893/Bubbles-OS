'use client';

import { useState } from 'react';

interface WorkspaceCanvasProps {
  files: Record<string, string>;
}

export default function WorkspaceCanvas({ files }: WorkspaceCanvasProps) {
  const fileKeys = Object.keys(files);
  const [selectedFile, setSelectedFile] = useState<string>(fileKeys[0] || '');
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);

  const currentCode = files[selectedFile] || '// No file selected or empty project files.';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-950 text-white overflow-hidden">
      {/* Top Control Bar */}
      <div className="h-12 border-b border-zinc-800 px-4 flex items-center justify-between bg-zinc-900/40">
        <div className="flex items-center gap-2 overflow-x-auto">
          {fileKeys.map((filename) => (
            <button
              key={filename}
              onClick={() => setSelectedFile(filename)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                selectedFile === filename
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              {filename}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-zinc-900 p-1 rounded-lg border border-zinc-800 flex gap-1">
            <button
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1 text-xs rounded-md font-medium transition ${
                viewMode === 'preview' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Live Preview
            </button>
            <button
              onClick={() => setViewMode('code')}
              className={`px-3 py-1 text-xs rounded-md font-medium transition ${
                viewMode === 'code' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Code Viewer
            </button>
          </div>

          {viewMode === 'code' && (
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg transition"
            >
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        {viewMode === 'code' ? (
          <pre className="flex-1 p-6 font-mono text-xs text-zinc-300 overflow-auto bg-zinc-950/80 leading-relaxed">
            <code>{currentCode}</code>
          </pre>
        ) : (
          <div className="flex-1 p-8 flex items-center justify-center bg-zinc-900/20 overflow-auto">
            {fileKeys.length === 0 ? (
              <div className="text-center text-zinc-500 space-y-2">
                <p className="text-sm">No components built yet.</p>
                <p className="text-xs">Type a prompt below to generate your first component!</p>
              </div>
            ) : (
              <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <span className="text-xs font-mono text-blue-400">Rendering: {selectedFile}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                {selectedFile.includes('FaqAccordion') ? (
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-white">Project FAQs</h3>
                    <div className="border border-zinc-800 rounded-xl p-3 bg-zinc-950 text-xs text-zinc-300">
                      Q: What is this project? <br/><span className="text-zinc-500">A: An AI-powered workspace built with Next.js 16.</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 text-xs text-zinc-300 space-y-2">
                    <p className="font-semibold text-blue-400">Virtual Component Preview</p>
                    <p className="font-mono text-[11px] text-zinc-400 truncate">{currentCode.slice(0, 150)}...</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}