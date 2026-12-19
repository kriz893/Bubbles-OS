import { db } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ProjectCanvasClient from '@/Components/ProjectCanvasClient';
import ActiveShareManagementPanel from '@/Components/ActiveShareManagementPanel';
import VersionHistoryPanel from '@/Components/VersionHistoryPanel';
import ProjectPromptInput from '@/Components/ProjectPromptInput';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Optimized query: Fetch project with limited versions to prevent heavy payload bloat
  const project = await db.project.findUnique({
    where: { id },
    include: {
      agency: true,
      shares: {
        orderBy: { createdAt: 'desc' },
        take: 10, // Limit shares payload
      },
      versions: {
        orderBy: { versionNumber: 'desc' },
        take: 10, // Only fetch the last 10 snapshots for snappy load times
      },
    },
  });

  if (!project) {
    notFound();
  }

  // Safe fallbacks and file parsing guards for newly created projects
  let parsedFiles: Record<string, string> = {};
  try {
    if (project.files) {
      parsedFiles = typeof project.files === 'string'
        ? JSON.parse(project.files)
        : (project.files as Record<string, string>);
    }
  } catch (err) {
    console.error('Failed to parse project files:', err);
    parsedFiles = {};
  }

  const projectName = project.projectName || 'Untitled Project';
  const pitchProposal = project.pitchProposal || 'No initial proposal generated for this project yet.';

  return (
    <main className="min-h-screen bg-zinc-950 text-slate-100 flex flex-col">
      <ProjectCanvasClient projectId={project.id} initialFiles={parsedFiles}>
        
        {/* Top Navbar */}
        <header className="h-14 border-b border-zinc-800 px-6 flex items-center justify-between bg-zinc-900/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {/* Home / Landing Page Navigation */}
            <Link
              href="/"
              className="text-xs text-zinc-400 hover:text-white transition flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800/50 hover:bg-zinc-800"
            >
              🏠 Home
            </Link>

            {/* Workspace Navigation */}
            <Link
              href="/workspace"
              className="text-xs text-zinc-400 hover:text-white transition flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800/50 hover:bg-zinc-800"
            >
              ← Workspace
            </Link>

            <div className="h-4 w-px bg-zinc-800" />
            <h1 className="text-sm font-semibold tracking-tight text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              {projectName}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {project.deployUrl && (
              <a
                href={project.deployUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg transition flex items-center gap-1.5"
              >
                Launch App →
              </a>
            )}
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">
              Cloud OS Canvas v2.0
            </span>
          </div>
        </header>

        {/* Split Screen Canvas Workspace */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-3.5rem)] overflow-hidden">
          
          {/* Left Pane: Assistant, Proposal & Workflow Controls */}
          <div className="lg:col-span-5 border-r border-zinc-800 flex flex-col bg-zinc-950 overflow-y-auto">
            
            {/* Project Pitch & Brief */}
            <div className="p-4 border-b border-zinc-800 bg-zinc-900/30 space-y-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Project Proposal & Pitch
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {pitchProposal}
              </p>
            </div>

            {/* Chat / Activity Stream */}
            <div className="p-4 border-b border-zinc-800 space-y-4 text-sm">
              <div className="p-3.5 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-zinc-200 max-w-[90%] space-y-1">
                <p className="text-xs font-semibold text-blue-400">Bubbles AI</p>
                <p className="text-xs leading-relaxed">
                  Project <span className="font-semibold text-white">"{projectName}"</span> is loaded inside the self-healing sandbox. What components or updates would you like to build?
                </p>
              </div>
            </div>

            {/* Agency Workflow Panels (Handover Shares & Version History) */}
            <div className="p-4 border-b border-zinc-800 space-y-6 bg-zinc-900/20">
              <ActiveShareManagementPanel shares={project.shares} />
              <VersionHistoryPanel projectId={project.id} versions={project.versions} />
            </div>

            {/* Interactive Step-by-Step Prompt Input Component */}
            <ProjectPromptInput projectId={project.id} />
          </div>

          {/* Right Pane: Live Component Preview & Code State */}
          <div className="lg:col-span-7 flex flex-col bg-zinc-900/20">
            <div className="h-10 border-b border-zinc-800 px-4 flex items-center justify-between bg-zinc-900/40 text-xs text-zinc-400">
              <div className="flex items-center gap-4">
                <button className="text-white font-medium border-b-2 border-blue-500 pb-1 pt-1">
                  Live Preview
                </button>
                <button className="hover:text-white transition pb-1 pt-1">
                  Files State ({Object.keys(parsedFiles).length})
                </button>
              </div>
              <span className="font-mono text-[11px] text-emerald-400">● Sandbox Protected</span>
            </div>

            {/* Preview Viewport */}
            <div className="flex-1 p-6 flex flex-col bg-zinc-950/50 overflow-hidden">
              {project.deployUrl ? (
                <div className="w-full h-full bg-white rounded-xl overflow-hidden border border-zinc-800 shadow-2xl relative">
                  <iframe
                    src={project.deployUrl}
                    className="w-full h-full border-0"
                    title={projectName}
                  />
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-3 max-w-sm">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-400 text-xl font-bold">
                      ⚡
                    </div>
                    <h3 className="text-sm font-semibold text-white">Interactive Sandbox Active</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Created on {new Date(project.createdAt).toLocaleDateString()}. Ready to render live preview components for <span className="text-white font-medium">{projectName}</span>.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

      </ProjectCanvasClient>
    </main>
  );
}