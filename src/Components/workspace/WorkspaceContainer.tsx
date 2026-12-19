'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import PreviewSandbox from '@/Components/PreviewSandbox';
import BubblesOverlay from './BubblesOverlay';

interface WorkspaceContainerProps {
  projectName: string;
  initialFiles: Record<string, string>;
  projectId?: string;
  buildAction?: unknown;
}

function cleanGeneratedCode(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/^```(?:tsx|jsx|typescript|javascript|html)?\s*\r?\n?/i, '')
    .replace(/\r?\n?```\s*$/i, '')
    .trim();
}

function normalizeFilesMap(rawFiles: Record<string, string>): Record<string, string> {
  const cleaned: Record<string, string> = {};
  for (const [filePath, content] of Object.entries(rawFiles || {})) {
    cleaned[filePath] = cleanGeneratedCode(typeof content === 'string' ? content : '');
  }
  return cleaned;
}

export default function WorkspaceContainer({
  projectName,
  initialFiles,
  projectId = 'default-project',
}: WorkspaceContainerProps) {
  const searchParams = useSearchParams();

  const [files, setFiles] = useState<Record<string, string>>(() =>
    normalizeFilesMap(initialFiles)
  );
  const preferredFileRef = useRef<string | null>(null);
  const lastProjectIdRef = useRef<string>(projectId);

  const [activeFile, setActiveFile] = useState<string>(() => {
    const fileParam = searchParams.get('file');
    if (fileParam && initialFiles[fileParam]) {
      return fileParam;
    }
    return Object.keys(initialFiles)[0] || 'components/GeneratedFeature.tsx';
  });

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [promptText, setPromptText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const normalized = normalizeFilesMap(initialFiles);
    const isNewProject = lastProjectIdRef.current !== projectId;
    lastProjectIdRef.current = projectId;

    setFiles((prev) => {
      if (isNewProject) {
        return normalized;
      }
      const merged = { ...normalized, ...prev };
      return Object.keys(merged).length > 0 ? merged : normalized;
    });
  }, [initialFiles, projectId]);

  useEffect(() => {
    const fileParam = searchParams.get('file');
    if (preferredFileRef.current && files[preferredFileRef.current]) {
      setActiveFile(preferredFileRef.current);
      preferredFileRef.current = null;
      return;
    }
    if (fileParam && files[fileParam]) {
      setActiveFile(fileParam);
    }
  }, [searchParams, files]);

  const handleTabSwitch = (filePath: string) => {
    preferredFileRef.current = filePath;
    setActiveFile(filePath);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('file', filePath);
      window.history.replaceState(null, '', `?${params.toString()}`);
    }
  };

  const handlePromptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPrompt = promptText.trim();
    if (!trimmedPrompt || isGenerating) return;

    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/action-dispatcher', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          actionType: 'EXECUTE_BUILD',
          payload: {
            projectName,
            projectId,
            prompt: trimmedPrompt,
            currentFiles: files,
            existingCode: files[activeFile] || '',
          },
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data?.success === false) {
        throw new Error(data?.error || `Failed to generate component (${response.status})`);
      }

      const fallbackKey = `components/GeneratedFeature_${Date.now()}.tsx`;
      const rawUpdatedFiles =
        data.files && typeof data.files === 'object' && Object.keys(data.files).length > 0
          ? { ...files, ...data.files }
          : data.code
            ? { ...files, [fallbackKey]: data.code }
            : files;

      const updatedFiles = normalizeFilesMap(rawUpdatedFiles);
      setFiles(updatedFiles);

      const keys = Object.keys(updatedFiles);
      if (keys.length > 0) {
        const latestFile =
          data.activeFile && updatedFiles[data.activeFile]
            ? data.activeFile
            : keys[keys.length - 1];
        handleTabSwitch(latestFile);
      }

      setPromptText('');
    } catch (error: any) {
      console.error('Generation error:', error);
      setErrorMessage(error?.message || 'Something went wrong while generating.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-white relative">
      <BubblesOverlay
        isGenerating={isGenerating}
        statusText="Bubbles is assembling your components..."
      />

      {/* File Navigation Tabs */}
      <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border-b border-zinc-800 overflow-x-auto">
        <span className="text-xs font-semibold text-zinc-400 mr-2 uppercase tracking-wider">
          {projectName}
        </span>
        {Object.keys(files).length === 0 ? (
          <span className="text-xs text-zinc-500 italic">No components generated yet</span>
        ) : (
          Object.keys(files).map((filePath) => (
            <button
              key={filePath}
              type="button"
              onClick={() => handleTabSwitch(filePath)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition ${
                activeFile === filePath
                  ? 'bg-blue-600 text-white font-medium'
                  : 'bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              {filePath}
            </button>
          ))
        )}
      </div>

      {/* Optional Error Banner */}
      {errorMessage && (
        <div className="mx-4 mt-3 px-4 py-2.5 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-xs font-mono flex items-center justify-between">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-400 hover:text-white ml-4 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Live Preview Area */}
      <div className="flex-1 p-4 overflow-hidden relative">
        <PreviewSandbox code={files[activeFile] || ''} />
      </div>

      {/* Prompt Input Form */}
      <form onSubmit={handlePromptSubmit} className="p-4 bg-zinc-900 border-t border-zinc-800">
        <div className="flex gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Describe a component or feature to build..."
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition"
            disabled={isGenerating}
          />
          <button
            type="submit"
            disabled={isGenerating || !promptText.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-lg text-sm transition"
          >
            {isGenerating ? 'Building...' : 'Generate'}
          </button>
        </div>
      </form>
    </div>
  );
}