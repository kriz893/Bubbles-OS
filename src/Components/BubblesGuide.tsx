'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BubblesGuide({ onFocusPrompt }: { onFocusPrompt?: () => void }) {
  const [step, setStep] = useState<'intro' | 'guide' | 'docked'>('intro');

  useEffect(() => {
    // Step 1: Float in the center briefly
    const timer1 = setTimeout(() => setStep('guide'), 1800);
    // Step 2: Transition into guiding mode
    const timer2 = setTimeout(() => setStep('docked'), 4500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="relative z-40 flex flex-col items-center">
      
      {/* Dynamic Animated Bubble Companion */}
      <motion.div
        animate={
          step === 'intro'
            ? { y: [0, -12, 0], scale: [0.8, 1.1, 1] }
            : step === 'guide'
            ? { y: [0, -8, 0], scale: 1.05 }
            : { y: [0, -5, 0], scale: 0.9 }
        }
        transition={{
          y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 0.5 }
        }}
        className="relative cursor-pointer flex items-center justify-center"
        onClick={onFocusPrompt}
      >
        {/* Glowing Energy Ring */}
        <div className="absolute h-24 w-24 rounded-full bg-cyan-500/30 blur-xl animate-pulse" />
        
        {/* Main Fluid Glass Bubble */}
        <div className="relative h-20 w-20 rounded-full bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-[2px] shadow-[0_0_35px_rgba(6,182,212,0.5)]">
          <div className="h-full w-full rounded-full bg-slate-950/40 backdrop-blur-md flex items-center justify-center relative overflow-hidden border border-white/30">
            {/* Glass Shine */}
            <div className="absolute -top-2 -left-2 h-7 w-7 rounded-full bg-white/40 blur-[1px]" />
            
            {/* Core Sparkle */}
            <motion.div 
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="h-5 w-5 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" 
            />
          </div>
        </div>
      </motion.div>

      {/* Speech Bubble Dialog */}
      <AnimatePresence mode="wait">
        {step === 'intro' && (
          <motion.div
            key="intro-dialog"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 px-4 py-2 rounded-2xl bg-slate-900/90 border border-cyan-500/40 text-cyan-200 text-sm font-medium shadow-lg backdrop-blur-md"
          >
            ⚡ Bubbles AI online. Preparing workspace...
          </motion.div>
        )}

        {step === 'guide' && (
          <motion.div
            key="guide-dialog"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 px-4 py-2 rounded-2xl bg-slate-900/90 border border-cyan-400/60 text-white text-sm font-medium shadow-lg backdrop-blur-md flex items-center gap-2"
          >
            <span>👇 What are we building today? Type below to start!</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}