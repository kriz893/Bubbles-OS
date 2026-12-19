import { checkSubscription } from '@/lib/subscription';
import Link from 'next/link';
import { Sparkles, Lock, ShieldCheck } from 'lucide-react';

export async function ProBanner() {
  const isPro = await checkSubscription();

  return (
    <div className="w-full p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-xl ${isPro ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
          {isPro ? <ShieldCheck className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm text-zinc-100">
              Bubbles Cloud OS
            </h4>
            {isPro ? (
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Pro Active
              </span>
            ) : (
              <span className="bg-zinc-800 text-zinc-400 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Free Tier
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            {isPro
              ? 'Priority AI response generation & high-frequency compute enabled.'
              : 'Upgrade to unlock priority Gemini access and custom deployments.'}
          </p>
        </div>
      </div>

      {!isPro && (
        <Link
          href="/pricing"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3.5 py-2 rounded-xl font-medium transition shadow-md shadow-indigo-600/20"
        >
          <Lock className="w-3.5 h-3.5" />
          Unlock Pro
        </Link>
      )}
    </div>
  );
}