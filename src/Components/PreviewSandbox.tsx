'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as Babel from '@babel/standalone';

export interface WhiteLabelConfig {
  brandName?: string;
  accentColor?: string;
  liveUrl?: string;
  clientReviewMode?: boolean;
}

interface PreviewSandboxProps {
  code: string;
  activeFile?: string;
  projectId?: string;
  projectName?: string;
  onElementSelect?: (selector: string, currentText: string) => void;
  whiteLabel?: WhiteLabelConfig;
  onWhiteLabelChange?: (next: WhiteLabelConfig) => void;
  showSidePanel?: boolean;
}

type BabelLike = {
  transform: (
    code: string,
    options?: Record<string, unknown>
  ) => { code?: string | null };
};

const babelClient = Babel as unknown as BabelLike;

function stripMarkdownFences(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/^```(?:tsx|jsx|typescript|javascript|html)?\s*\r?\n?/i, '')
    .replace(/\r?\n?```\s*$/i, '')
    .trim();
}

function sanitizeModuleSyntax(source: string): string {
  return (
    source
      .replace(/^\s*['"]use client['"];?\s*$/gm, '')
      .replace(/^\s*import\s+[\s\S]*?['"]react\/jsx(?:-dev)?-runtime['"]\s*;?\s*$/gm, '')
      .replace(/^\s*import\s+type\b[^\n;]*(?:;|\n|$)/gm, '')
      .replace(
        /^\s*import\s+(?:\{[\s\S]*?\}|\*\s+as\s+[A-Za-z0-9_$]+|[A-Za-z0-9_$]+(?:\s*,\s*\{[\s\S]*?\})?)\s+from\s+['"][^'"]+['"]\s*;?/gm,
        ''
      )
      .replace(/^\s*import\s+['"][^'"]+['"]\s*;?/gm, '')
      .replace(/export\s+default\s+function\s+([A-Za-z0-9_$]+)/g, 'function $1')
      .replace(/export\s+default\s+class\s+([A-Za-z0-9_$]+)/g, 'class $1')
      .replace(/export\s+default\s+/g, 'var __DefaultExport = ')
      .replace(/export\s+(?:const|let|var|function|class)\s+/g, '$1 ')
  );
}

function transpileComponentCode(rawCode: string): {
  compiledJs: string;
  detectedName: string | null;
  transpileError: string | null;
} {
  const prepared = sanitizeModuleSyntax(rawCode);
  const match = prepared.match(
    /(?:function|const|let|var)\s+([A-Z][A-Za-z0-9_$]*)\s*(?:=|\()/
  );
  const detectedName = match ? match[1] : null;

  const transformWith = (presets: unknown[]) => {
    const result = babelClient.transform(prepared, {
      presets,
      filename: 'GeneratedComponent.tsx',
    });
    return sanitizeModuleSyntax(result?.code || '');
  };

  try {
    const compiled = transformWith([
      ['env', { modules: false }],
      ['react', { runtime: 'classic' }],
      'typescript',
    ]);
    return {
      compiledJs: compiled,
      detectedName,
      transpileError: compiled ? null : 'Babel returned empty compiled code',
    };
  } catch (errEnv) {
    try {
      const compiled = transformWith([
        ['react', { runtime: 'classic' }],
        'typescript',
      ]);
      return {
        compiledJs: compiled,
        detectedName,
        transpileError: compiled ? null : 'Babel fallback returned empty compiled code',
      };
    } catch (errFallback) {
      const primaryMsg = errEnv instanceof Error ? errEnv.message : String(errEnv);
      const fallbackMsg =
        errFallback instanceof Error ? errFallback.message : String(errFallback);
      return {
        compiledJs: '',
        detectedName,
        transpileError: `Babel error: ${fallbackMsg || primaryMsg}`,
      };
    }
  }
}

const SANDBOX_BASE_STYLES = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    min-height: 100%;
    background-color: #09090b;
    color: #ffffff;
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.5;
  }
  .min-h-screen { min-height: 100vh; }
  .antialiased { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
  .p-3 { padding: 0.75rem; }
  .p-4 { padding: 1rem; }
  .p-6 { padding: 1.5rem; }
  .p-8 { padding: 2rem; }
  .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
  .px-4 { padding-left: 1rem; padding-right: 1rem; }
  .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
  .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
  .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
  .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
  .mb-2 { margin-bottom: 0.5rem; }
  .mb-3 { margin-bottom: 0.75rem; }
  .mb-4 { margin-bottom: 1rem; }
  .mb-6 { margin-bottom: 1.5rem; }
  .mt-2 { margin-top: 0.5rem; }
  .mt-4 { margin-top: 1rem; }
  .gap-2 { gap: 0.5rem; }
  .gap-3 { gap: 0.75rem; }
  .gap-4 { gap: 1rem; }
  .gap-6 { gap: 1.5rem; }
  .flex { display: flex; }
  .inline-flex { display: inline-flex; }
  .grid { display: grid; }
  .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
  .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .flex-col { flex-direction: column; }
  .flex-wrap { flex-wrap: wrap; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .justify-center { justify-content: center; }
  .rounded-lg { border-radius: 0.5rem; }
  .rounded-xl { border-radius: 0.75rem; }
  .rounded-2xl { border-radius: 1rem; }
  .rounded-full { border-radius: 9999px; }
  .border { border: 1px solid #27272a; }
  .bg-zinc-950 { background-color: #09090b; }
  .bg-zinc-900 { background-color: #18181b; }
  .bg-zinc-800 { background-color: #27272a; }
  .bg-emerald-500 { background-color: #10b981; }
  .text-white { color: #ffffff; }
  .text-zinc-300 { color: #d4d4d8; }
  .text-zinc-400 { color: #a1a1aa; }
  .text-zinc-950 { color: #09090b; }
  .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  .w-full { width: 100%; }
  .max-w-6xl { max-width: 72rem; }
  .mx-auto { margin-left: auto; margin-right: auto; }
  button { cursor: pointer; }
  button:hover { filter: brightness(1.06); }
`;

function buildSrcDoc(rawInput: string, enableInspector: boolean): string {
  const rawCode = stripMarkdownFences(rawInput || '');

  if (!rawCode) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    ${SANDBOX_BASE_STYLES}
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #94a3b8;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div>Generate a component or website to preview it in the stage.</div>
</body>
</html>`;
  }

  const trimmed = rawCode.trim();
  const isFullDocument =
    trimmed.toLowerCase().startsWith('<!doctype') || /<html[\s>]/i.test(trimmed);

  const inspectorScript = enableInspector
    ? `<script>
(function () {
  function isIgnorableTarget(el) {
    return !el || el.id === 'root' || el.tagName === 'BODY' || el.tagName === 'HTML';
  }

  document.addEventListener('mouseover', function (e) {
    var el = e.target;
    if (!isIgnorableTarget(el) && el.style) {
      el.style.outline = '2px dashed #3b82f6';
      el.style.cursor = 'pointer';
    }
  }, true);

  document.addEventListener('mouseout', function (e) {
    var el = e.target;
    if (!isIgnorableTarget(el) && el.style && !el.dataset.selected) {
      el.style.outline = '';
    }
  }, true);

  document.addEventListener('click', function (e) {
    var el = e.target;
    if (isIgnorableTarget(el)) return;

    if (el.tagName === 'A' || (el.tagName === 'BUTTON' && el.getAttribute('type') === 'submit')) {
      e.preventDefault();
    }

    document.querySelectorAll('[data-selected="true"]').forEach(function (node) {
      node.style.outline = '';
      delete node.dataset.selected;
    });

    if (el.style) {
      el.dataset.selected = 'true';
      el.style.outline = '3px solid #10b981';
    }

    var selector = el.tagName ? el.tagName.toLowerCase() : 'div';
    if (el.id) {
      selector += '#' + el.id;
    } else if (typeof el.className === 'string' && el.className.trim()) {
      var classes = el.className
        .trim()
        .split(/\\s+/)
        .filter(function (c) { return c && c.indexOf(':') === -1; })
        .slice(0, 3);
      if (classes.length > 0) {
        selector += '.' + classes.join('.');
      }
    }

    window.parent.postMessage({
      type: 'BUBBLES_ELEMENT_SELECTED',
      selector: selector,
      text: (el.innerText || el.value || '').slice(0, 200)
    }, '*');
  }, true);
})();
</script>`
    : '';

  if (isFullDocument) {
    let docHtml = rawCode;
    const baseStyleTag = `<style data-bubbles-base="true">${SANDBOX_BASE_STYLES}</style>`;
    docHtml = /<head[^>]*>/i.test(docHtml)
      ? docHtml.replace(/<head([^>]*)>/i, '<head$1>' + baseStyleTag)
      : baseStyleTag + docHtml;
    return /<\/body>/i.test(docHtml)
      ? docHtml.replace(/<\/body>/i, inspectorScript + '</body>')
      : docHtml + inspectorScript;
  }

  const { compiledJs, detectedName, transpileError } = transpileComponentCode(rawCode);

  const safePayload = JSON.stringify({
    compiledJs,
    detectedName,
    transpileError,
  })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin="anonymous"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin="anonymous"></script>
  <style data-bubbles-base="true">${SANDBOX_BASE_STYLES}</style>
</head>
<body class="bg-zinc-950 text-white antialiased min-h-screen">
  <div id="root"></div>
  <script id="bubbles-payload" type="application/json">${safePayload}</script>
  <script>
    (function () {
      var rootEl = document.getElementById('root');
      var payloadEl = document.getElementById('bubbles-payload');
      if (!rootEl) return;

      var parsed = { compiledJs: '', detectedName: null, transpileError: null };
      try {
        parsed = JSON.parse((payloadEl && payloadEl.textContent) || '{}');
      } catch (parseErr) {
        parsed.transpileError = 'Payload JSON parse error: ' + (parseErr && parseErr.message ? parseErr.message : String(parseErr));
      }

      function escapeHtml(val) {
        return String(val || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      }

      function renderSandboxError(reasonText) {
        var safeReason = escapeHtml(reasonText || 'Sandbox render error');
        rootEl.innerHTML =
          '<div style="padding:16px;border-radius:10px;background:#18181b;border:1px solid #7f1d1d;color:#fca5a5;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;">' +
          safeReason +
          '</div>';
      }

      var mounted = false;

      function mountComponent() {
        if (mounted) return;

        if (!window.React || !window.ReactDOM) {
          if (document.readyState === 'complete') {
            renderSandboxError(
              'Missing UMD globals: React=' + Boolean(window.React) + ', ReactDOM=' + Boolean(window.ReactDOM)
            );
          }
          return;
        }

        if (parsed.transpileError) {
          mounted = true;
          renderSandboxError(parsed.transpileError);
          return;
        }

        if (!parsed.compiledJs) {
          mounted = true;
          renderSandboxError('Compiled JS is empty');
          return;
        }

        mounted = true;

        try {
          var moduleShim = { exports: {} };
          var exportsShim = moduleShim.exports;

          var bodyLines = [
            'var Fragment = React.Fragment;',
            'var _jsx = function(type, props, key) { var p = Object.assign({}, props); if (key !== undefined) p.key = key; return React.createElement(type, p); };',
            'var _jsxs = _jsx;',
            'var _jsxDEV = function(type, props, key) { return _jsx(type, props, key); };',
            'var useState = React.useState;',
            'var useEffect = React.useEffect;',
            'var useLayoutEffect = React.useLayoutEffect;',
            'var useRef = React.useRef;',
            'var useMemo = React.useMemo;',
            'var useCallback = React.useCallback;',
            'var useReducer = React.useReducer;',
            'var useContext = React.useContext;',
            'var useId = React.useId;',
            'var createContext = React.createContext;',
            parsed.compiledJs,
            'if (moduleShim.exports && typeof moduleShim.exports.default === "function") return moduleShim.exports.default;',
            'if (typeof moduleShim.exports === "function") return moduleShim.exports;',
            'if (typeof GeneratedComponent === "function") return GeneratedComponent;',
            'if (typeof __DefaultExport === "function") return __DefaultExport;',
            parsed.detectedName ? 'if (typeof ' + parsed.detectedName + ' === "function") return ' + parsed.detectedName + ';' : '',
            'return null;'
          ];

          var runner = new Function(
            'React',
            'ReactDOM',
            'module',
            'exports',
            'moduleShim',
            'exportsShim',
            bodyLines.join('\\n')
          );

          var ComponentToRender = runner(
            window.React,
            window.ReactDOM,
            moduleShim,
            exportsShim,
            moduleShim,
            exportsShim
          );

          if (typeof ComponentToRender === 'function') {
            window.ReactDOM.createRoot(rootEl).render(
              window.React.createElement(ComponentToRender)
            );
          } else {
            renderSandboxError(
              'Exported component was not a function (got ' +
                typeof ComponentToRender +
                ', detectedName=' +
                String(parsed.detectedName) +
                ')'
            );
          }
        } catch (runErr) {
          var msg = runErr && runErr.message ? runErr.message : String(runErr);
          renderSandboxError('Runtime error: ' + msg);
        }
      }

      if (window.React && window.ReactDOM) {
        mountComponent();
      } else {
        window.addEventListener('load', function () {
          mountComponent();
          if (!mounted) {
            renderSandboxError(
              'After load: React=' + Boolean(window.React) + ', ReactDOM=' + Boolean(window.ReactDOM)
            );
          }
        }, { once: true });
      }
    })();
  </script>
  ${inspectorScript}
</body>
</html>`;
}

function buildGeneratedPreviewUrl(
  origin: string,
  projectId: string,
  activeFile: string,
  brandName: string,
  accentColor: string
): string {
  const cleanProject = encodeURIComponent(projectId || 'default-project');
  const fileSlug = encodeURIComponent(
    (activeFile || 'GeneratedFeature.tsx')
      .replace(/^components\//i, '')
      .replace(/\.tsx?$/i, '')
  );
  const params = new URLSearchParams();
  if (brandName.trim()) params.set('brand', brandName.trim());
  if (accentColor.trim()) params.set('accent', accentColor.trim());
  return `${origin}/preview/${cleanProject}/${fileSlug}?${params.toString()}`;
}

export default function PreviewSandbox({
  code,
  activeFile = 'GeneratedFeature.tsx',
  projectId = 'default-project',
  projectName = 'Bubbles Agency Project',
  onElementSelect,
  whiteLabel,
  onWhiteLabelChange,
  showSidePanel = true,
}: PreviewSandboxProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'code' | 'handover'>('preview');
  const [stageMode, setStageMode] = useState<'compact' | 'expanded'>('compact');
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [handoverStatus, setHandoverStatus] = useState<'Ready' | 'Packet Generated'>('Ready');

  const [localBrandName, setLocalBrandName] = useState<string>(
    whiteLabel?.brandName ?? 'YOUR AGENCY STUDIO'
  );
  const [localAccentColor, setLocalAccentColor] = useState<string>(
    whiteLabel?.accentColor ?? '#10b981'
  );
  const [localClientReviewMode, setLocalClientReviewMode] = useState<boolean>(
    Boolean(whiteLabel?.clientReviewMode)
  );
  const [customLiveUrl, setCustomLiveUrl] = useState<string>(whiteLabel?.liveUrl ?? '');
  const [origin, setOrigin] = useState<string>('https://bubbles.app');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (whiteLabel?.brandName !== undefined) setLocalBrandName(whiteLabel.brandName);
    if (whiteLabel?.accentColor !== undefined) setLocalAccentColor(whiteLabel.accentColor);
    if (whiteLabel?.clientReviewMode !== undefined) {
      setLocalClientReviewMode(whiteLabel.clientReviewMode);
    }
    if (whiteLabel?.liveUrl !== undefined) setCustomLiveUrl(whiteLabel.liveUrl);
  }, [
    whiteLabel?.brandName,
    whiteLabel?.accentColor,
    whiteLabel?.clientReviewMode,
    whiteLabel?.liveUrl,
  ]);

  const brandName = localBrandName;
  const accentColor = localAccentColor;
  const clientReviewMode = localClientReviewMode;

  const autoGeneratedUrl = useMemo(
    () =>
      buildGeneratedPreviewUrl(
        origin,
        projectId,
        activeFile,
        brandName,
        accentColor
      ),
    [origin, projectId, activeFile, brandName, accentColor]
  );

  const liveUrl = customLiveUrl.trim() || autoGeneratedUrl;

  const srcDoc = useMemo(
    () => buildSrcDoc(code, !clientReviewMode),
    [code, clientReviewMode]
  );

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'BUBBLES_ELEMENT_SELECTED' && !clientReviewMode) {
        setSelectedTarget(event.data.selector);
        if (onElementSelect) {
          onElementSelect(event.data.selector, event.data.text);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onElementSelect, clientReviewMode]);

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const patchWhiteLabel = (patch: Partial<WhiteLabelConfig>) => {
    const nextBrand = patch.brandName !== undefined ? patch.brandName : brandName;
    const nextAccent = patch.accentColor !== undefined ? patch.accentColor : accentColor;
    const nextReview =
      patch.clientReviewMode !== undefined ? patch.clientReviewMode : clientReviewMode;
    const nextCustomUrl = patch.liveUrl !== undefined ? patch.liveUrl : customLiveUrl;

    if (patch.brandName !== undefined) setLocalBrandName(patch.brandName);
    if (patch.accentColor !== undefined) setLocalAccentColor(patch.accentColor);
    if (patch.clientReviewMode !== undefined) {
      setLocalClientReviewMode(patch.clientReviewMode);
      if (patch.clientReviewMode) {
        setViewMode('preview');
        setSelectedTarget(null);
      }
    }
    if (patch.liveUrl !== undefined) setCustomLiveUrl(patch.liveUrl);

    const computedLiveUrl =
      nextCustomUrl.trim() ||
      buildGeneratedPreviewUrl(origin, projectId, activeFile, nextBrand, nextAccent);

    if (onWhiteLabelChange) {
      onWhiteLabelChange({
        brandName: nextBrand,
        accentColor: nextAccent,
        liveUrl: computedLiveUrl,
        clientReviewMode: nextReview,
      });
    }
  };

  const displayBrand = brandName.trim() || 'Client Preview';

  const proposalDraft = [
    `Proposal — ${projectName} (${displayBrand})`,
    `Live Preview: ${liveUrl}`,
    `Deliverable: Interactive React component (${activeFile}) with responsive layout and live review mode.`,
    `Next Step: Review live build link, confirm any targeted section edits, and deploy.`,
  ].join('\n');

  const invoiceSummary = [
    `Milestone Invoice — ${projectName}`,
    `Prepared By: ${displayBrand}`,
    `Deployment Link: ${liveUrl}`,
    `Scope: UI Architecture, Interactive Prototype & Client Handover (${activeFile})`,
  ].join('\n');

  if (clientReviewMode) {
    return (
      <div className="w-full flex flex-col border border-slate-800 rounded-xl overflow-hidden bg-[#0b0f17] shadow-xl text-slate-200">
        <div
          className="px-4 py-2.5 bg-[#111622] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
          style={{ borderTop: `3px solid ${accentColor}` }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <span className="font-semibold text-white truncate">{displayBrand}</span>
            <span className="text-slate-500 truncate hidden sm:inline">{projectName}</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setDeviceMode((d) => (d === 'desktop' ? 'mobile' : 'desktop'))}
              className="px-2 py-1 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700 hover:text-white"
            >
              {deviceMode === 'desktop' ? 'Desktop' : 'Mobile'}
            </button>
            <button
              type="button"
              onClick={() => copyToClipboard(liveUrl, 'review-link')}
              className="px-2.5 py-1 rounded text-[11px] text-zinc-950 font-semibold"
              style={{ backgroundColor: accentColor }}
            >
              {copiedKey === 'review-link' ? 'Copied Link' : 'Copy Client Link'}
            </button>
            <button
              type="button"
              onClick={() => patchWhiteLabel({ clientReviewMode: false })}
              className="px-2 py-1 rounded text-[11px] bg-slate-900 text-slate-300 border border-slate-700 hover:text-white"
            >
              Exit Client Review
            </button>
          </div>
        </div>

        <div className="w-full h-[600px] bg-zinc-950 flex justify-center overflow-auto">
          <iframe
            ref={iframeRef}
            srcDoc={srcDoc}
            title={`${displayBrand} — Client Review`}
            className={`border-none block bg-zinc-950 transition-all ${
              deviceMode === 'mobile'
                ? 'w-[390px] max-w-full h-full border-x border-slate-800'
                : 'w-full h-full'
            }`}
            sandbox="allow-scripts allow-same-origin allow-modals"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-12 gap-3 items-start text-slate-200">
      {/* Center Sandbox Stage */}
      <div
        className={`${
          showSidePanel ? 'xl:col-span-8' : 'xl:col-span-12'
        } flex flex-col border border-slate-800 rounded-xl overflow-hidden bg-[#0b0f17] shadow-xl`}
      >
        {/* Stage Top Controls */}
        <div className="px-3 py-2 bg-[#111622] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <span className="font-semibold text-white truncate">Live Sandbox Preview</span>
            <span className="text-slate-500 truncate hidden sm:inline">{activeFile}</span>
            {!clientReviewMode && selectedTarget && (
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-2 py-0.5 rounded text-[10px] truncate max-w-[170px]">
                {selectedTarget}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(['preview', 'code', 'handover'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setViewMode(tab)}
                className={`px-2.5 py-1 rounded text-[11px] border transition-colors ${
                  viewMode === tab
                    ? 'bg-slate-800 text-white border-slate-600'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                {tab === 'preview' ? '[Preview]' : tab === 'code' ? 'Code' : 'Handover Notes'}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setDeviceMode((d) => (d === 'desktop' ? 'mobile' : 'desktop'))}
              className="px-2 py-1 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700 hover:text-white"
            >
              {deviceMode === 'desktop' ? 'Desktop' : 'Mobile'}
            </button>

            <button
              type="button"
              onClick={() => setStageMode((s) => (s === 'compact' ? 'expanded' : 'compact'))}
              className="px-2 py-1 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700 hover:text-white"
            >
              Stage: {stageMode === 'compact' ? 'Compact' : 'Expanded'}
            </button>

            {!clientReviewMode && selectedTarget && (
              <button
                type="button"
                onClick={() => setSelectedTarget(null)}
                className="text-[10px] text-slate-400 hover:text-white underline ml-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Browser Chrome Strip */}
        <div className="px-3 py-1.5 bg-[#0e131d] border-b border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70 inline-block" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70 inline-block" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70 inline-block" />
          </div>
          <div className="truncate max-w-[65%] text-slate-400">{liveUrl}</div>
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
            <span>Connected</span>
          </div>
        </div>

        {/* Stage Body */}
        {viewMode === 'preview' && (
          <div
            className={`w-full bg-zinc-950 flex justify-center overflow-auto ${
              stageMode === 'compact' ? 'h-[370px]' : 'h-[580px]'
            }`}
          >
            <iframe
              ref={iframeRef}
              srcDoc={srcDoc}
              title="Bubbles OS Live Sandbox Preview"
              className={`border-none block bg-zinc-950 transition-all ${
                deviceMode === 'mobile'
                  ? 'w-[390px] max-w-full h-full border-x border-slate-800'
                  : 'w-full h-full'
              }`}
              sandbox="allow-scripts allow-same-origin allow-modals"
            />
          </div>
        )}

        {viewMode === 'code' && (
          <div
            className={`w-full bg-[#090d16] p-3 flex flex-col gap-2 overflow-auto ${
              stageMode === 'compact' ? 'h-[370px]' : 'h-[580px]'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>{activeFile}</span>
              <button
                type="button"
                onClick={() => copyToClipboard(code, 'code')}
                className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700"
              >
                {copiedKey === 'code' ? 'Copied TSX' : 'Copy Code'}
              </button>
            </div>
            <pre className="m-0 p-3 rounded-lg bg-zinc-950 border border-slate-800 text-xs font-mono text-slate-200 overflow-auto flex-1 whitespace-pre-wrap">
              {code || '// No component generated yet'}
            </pre>
          </div>
        )}

        {viewMode === 'handover' && (
          <div
            className={`w-full bg-[#090d16] p-4 overflow-auto grid grid-cols-1 md:grid-cols-2 gap-3 text-xs ${
              stageMode === 'compact' ? 'h-[370px]' : 'h-[580px]'
            }`}
          >
            <div className="p-3 rounded-lg bg-[#111622] border border-slate-800 flex flex-col justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] uppercase text-emerald-400 mb-1">
                  Proposal Draft
                </div>
                <pre className="m-0 whitespace-pre-wrap font-mono text-[11px] text-slate-300">
                  {proposalDraft}
                </pre>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(proposalDraft, 'proposal')}
                className="self-start px-3 py-1.5 rounded bg-slate-800 text-white border border-slate-700 font-mono text-[11px]"
              >
                {copiedKey === 'proposal' ? 'Copied Proposal' : 'Copy Proposal'}
              </button>
            </div>

            <div className="p-3 rounded-lg bg-[#111622] border border-slate-800 flex flex-col justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] uppercase text-emerald-400 mb-1">
                  Client Invoice Note
                </div>
                <pre className="m-0 whitespace-pre-wrap font-mono text-[11px] text-slate-300">
                  {invoiceSummary}
                </pre>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(invoiceSummary, 'invoice')}
                className="self-start px-3 py-1.5 rounded bg-slate-800 text-white border border-slate-700 font-mono text-[11px]"
              >
                {copiedKey === 'invoice' ? 'Copied Invoice' : 'Copy Invoice'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Agency & Handover Panel */}
      {showSidePanel && (
        <aside className="xl:col-span-4 flex flex-col gap-3 text-xs">
          {/* White-Label Branding */}
          <div className="p-3.5 rounded-xl bg-[#111622] border border-slate-800 space-y-2.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              White-Label Branding
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Agency Brand Name</span>
              <input
                type="text"
                value={brandName}
                onChange={(e) => patchWhiteLabel({ brandName: e.target.value })}
                placeholder="Type any agency brand name..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#090d16] border border-slate-700 text-white text-xs"
              />
            </label>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label className="flex items-center gap-2 text-slate-300 text-[11px]">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => patchWhiteLabel({ accentColor: e.target.value })}
                  className="h-5 w-7 rounded border border-slate-700 bg-transparent cursor-pointer"
                />
                <span className="font-mono">{accentColor}</span>
              </label>

              <label className="flex items-center gap-1.5 text-slate-200 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={clientReviewMode}
                  onChange={(e) => patchWhiteLabel({ clientReviewMode: e.target.checked })}
                />
                <span>Client Review Mode</span>
              </label>
            </div>
          </div>

          {/* Client Handover & Live Link */}
          <div className="p-3.5 rounded-xl bg-[#111622] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Client Handover &amp; Live Link
              </span>
              {customLiveUrl.trim() && (
                <button
                  type="button"
                  onClick={() => patchWhiteLabel({ liveUrl: '' })}
                  className="text-[10px] font-mono text-emerald-400 hover:underline"
                >
                  Auto Link
                </button>
              )}
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {customLiveUrl.trim() ? 'Custom Deployment URL' : 'Generated Client Preview Link'}
              </span>
              <input
                type="text"
                value={liveUrl}
                onChange={(e) => patchWhiteLabel({ liveUrl: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#090d16] border border-slate-700 text-white text-xs font-mono"
              />
            </label>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-[#182032] border border-slate-700 text-white text-center font-medium no-underline hover:bg-[#1e2940]"
              >
                Open Live Link
              </a>
              <button
                type="button"
                onClick={() => copyToClipboard(liveUrl, 'live-link')}
                className="px-2.5 py-1.5 rounded-lg bg-[#182032] border border-slate-700 text-white font-medium hover:bg-[#1e2940]"
              >
                {copiedKey === 'live-link' ? 'Copied Link' : 'Copy Client Link'}
              </button>
            </div>
          </div>

          {/* Agency Exports & Workflows */}
          <div className="p-3.5 rounded-xl bg-[#111622] border border-slate-800 space-y-2">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Agency Exports &amp; Workflows
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard(proposalDraft, 'side-proposal')}
              className="w-full px-3 py-2 rounded-lg bg-[#090d16] border border-slate-800 hover:border-slate-700 flex items-center justify-between text-left"
            >
              <span className="font-medium text-slate-200">Draft Upwork Proposal</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/70">
                {copiedKey === 'side-proposal' ? 'Copied' : 'Ready'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => copyToClipboard(invoiceSummary, 'side-invoice')}
              className="w-full px-3 py-2 rounded-lg bg-[#090d16] border border-slate-800 hover:border-slate-700 flex items-center justify-between text-left"
            >
              <span className="font-medium text-slate-200">Generate Client Invoice</span>
              <span className="text-[10px] font-mono text-slate-400">
                {copiedKey === 'side-invoice' ? 'Copied' : 'Copy'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setHandoverStatus('Packet Generated');
                copyToClipboard(`${proposalDraft}\n\n${invoiceSummary}`, 'packet');
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#090d16] border border-slate-800 hover:border-slate-700 flex items-center justify-between text-left"
            >
              <span className="font-medium text-emerald-400">Handover Packet</span>
              <span className="text-[10px] font-mono text-slate-400">
                {copiedKey === 'packet' ? 'Copied' : handoverStatus}
              </span>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}