'use client';

import { useState } from 'react';
import Link from 'next/link';
import Bubble from '@/Components/Bubble';
import PreviewSandbox from '@/Components/PreviewSandbox';

const DEFAULT_LIVE_URL =
  process.env.NEXT_PUBLIC_DEFAULT_TARGET_URL || '';

// Speech Recognition TypeScript Global Extensions
interface SpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: () => void;
  start: () => void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
    SpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  // Companion & Pathway state variables
  const [currentState, setCurrentState] = useState<'idle' | 'listening' | 'thinking' | 'speaking' | 'building'>('idle');
  const [activeTask, setActiveTask] = useState<string>('');
  const [selectedPathway, setSelectedPathway] = useState<'scraper' | 'github' | 'cms'>('scraper');
  const [clientInput, setClientInput] = useState<string>(DEFAULT_LIVE_URL);

  // Element Inspector Target States
  const [targetSelector, setTargetSelector] = useState<string>('#hero');
  const [selectedElementText, setSelectedElementText] = useState<string>('');

  const [isProcessing, setIsProcessing] = useState(false);

  const [generatedSite, setGeneratedSite] = useState<{
    projectName?: string;
    pitchProposal?: string;
    githubUrl?: string;
    deployUrl?: string;
    files?: Record<string, string>;
  } | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [activeTheme, setActiveTheme] = useState('default');
  const [showPitchModal, setShowPitchModal] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState(false);
  const [pinnedComments, setPinnedComments] = useState<string[]>([]);

  // Callback to capture inspector clicks from PreviewSandbox
  const handleElementSelect = (selector: string, text: string) => {
    setTargetSelector(selector);
    setSelectedElementText(text);
  };

  // 🔊 Text-to-Speech Engine
  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.1;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find((v) => v.lang.includes('en'));
      if (preferredVoice) utterance.voice = preferredVoice;

      window.speechSynthesis.speak(utterance);
    }
  };

  // 🎙️ Voice Dictation (Speech-to-Text)
  const startVoiceListening = () => {
    if (typeof window !== 'undefined' && (window.webkitSpeechRecognition || window.SpeechRecognition)) {
      const SpeechRecognitionClass = window.webkitSpeechRecognition || window.SpeechRecognition;
      if (!SpeechRecognitionClass) return;

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = false;

      setCurrentState('listening');
      const listenMsg = 'Listening for your command...';
      setActiveTask(listenMsg);
      speakText(listenMsg);

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript;
        setPrompt(transcript);
        setCurrentState('thinking');
        const confirmMsg = `Got it: ${transcript}`;
        setActiveTask(confirmMsg);
        speakText(confirmMsg);
      };

      recognition.onerror = () => {
        setCurrentState('idle');
        setActiveTask('');
      };

      recognition.start();
    } else {
      alert('Speech recognition is not supported in this browser.');
    }
  };

  // Trigger Automated Vercel Deployment to a Single Fixed Repository/Project
  const triggerAutomatedDeploy = async (htmlCode?: string) => {
    try {
      const codeToDeploy = htmlCode || generatedSite?.files?.['index.html'];
      if (!codeToDeploy) return;

      const repoName = 'bubbles-build-preview-app';

      const response = await fetch('/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoName,
          description: 'Client project generated via Bubbles AI',
          files: [
            { path: 'index.html', content: codeToDeploy },
            { path: 'README.md', content: `# ${repoName}\nGenerated automatically by Bubbles AI.` }
          ]
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setGeneratedSite((prev) => prev ? {
          ...prev,
          githubUrl: data.repoUrl || prev.githubUrl,
          deployUrl: data.deployUrl
        } : null);

        speakText('Repository updated and live build deployed successfully!');
      } else {
        console.error('Deployment error:', data.error);
      }
    } catch (err) {
      console.error('Failed to execute automated deployment:', err);
    }
  };

  // Main router function for active pathways with voice audio & targeted element context
  async function handleExecutePathway() {
    if (!clientInput) return;
    setIsProcessing(true);
    setCurrentState('building');

    const taskMsg = `Executing ${selectedPathway} pathway on targeted element ${targetSelector}...`;
    setActiveTask(taskMsg);
    speakText(taskMsg);

    try {
      let endpoint = '';
      let payload: Record<string, unknown> = {};

      if (selectedPathway === 'scraper') {
        endpoint = '/api/fetch-url';
        payload = {
          url: clientInput,
          targetSelector,
          elementText: selectedElementText || null,
          existingCode: generatedSite?.files?.['index.html'] || null
        };
      } else if (selectedPathway === 'github') {
        endpoint = '/api/github';
        payload = {
          repoUrl: clientInput,
          targetSelector,
          elementText: selectedElementText || null
        };
      } else if (selectedPathway === 'cms') {
        endpoint = '/api/cms';
        payload = {
          endpointUrl: clientInput,
          targetSelector,
          elementText: selectedElementText || null
        };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setCurrentState('speaking');

        const doneMsg = 'Pathway execution complete! Updating preview sandbox...';
        setActiveTask(doneMsg);
        speakText(doneMsg);

        const updatedHtml = data.modifiedHtml || data.html;
        if (updatedHtml) {
          setGeneratedSite((prev) => ({
            ...prev,
            files: {
              ...prev?.files,
              'index.html': updatedHtml,
            },
          }));
          await triggerAutomatedDeploy(updatedHtml);
        }
      } else {
        setCurrentState('idle');
        setActiveTask('');
        const errorMsg = `Error in ${selectedPathway} pathway: ${data.error}`;
        speakText(errorMsg);
        alert(errorMsg);
      }
    } catch (error) {
      setCurrentState('idle');
      setActiveTask('');
      console.error(`Failed to run ${selectedPathway} pathway:`, error);
    } finally {
      setIsProcessing(false);
      setTimeout(() => {
        setCurrentState('idle');
        setActiveTask('');
      }, 3000);
    }
  }

  // Generate Site & Upwork Pitch with Voice Feedback & Targeted Element Patching
  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setCurrentState('building');

    const isPatching = !!generatedSite?.files?.['index.html'];
    const taskMsg = isPatching
      ? `Patching element ${targetSelector || 'section'} on current build...`
      : 'Generating client application code...';

    setActiveTask(taskMsg);
    speakText(taskMsg);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          targetSelector: targetSelector || null,
          existingCode: generatedSite?.files?.['index.html'] || null,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setGeneratedSite(data);
        setCurrentState('speaking');

        const doneMsg = isPatching
          ? 'Build updated! Triggering live build...'
          : 'Generation complete! Triggering live build...';

        setActiveTask(doneMsg);
        speakText(doneMsg);

        if (data.files?.['index.html']) {
          await triggerAutomatedDeploy(data.files['index.html']);
        }
      } else {
        const errMsg = `Generation Error: ${data.error}`;
        speakText(errMsg);
        alert(errMsg);
      }
    } catch {
      alert('Failed to connect to generator endpoint.');
    } finally {
      setLoading(false);
      setTimeout(() => {
        setCurrentState('idle');
        setActiveTask('');
      }, 2000);
    }
  };

  const copyLink = () => {
    if (generatedSite?.deployUrl) {
      navigator.clipboard.writeText(generatedSite.deployUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const copyPitch = () => {
    if (generatedSite?.pitchProposal) {
      navigator.clipboard.writeText(generatedSite.pitchProposal);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    }
  };

  const applyTheme = (theme: string) => {
    setActiveTheme(theme);
    if (!generatedSite?.files?.['index.html']) return;

    let html = generatedSite.files['index.html'];

    if (theme === 'dark') {
      html = html.replace(/<body class="[^"]*"/, '<body class="bg-slate-950 text-slate-100 font-sans"');
    } else if (theme === 'luxury') {
      html = html.replace(/<body class="[^"]*"/, '<body class="bg-stone-900 text-amber-100 font-serif"');
    } else if (theme === 'minimal') {
      html = html.replace(/<body class="[^"]*"/, '<body class="bg-zinc-50 text-zinc-900 font-mono"');
    }

    setGeneratedSite((prev) => (prev ? {
      ...prev,
      files: {
        ...prev.files,
        'index.html': html,
      },
    } : null));
  };

  const handleFrameClick = () => {
    if (!feedbackMode) return;

    const comment = window.prompt('📍 Pin Feedback: What change should Bubbles-AI make at this position?');
    if (comment) {
      const updated = [...pinnedComments, comment];
      setPinnedComments(updated);
      setPrompt((prev) => (prev ? `${prev} | Feedback: ${comment}` : `Fix client feedback: ${comment}`));
    }
  };

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header Bar */}
      <header className="w-full px-4 sm:px-6 py-3.5 border-b border-slate-800 bg-slate-900/50 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl shrink-0">🫧</span>
            <h1 className="font-bold text-lg sm:text-xl text-emerald-400 whitespace-nowrap shrink-0">
              Bubbles-AI
            </h1>
            <span className="text-[11px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2.5 py-0.5 rounded whitespace-nowrap shrink-0">
              Client Engine Active
            </span>
          </div>

          {/* Navigation & Controls (mobile/tablet primary strip) */}
          <nav className="flex flex-wrap items-center gap-2 xl:hidden">
            <Link
              href="/waitlist"
              className="px-3 py-1.5 bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-700/70 text-xs font-semibold rounded transition flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              📋 Waitlist
            </Link>
            <Link
              href="/workspace"
              prefetch={false}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500 text-xs font-semibold rounded transition flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              🚀 Workspace
            </Link>
            <Link
              href="/dashboard"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded transition flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              📊 Dashboard
            </Link>
          </nav>
        </div>

        {/* Visual Agent Orb — centered on mobile/tablet, inline on desktop */}
        <div className="flex justify-center xl:justify-start shrink-0">
          <div className="scale-90 sm:scale-95 xl:scale-100 origin-center">
            <Bubble state={currentState} activeTask={activeTask} />
          </div>
        </div>

        {/* Navigation & Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/waitlist"
            className="hidden xl:flex px-3 py-1.5 bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-700/70 text-xs font-semibold rounded transition items-center gap-1 whitespace-nowrap shrink-0"
          >
            📋 Waitlist
          </Link>

          <Link
            href="/workspace"
            prefetch={false}
            className="hidden xl:flex px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500 text-xs font-semibold rounded transition items-center gap-1 whitespace-nowrap shrink-0"
          >
            🚀 Workspace
          </Link>

          <Link
            href="/dashboard"
            className="hidden xl:flex px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded transition items-center gap-1 whitespace-nowrap shrink-0"
          >
            📊 Dashboard
          </Link>

          {generatedSite?.files?.['index.html'] && (
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 max-w-full">
              <span className="text-xs text-slate-400 px-2 whitespace-nowrap">Theme:</span>
              <button
                onClick={() => applyTheme('default')}
                className={`px-2 py-1 text-xs rounded whitespace-nowrap ${activeTheme === 'default' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
              >
                Default
              </button>
              <button
                onClick={() => applyTheme('dark')}
                className={`px-2 py-1 text-xs rounded whitespace-nowrap ${activeTheme === 'dark' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
              >
                Midnight
              </button>
              <button
                onClick={() => applyTheme('luxury')}
                className={`px-2 py-1 text-xs rounded whitespace-nowrap ${activeTheme === 'luxury' ? 'bg-amber-900 text-amber-200' : 'text-slate-400'}`}
              >
                Luxury
              </button>
              <button
                onClick={() => applyTheme('minimal')}
                className={`px-2 py-1 text-xs rounded whitespace-nowrap ${activeTheme === 'minimal' ? 'bg-zinc-200 text-zinc-900' : 'text-slate-400'}`}
              >
                Minimal
              </button>
            </div>
          )}

          {/* GitHub Repository Button */}
          {generatedSite?.githubUrl && (
            <a
              href={generatedSite.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 text-xs font-semibold rounded transition flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              🐙 GitHub Repo ↗
            </a>
          )}

          {/* Upwork Pitch Box Button */}
          {generatedSite?.pitchProposal && (
            <button
              onClick={() => setShowPitchModal(true)}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded transition flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              💼 Upwork Pitch Box
            </button>
          )}

          {/* Live Vercel Site Button */}
          {generatedSite?.deployUrl && (
            <a
              href={generatedSite.deployUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded transition flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Open Live Site ↗
            </a>
          )}

          <button
            onClick={copyLink}
            disabled={!generatedSite?.deployUrl}
            className={`px-3 py-1.5 rounded text-xs transition border whitespace-nowrap shrink-0 ${
              generatedSite?.deployUrl
                ? 'bg-slate-900 hover:bg-slate-800 text-emerald-400 border-emerald-800 cursor-pointer'
                : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
            }`}
          >
            {copiedLink ? '✓ Link Copied!' : '🔗 Copy Live Link'}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full min-w-0 flex flex-col lg:flex-row lg:overflow-hidden">
        {/* Left Side: Prompt & Controls */}
        <div className="w-full lg:w-[420px] xl:w-1/3 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 p-4 sm:p-5 flex flex-col gap-4 bg-slate-900/30 lg:overflow-y-auto min-w-0">
          {/* Pathway Integration Bar */}
          <div className="w-full space-y-3 pb-4 border-b border-slate-800 min-w-0">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Integration Pathway
              </label>
              <div className="grid grid-cols-1 xs:grid-cols-3 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPathway('scraper');
                    setClientInput(DEFAULT_LIVE_URL);
                  }}
                  className={`py-2 px-2 text-[11px] font-bold rounded-lg border transition-all whitespace-nowrap ${
                    selectedPathway === 'scraper'
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  🌐 Live URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPathway('github');
                    setClientInput('owner/repo-name');
                  }}
                  className={`py-2 px-2 text-[11px] font-bold rounded-lg border transition-all whitespace-nowrap ${
                    selectedPathway === 'github'
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  🐙 GitHub
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPathway('cms');
                    setClientInput('https://api.shopify.com/v1/update');
                  }}
                  className={`py-2 px-2 text-[11px] font-bold rounded-lg border transition-all whitespace-nowrap ${
                    selectedPathway === 'cms'
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  🛍️ CMS API
                </button>
              </div>
            </div>

            {/* Client Input */}
            <div className="min-w-0">
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                {selectedPathway === 'github' ? 'GitHub Repo (owner/repo)' : 'Target Client Site / API Endpoint'}
              </label>
              <input
                type="text"
                value={clientInput}
                onChange={(e) => setClientInput(e.target.value)}
                placeholder={selectedPathway === 'github' ? 'owner/repo-name' : 'https://client-site.com'}
                className="w-full min-w-0 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            {/* Visual Target Selector Input */}
            <div className="min-w-0">
              <label className="block text-[11px] font-semibold text-cyan-400 uppercase tracking-wider mb-1">
                🎯 Visual Target Element (CSS Selector / Zone)
              </label>
              <input
                type="text"
                value={targetSelector}
                onChange={(e) => setTargetSelector(e.target.value)}
                placeholder="e.g. header, #hero, .booking-form"
                className="w-full min-w-0 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-cyan-200 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            {/* Execute Pathway Button */}
            <button
              onClick={handleExecutePathway}
              disabled={isProcessing}
              className="w-full py-2.5 px-4 bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-cyan-300 font-bold text-xs rounded-xl transition-all shadow-lg disabled:opacity-50"
            >
              {isProcessing ? 'Processing Pathway...' : `Run ${selectedPathway.toUpperCase()} Pathway`}
            </button>
          </div>

          {/* Prompt Section with Voice Dictation */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Generate or Edit Client App
              </label>
              <button
                type="button"
                onClick={startVoiceListening}
                className="px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 text-[11px] font-bold rounded transition flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                🎙️ Speak Prompt
              </button>
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Redesign hero section with dark obsidian tones, glowing neon headers, and a glassmorphism project card..."
              className="w-full min-w-0 h-28 bg-slate-900 border border-slate-800 rounded-lg p-3 text-sm focus:outline-none focus:border-emerald-500 transition resize-none text-slate-200"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold rounded-lg text-sm transition"
          >
            {loading ? '🫧 Generating & Deploying...' : generatedSite ? '⚡ Refine Build' : '🚀 Build & Deploy'}
          </button>

          {/* Interactive Client Feedback Control */}
          {generatedSite && (
            <div className="mt-2 p-3 bg-slate-900/80 border border-slate-800 rounded-lg min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-300">📍 Client Feedback Mode</span>
                <button
                  onClick={() => setFeedbackMode(!feedbackMode)}
                  className={`px-2 py-0.5 text-xs rounded border whitespace-nowrap ${
                    feedbackMode ? 'bg-amber-600 border-amber-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {feedbackMode ? 'Pinning Active' : 'Enable Pinning'}
                </button>
              </div>
              <p className="text-xs text-slate-400">
                {feedbackMode
                  ? 'Click anywhere on the preview container to pin feedback into your prompt!'
                  : 'Turn on to click and tag inline edits.'}
              </p>
              {pinnedComments.length > 0 && (
                <div className="mt-2 text-xs text-amber-400 font-mono">
                  {pinnedComments.length} feedback point(s) attached to prompt.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Live Interactive Preview Frame using PreviewSandbox */}
        <div className="flex-1 min-w-0 min-h-[360px] bg-slate-950 p-3 sm:p-4 flex flex-col relative" onClick={handleFrameClick}>
          {generatedSite?.files?.['index.html'] ? (
            <PreviewSandbox
              code={generatedSite.files['index.html']}
              onElementSelect={handleElementSelect}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-lg text-slate-500 p-6 text-center">
              <span className="text-4xl mb-2">🫧</span>
              <p className="text-sm">Enter a prompt on the left or run a pathway to load live preview.</p>
            </div>
          )}
        </div>
      </main>

      {/* Compact Legal & Subscription Disclosure Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/60 px-4 sm:px-6 py-2.5 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>Bubbles OS — 14-day free trial pilot (100 AI actions, no card required).</span>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/waitlist" className="hover:text-slate-200 transition whitespace-nowrap">
            Pilot Waitlist
          </Link>
          <Link href="/terms" className="hover:text-slate-200 transition whitespace-nowrap">
            Terms &amp; Subscription Policy
          </Link>
          <Link href="/privacy" className="hover:text-slate-200 transition whitespace-nowrap">
            Privacy Policy
          </Link>
        </div>
      </footer>

      {/* Upwork Pitch Proposal Modal */}
      {showPitchModal && generatedSite?.pitchProposal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-5 sm:p-6 flex flex-col gap-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex justify-between items-center gap-2">
              <h3 className="font-bold text-emerald-400 text-base">💼 Client Upwork Proposal Pitch</h3>
              <button onClick={() => setShowPitchModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <p className="text-xs text-slate-400">
              Copy and paste this proposal summary directly into your Upwork bid or client email along with your live Vercel link!
            </p>
            <div className="bg-slate-950 p-3 rounded border border-slate-800 font-mono text-xs text-slate-300 whitespace-pre-wrap max-h-60 overflow-y-auto">
              {generatedSite.pitchProposal}
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={copyPitch}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold"
              >
                {copiedPitch ? '✓ Pitch Copied!' : '📋 Copy Pitch Text'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}