'use client';

import React from 'react';

type BubbleState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'building';

interface BubbleProps {
  state: BubbleState;
  activeTask?: string;
  onClick?: () => void;
}

export default function Bubble({ state, activeTask, onClick }: BubbleProps) {
  const glowStyles = {
    idle: 'from-cyan-500/20 via-blue-500/20 to-indigo-500/20 border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.25)]',
    listening: 'from-emerald-500/30 via-teal-500/30 to-cyan-500/30 border-emerald-400/50 shadow-[0_0_60px_rgba(16,185,129,0.4)] animate-pulse',
    thinking: 'from-violet-500/30 via-purple-500/30 to-indigo-500/30 border-purple-400/50 shadow-[0_0_60px_rgba(168,85,247,0.4)]',
    speaking: 'from-blue-500/30 via-cyan-400/30 to-sky-500/30 border-cyan-300/60 shadow-[0_0_70px_rgba(56,189,248,0.5)]',
    building: 'from-amber-500/30 via-orange-500/30 to-yellow-500/30 border-amber-400/60 shadow-[0_0_70px_rgba(245,158,11,0.5)]',
  };

  const coreGradients = {
    idle: 'bg-gradient-to-tr from-cyan-500 to-blue-600',
    listening: 'bg-gradient-to-tr from-emerald-400 to-cyan-500 scale-105',
    thinking: 'bg-gradient-to-tr from-purple-500 to-indigo-600 animate-spin',
    speaking: 'bg-gradient-to-tr from-cyan-400 to-blue-500 scale-110',
    building: 'bg-gradient-to-tr from-amber-400 to-orange-500 animate-pulse scale-105',
  };

  const stateLabels = {
    idle: 'Agent Ready',
    listening: 'Listening',
    thinking: 'Planning Workflow',
    speaking: 'Responding',
    building: 'Executing Tools / Coding',
  };

  return (
    <div className="flex flex-col items-center gap-6 cursor-pointer group" onClick={onClick}>
      {/* Outer Floating Orb Ring */}
      <div className="relative flex items-center justify-center w-56 h-56 transition-transform duration-500 hover:scale-105">
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-r border backdrop-blur-md transition-all duration-700 ease-out ${glowStyles[state]}`}
        />

        <div
          className={`w-28 h-28 rounded-full shadow-inner transition-all duration-500 ease-out flex items-center justify-center ${coreGradients[state]}`}
        >
          <div className="w-12 h-12 rounded-full bg-white/20 blur-sm animate-pulse" />
        </div>
      </div>

      {/* Modern Status Badge */}
      <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 backdrop-blur-md shadow-lg">
        <span
          className={`w-2.5 h-2.5 rounded-full ${
            state === 'idle'
              ? 'bg-cyan-400'
              : state === 'listening'
              ? 'bg-emerald-400 animate-ping'
              : state === 'thinking'
              ? 'bg-purple-400 animate-pulse'
              : state === 'building'
              ? 'bg-amber-400 animate-spin'
              : 'bg-blue-400 animate-bounce'
          }`}
        />
        <span className="text-xs font-semibold tracking-wider uppercase text-slate-200">
          {stateLabels[state]}
        </span>
      </div>

      {/* Active Agent Task / Code Action Output */}
      {activeTask && (
        <div className="text-xs font-mono bg-slate-950/90 text-amber-300 px-4 py-2 rounded-lg border border-amber-500/30 max-w-md text-center shadow-md animate-fade-in">
          ⚡ {activeTask}
        </div>
      )}
    </div>
  );
}
