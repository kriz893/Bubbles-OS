'use client';

import React, { useState } from 'react';
import { generateVaultKey, encryptFile, decryptFile } from '@/utils/crypto';

export default function VaultPlayground() {
  const [log, setLog] = useState('Ready to test zero-knowledge encryption & S3 proxy upload.');
  const [cipherPreview, setCipherPreview] = useState('');
  const [recoveredText, setRecoveredText] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const runTest = async () => {
    try {
      setLog('1. Generating AES-GCM vault key in browser...');
      const key = await generateVaultKey();

      setLog('2. Creating sample secret payload ("Hello Bubbles Cloud!")...');
      const encoder = new TextEncoder();
      const sampleBytes = encoder.encode('Hello Bubbles Cloud! Zero-knowledge encryption active.');
      const mockFile = new Blob([sampleBytes], { type: 'text/plain' });

      setLog('3. Encrypting locally via Web Crypto API...');
      const encryptedBuffer = await encryptFile(mockFile, key);

      // Convert first 40 bytes to hex preview
      const previewHex = Array.from(new Uint8Array(encryptedBuffer.slice(0, 40)))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join(' ');
      setCipherPreview(previewHex + ' ... [secure binary blob]');

      setLog('4. Uploading encrypted blob via Next.js API proxy to Garage S3...');
      setIsUploading(true);

      const formData = new FormData();
      formData.append('file', new Blob([encryptedBuffer]), 'test-vault.enc');
      formData.append('projectId', 'test-project-123');

      const res = await fetch('/api/vault', {
        method: 'POST',
        body: formData,
        headers: {
          'x-requested-with': 'XMLHttpRequest',
        },
      });

      const responseText = await res.text();
      let data: any = {};
      const contentType = res.headers.get('content-type') || '';

      if (contentType.includes('application/json')) {
        try {
          data = JSON.parse(responseText);
        } catch (e) {
          throw new Error(`Failed to parse JSON response: ${responseText.slice(0, 100)}`);
        }
      } else {
        // Handle HTML error page or fallback route safely without throwing unhandled SyntaxError
        console.error('Server HTML Response:', responseText);
        throw new Error(
          `Server returned non-JSON HTTP ${res.status} (${res.statusText}). Check terminal logs for full stack trace.`
        );
      }

      if (!res.ok) {
        throw new Error(data.error || `Upload failed with status ${res.status}`);
      }

      setIsUploading(false);

      setLog('5. Decrypting locally with vault key for verification...');
      const decryptedBuffer = await decryptFile(encryptedBuffer, key);
      const decoder = new TextDecoder();
      const decodedString = decoder.decode(decryptedBuffer);

      setRecoveredText(decodedString);
      setLog('Success! Encrypted in browser, routed via proxy, saved to Garage S3, and verified.');
    } catch (err) {
      console.error(err);
      setIsUploading(false);
      const errorMsg = err instanceof Error ? err.message : String(err);
      setLog('Error: ' + errorMsg);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto bg-slate-900 text-slate-100 rounded-xl shadow-2xl space-y-4 font-mono">
      <div>
        <h2 className="text-lg font-bold text-emerald-400">Bubbles Vault Playground</h2>
        <p className="text-xs text-slate-400 font-sans mt-1">
          Test local zero-knowledge encryption and secure S3 proxy upload.
        </p>
      </div>

      <button
        onClick={runTest}
        disabled={isUploading}
        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white rounded-md text-sm font-sans font-semibold transition shadow-md cursor-pointer"
      >
        {isUploading ? 'Uploading to Garage...' : 'Run Crypto & S3 Test'}
      </button>

      <div className="space-y-3 text-xs">
        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
          <span className="text-slate-500 block mb-1 uppercase tracking-wider font-semibold">
            Diagnostic Log:
          </span>
          <span className="text-emerald-300 break-words">{log}</span>
        </div>

        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
          <span className="text-slate-500 block mb-1 uppercase tracking-wider font-semibold">
            Ciphertext Preview (Zero-Knowledge Blob):
          </span>
          <span className="text-amber-400 break-all">
            {cipherPreview || 'Awaiting test execution...'}
          </span>
        </div>

        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
          <span className="text-slate-500 block mb-1 uppercase tracking-wider font-semibold">
            Decrypted Recovery Result:
          </span>
          <span className="text-cyan-400">{recoveredText || 'Awaiting decryption...'}</span>
        </div>
      </div>
    </div>
  );
}