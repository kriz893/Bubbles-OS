'use client';

import { useState } from 'react';
import { revokeClientHandoverLink } from '@/lib/client-share';

interface ShareItem {
  id: string;
  token: string;
  pinCode: string | null;
  expiresAt: Date | string | null;
  isActive: boolean;
  createdAt: Date | string;
}

interface Props {
  shares: ShareItem[];
}

export default function ActiveShareManagementPanel({ shares }: Props) {
  const [shareList, setShareList] = useState<ShareItem[]>(shares);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleRevoke(shareId: string) {
    if (!confirm('Are you sure you want to revoke this handover link? Clients will immediately lose access.')) {
      return;
    }

    setLoadingId(shareId);
    try {
      const result = await revokeClientHandoverLink(shareId);
      if (result.success) {
        setShareList(prev => 
          prev.map(s => s.id === shareId ? { ...s, isActive: false } : s)
        );
      }
    } catch (error) {
      console.error('Failed to revoke link:', error);
      alert('Failed to revoke link.');
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-white">Active Client Handover Links</h3>
        <span className="text-xs bg-purple-500/10 text-purple-400 border border-purple-500/20 px-3 py-1 rounded-full font-mono">
          {shareList.filter(s => s.isActive).length} Active Links
        </span>
      </div>

      {shareList.length === 0 ? (
        <p className="text-gray-500 italic text-sm text-center py-6">No handover links generated for this project yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {shareList.map((share) => {
            const isExpired = share.expiresAt ? new Date() > new Date(share.expiresAt) : false;
            const isLinkActive = share.isActive && !isExpired;

            return (
              <div 
                key={share.id}
                className="flex items-center justify-between bg-black/40 border border-gray-800/80 p-4 rounded-xl"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-gray-300 bg-gray-800/60 px-2 py-0.5 rounded">
                      ...{share.token ? share.token.substring(share.token.length - 12) : 'token'}
                    </span>
                    {isLinkActive ? (
                      <span className="text-[10px] bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                        Active
                      </span>
                    ) : (
                      <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                        {isExpired ? 'Expired' : 'Revoked'}
                      </span>
                    )}
                    {share.pinCode && (
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-mono">
                        🔒 PIN Protected
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 block font-mono">
                    Expires: {share.expiresAt ? new Date(share.expiresAt).toLocaleDateString() : 'Never'}
                  </span>
                </div>

                {isLinkActive && (
                  <button
                    onClick={() => handleRevoke(share.id)}
                    disabled={loadingId === share.id}
                    className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 text-xs font-semibold rounded-lg transition-all disabled:opacity-50"
                  >
                    {loadingId === share.id ? 'Revoking...' : 'Revoke Access'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}