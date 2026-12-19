import { getAutoSyncedDb } from '@/lib/db';
import fs from 'fs/promises';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ pin?: string }>;
}

export default async function ClientHandoverPage({ params, searchParams }: Props) {
  // Await params and searchParams for modern Next.js compatibility
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  
  const token = resolvedParams.token;
  const clientProvidedPin = resolvedSearch.pin;
  const db = await getAutoSyncedDb();

  const shareRecord = await db.clientShare.findUnique({
    where: { token },
    include: {
      project: {
        include: {
          agency: true, // Includes white-label branding data
          versions: { orderBy: { versionNumber: 'desc' }, take: 1 },
        },
      },
    },
  });

  if (!shareRecord || !shareRecord.isActive) {
    notFound();
  }

  const project = shareRecord.project;
  const agency = project.agency;
  const customBrandColor = agency?.brandColor || '#8b5cf6';

  // Safely check optional PIN code protection
  const requiredPin = shareRecord.pinCode;
  if (requiredPin && requiredPin !== clientProvidedPin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white p-6">
        <div className="max-w-md w-full bg-gray-900 border border-gray-800 p-8 rounded-2xl shadow-xl text-center">
          {agency?.logoUrl && (
            <img src={agency.logoUrl} alt={agency.name} className="h-10 mx-auto mb-4 object-contain" />
          )}
          <h1 className="text-xl font-bold mb-2">🔒 Protected Handover Link</h1>
          <p className="text-gray-400 text-sm mb-6">
            This project handover from <span className="text-white font-semibold">{agency?.name || 'your agency'}</span> requires a secure PIN.
          </p>
          <form method="GET" className="flex flex-col gap-4">
            <input
              type="password"
              name="pin"
              placeholder="Enter Access PIN"
              required
              className="bg-black/50 border border-gray-800 rounded-xl px-4 py-2.5 text-center text-white text-lg tracking-widest outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              style={{ backgroundColor: customBrandColor }}
              className="w-full py-3 font-semibold text-white rounded-xl transition-all shadow-lg hover:opacity-90"
            >
              Unlock Project Preview
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Load project build payload if PIN matches or isn't required
  const latestVersion = project.versions[0];
  let projectData = null;

  if (latestVersion) {
    try {
      const rawSnapshot = latestVersion.filesSnapshot || latestVersion.files;
      projectData = rawSnapshot ? JSON.parse(rawSnapshot) : null;
    } catch (err) {
      console.error('Failed to parse build payload:', err);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* White-Labeled Header */}
        <div 
          className="border border-white/10 rounded-2xl p-6 mb-8 flex justify-between items-center shadow-xl backdrop-blur-md"
          style={{ background: `linear-gradient(135deg, ${customBrandColor}22 0%, #000000 100%)` }}
        >
          <div className="flex items-center gap-4">
            {agency?.logoUrl ? (
              <img src={agency.logoUrl} alt={agency.name} className="h-12 w-auto object-contain rounded-lg" />
            ) : (
              <div 
                className="h-12 w-12 rounded-xl flex items-center justify-center font-bold text-lg text-white"
                style={{ backgroundColor: customBrandColor }}
              >
                {agency?.name?.substring(0, 2).toUpperCase() || 'AG'}
              </div>
            )}
            <div>
              <span className="text-xs uppercase tracking-widest font-semibold" style={{ color: customBrandColor }}>
                {agency?.name || 'Secure Client Handover'}
              </span>
              <h1 className="text-2xl font-bold mt-0.5">{project.projectName}</h1>
            </div>
          </div>

          <div className="text-right flex flex-col items-end gap-1">
            <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1 rounded-full font-mono">
              v{latestVersion?.versionNumber || 1} Verified
            </span>
            {agency?.supportEmail && (
              <a href={`mailto:${agency.supportEmail}`} className="text-xs text-gray-400 hover:underline">
                Contact Support
              </a>
            )}
          </div>
        </div>

        {/* Live Project Workspace / Preview */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-lg font-semibold mb-4 text-gray-300">Live Project Preview Data</h2>
          <pre className="bg-black/50 p-4 rounded-xl font-mono text-xs text-green-300 overflow-x-auto">
            {JSON.stringify(projectData, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}