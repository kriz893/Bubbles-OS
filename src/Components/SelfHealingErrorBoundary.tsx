'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  projectId?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  isHealing: boolean;
  patchedCode: string | null;
  patchSummary: string | null;
}

export class SelfHealingErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    isHealing: false,
    patchedCode: null,
    patchSummary: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      isHealing: false,
      patchedCode: null,
      patchSummary: null,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Self-Healing Engine Intercepted Runtime Crash:', error, errorInfo);
    this.triggerSelfHeal(error, errorInfo);
  }

  private triggerSelfHeal = async (error: Error, errorInfo: ErrorInfo) => {
    this.setState({ isHealing: true });

    try {
      const response = await fetch('/api/self-heal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: this.props.projectId,
          logs: `${error.message}\n${errorInfo.componentStack}`,
          brokenCode: '// Intercepted runtime error payload',
          errorType: error.name || 'Runtime Crash',
        }),
      });

      const data = await response.json();

      if (data.success) {
        this.setState({
          isHealing: false,
          patchedCode: data.patchedCode,
          patchSummary: data.patchSummary,
        });
      } else {
        this.setState({ isHealing: false });
      }
    } catch (err) {
      console.error('Failed to execute self-heal dispatch:', err);
      this.setState({ isHealing: false });
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 my-4 border border-red-500/30 rounded-xl bg-slate-900 text-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <h3 className="font-semibold text-red-400">Runtime Crash Intercepted</h3>
            </div>
            {this.state.isHealing && (
              <span className="text-xs font-mono text-indigo-400 animate-pulse">
                Gemini Agent Patching AST...
              </span>
            )}
          </div>

          <p className="text-xs font-mono text-slate-400 bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto">
            {this.state.error?.message}
          </p>

          {this.state.patchSummary && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs font-mono">
              ✓ {this.state.patchSummary}
            </div>
          )}

          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition"
          >
            Apply Hotfix & Reload
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}