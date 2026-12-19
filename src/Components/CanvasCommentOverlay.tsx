'use client';

import { useState } from 'react';
import { addProjectComment } from '@/app/actions/comments';

interface Comment {
  id: string;
  content: string;
  xCoordinate: number;
  yCoordinate: number;
  authorName: string;
  createdAt: Date;
}

interface Props {
  projectId: string;
  versionNumber: number;
  comments: Comment[];
}

export default function CanvasCommentOverlay({ projectId, versionNumber, comments }: Props) {
  const [activeComments, setActiveComments] = useState<Comment[]>(comments);
  const [newPin, setNewPin] = useState<{ x: number; y: number } | null>(null);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle clicking on the preview frame to drop a pin
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setNewPin({ x, y });
  };

  const handleSaveComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPin || !commentText.trim()) return;

    setIsSubmitting(true);
    const res = await addProjectComment({
      projectId,
      versionNumber,
      content: commentText,
      xCoordinate: newPin.x,
      yCoordinate: newPin.y,
    });

    if (res.success && res.comment) {
      setActiveComments([...activeComments, res.comment as Comment]);
      setNewPin(null);
      setCommentText('');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="relative w-full h-full" onClick={handleCanvasClick}>
      {/* Render existing pinned feedback markers */}
      {activeComments.map((c, index) => (
        <div
          key={c.id || index}
          style={{ left: `${c.xCoordinate}%`, top: `${c.yCoordinate}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 cursor-pointer"
        >
          <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-lg ring-4 ring-blue-500/20 animate-bounce">
            {index + 1}
          </div>
          {/* Tooltip preview on hover */}
          <div className="absolute left-8 top-0 w-48 p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white shadow-xl opacity-0 group-hover:opacity-100 transition pointer-events-none z-30">
            <p className="font-semibold text-blue-400">{c.authorName}</p>
            <p className="text-zinc-300 mt-0.5">{c.content}</p>
          </div>
        </div>
      ))}

      {/* Input popup when dropping a new pin */}
      {newPin && (
        <div
          style={{ left: `${newPin.x}%`, top: `${newPin.y}%` }}
          className="absolute z-40 -translate-x-1/2 -translate-y-12 bg-zinc-900 border border-zinc-700 p-3 rounded-2xl shadow-2xl w-64 space-y-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center text-xs font-semibold text-zinc-400">
            <span>Drop Feedback Pin</span>
            <button onClick={() => setNewPin(null)} className="hover:text-white">✕</button>
          </div>
          <form onSubmit={handleSaveComment} className="space-y-2">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="What needs to be changed here?"
              rows={2}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-xs text-white resize-none focus:outline-none focus:border-blue-500"
              autoFocus
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition"
            >
              {isSubmitting ? 'Saving...' : 'Post Feedback'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}