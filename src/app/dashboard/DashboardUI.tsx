'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BackToParentButton } from '@/Components/BackToParentButton';

export default function DashboardUI() {
  const [output, setOutput] = useState<string>('Select an engine module to run diagnostics...');
  const [loading, setLoading] = useState(false);
  const [showPricingBanner, setShowPricingBanner] = useState(true);

  async function runModule(endpoint: string, payload: object) {
    setLoading(true);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setOutput(
          JSON.stringify(
            {
              status: res.status,
              error: data.error || 'Access Denied',
              actionRequired: 'Upgrade to Pro to access high-compute modules.',
            },
            null,
            2
          )
        );
      } else {
        setOutput(JSON.stringify(data, null, 2));
      }
    } catch (err: any) {
      setOutput(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-3">
          <div>
            <BackToParentButton
              variant="brand"
              label="Bubbles AI Cloud OS"
              className="inline-flex items-center gap-2 text-2xl font-bold text-emerald-400 transition hover:opacity-90"
            />
            <p className="text-xs text-slate-400">Enterprise Engine Orchestration Dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/workspace"
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition shadow-md shadow-emerald-600/20"
            >
              🚀 Workspace
            </Link>
            <Link
              href="/pricing"
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition shadow-md shadow-indigo-600/20"
            >
              Subscription Plans →
            </Link>
            <BackToParentButton
              variant="home"
              label="← Main Sandbox"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-lg transition"
            />
          </div>
        </div>

        {/* Dismissible Trial / Pricing Banner */}
        {showPricingBanner && (
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg font-bold text-xs shrink-0">
                ⚡ PILOT
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">
                  14-Day Free Trial (100 AI Actions)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Build directly in your workspace during the pilot. Upgrading to Pro is completely optional while pricing is finalized.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/pricing"
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
              >
                View Plans
              </Link>
              <button
                type="button"
                onClick={() => setShowPricingBanner(false)}
                aria-label="Dismiss pricing banner"
                className="text-slate-500 hover:text-slate-200 text-sm px-1.5 py-0.5 rounded transition cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* 4 Engine Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() =>
              runModule('/api/self-heal', {
                logs: 'TypeError: Cannot read property of undefined',
                brokenCode: 'const x = null;',
                errorType: 'NullPointer',
              })
            }
            className="p-4 bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-left transition"
          >
            <div className="text-emerald-400 text-sm font-bold mb-1">🛡️ Self-Healing</div>
            <div className="text-[11px] text-slate-400">Run zero-downtime AST hotfix daemon.</div>
          </button>

          <button
            onClick={() =>
              runModule('/api/database', {
                naturalPrompt: 'Create a booking management system with clients and appointments',
              })
            }
            className="p-4 bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-xl text-left transition"
          >
            <div className="text-cyan-400 text-sm font-bold mb-1">🗄️ NL Database</div>
            <div className="text-[11px] text-slate-400">Generate Prisma ORM &amp; dynamic APIs.</div>
          </button>

          <button
            onClick={() =>
              runModule('/api/voice-feature', {
                voiceTranscript: 'Make header glowing neon blue',
                targetSelector: '#hero',
                existingHtml: '<div id="hero">Header Content</div>',
              })
            }
            className="p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-left transition"
          >
            <div className="text-indigo-400 text-sm font-bold mb-1">🎙️ Voice-to-Feature</div>
            <div className="text-[11px] text-slate-400">Inject component deltas via audio intent.</div>
          </button>

          <button
            onClick={() =>
              runModule('/api/marketplace', {
                clientRequirements: 'Custom SaaS Landing Page with dynamic API integration',
                liveUrl: 'https://bubbles-build-preview-app.vercel.app',
              })
            }
            className="p-4 bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-xl text-left transition"
          >
            <div className="text-amber-400 text-sm font-bold mb-1">💼 Agency Marketplace</div>
            <div className="text-[11px] text-slate-400">Build proposals &amp; Stripe checkouts.</div>
          </button>
        </div>

        {/* Console Log Output Display */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400 mb-2 flex justify-between">
            <span>SYSTEM CONSOLE LOGS</span>
            <span>{loading ? 'Processing...' : 'Idle'}</span>
          </div>
          <pre className="text-xs font-mono text-emerald-400 bg-slate-950 p-4 rounded-lg overflow-x-auto min-h-[220px]">
            {output}
          </pre>
        </div>
      </div>
    </div>
  );
}