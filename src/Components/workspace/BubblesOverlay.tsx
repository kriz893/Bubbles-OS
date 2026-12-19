'use client';

import React from 'react';

interface BubblesOverlayProps {
  isGenerating: boolean;
  statusText?: string;
}

export default function BubblesOverlay({ 
  isGenerating, 
  statusText = 'Building your components...' 
}: BubblesOverlayProps) {
  if (!isGenerating) return null;

  return (
    <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md z-30 flex flex-col items-center justify-center transition-all duration-300">
      <div className="flex flex-col items-center gap-6 text-center max-w-sm px-4">
        
        {/* Animated Kid-Friendly Blob Character */}
        <div className="relative flex items-center justify-center">
          <div className="w-24 h-24 bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-500 rounded-full animate-bounce blur-sm opacity-60 absolute" />
          <div className="w-24 h-24 bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-500 rounded-full shadow-lg shadow-cyan-500/30 flex items-center justify-center relative border border-white/20">
            {/* Friendly Character Eyes */}
            <div className="flex gap-3">
              <span className="w-3.5 h-3.5 bg-zinc-950 rounded-full animate-pulse" />
              <span className="w-3.5 h-3.5 bg-zinc-950 rounded-full animate-pulse" />
            </div>
          </div>
        </div>

        {/* Live Step Status Badge */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-full px-5 py-2 flex items-center gap-2.5 shadow-xl">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-mono font-medium text-zinc-200">
            {statusText}
          </span>
        </div>
      </div>
    </div>
  );
}