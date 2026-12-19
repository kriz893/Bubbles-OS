'use client';

import React, { useEffect, useState } from 'react';

const FOCUS_SECONDS = 25 * 60;

export default function GeneratedFeature() {
  const [secondsLeft, setSecondsLeft] = useState<number>(FOCUS_SECONDS);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = Math.round(((FOCUS_SECONDS - secondsLeft) / FOCUS_SECONDS) * 100);

  return (
    <div className="max-w-md mx-auto rounded-2xl bg-zinc-900 border border-zinc-800 p-6 text-white shadow-xl space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
          Focus Session
        </span>
        <span className="text-xs font-mono text-zinc-400">{progress}%</span>
      </div>

      <div className="text-center py-2">
        <div className="text-5xl font-bold font-mono tracking-tight">
          {mins}:{secs}
        </div>
        <p className="text-xs text-zinc-400 mt-2">Pomodoro Timer</p>
      </div>

      <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => setIsRunning((prev) => !prev)}
          className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition"
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          onClick={() => {
            setIsRunning(false);
            setSecondsLeft(FOCUS_SECONDS);
          }}
          className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-sm transition"
        >
          Reset
        </button>
      </div>
    </div>
  );
}