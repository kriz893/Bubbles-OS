// src/Components/NewProjectModal.tsx
'use client';

import { useState } from 'react';
import { createProject } from '../app/actions/projects';

export default function NewProjectModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Create New AI Project</h2>
            <p className="text-xs text-zinc-400 mt-0.5">Describe what you want Bubbles AI to generate.</p>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-zinc-400 hover:text-white text-lg px-2 rounded-lg hover:bg-zinc-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form
          action={async (formData) => {
            setIsSubmitting(true);
            try {
              await createProject(formData);
            } catch (err) {
              console.error(err);
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          {/* Project Name Field */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              name="projectName"
              required
              placeholder="e.g. Acme SaaS Landing Page"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          {/* Initial Prompt Field */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Initial AI Prompt
            </label>
            <textarea
              name="prompt"
              rows={4}
              placeholder="Describe your layout, features, colors, or target audience... (e.g., Build a dark-themed booking app with a hero video and interactive pricing tabs)"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl shadow-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin text-sm">🌀</span>
                  Creating Canvas...
                </>
              ) : (
                '🚀 Start Building'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}