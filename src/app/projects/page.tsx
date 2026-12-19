import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const revalidate = 0; // Ensures live data on every load

interface ProjectItem {
  id: string;
  projectName: string;
  pitchProposal: string | null;
  createdAt: Date | string;
  deployUrl: string | null;
}

export default async function ProjectsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  // Query projects matching your schema's 'Project' model and userId field
  const projects: ProjectItem[] = await db.project.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Bubbles OS Console</h1>
            <p className="text-slate-400 text-sm mt-1">Autonomous Multi-Tenant Applications</p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition text-sm"
          >
            + New Generation
          </Link>
        </header>

        {projects.length === 0 ? (
          <div className="p-12 text-center rounded-xl border border-dashed border-slate-800 bg-slate-900/50">
            <p className="text-slate-400">No projects deployed yet. Run your first generation prompt to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project: ProjectItem) => (
              <div
                key={project.id}
                className="p-6 rounded-xl border border-slate-800 bg-slate-900 hover:border-indigo-500/50 transition flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <h2 className="font-semibold text-lg text-white capitalize">{project.projectName}</h2>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Active
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm line-clamp-3">
                    {project.pitchProposal || 'Autonomous web application generated via Bubbles AI Engine.'}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500">
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                  {project.deployUrl && (
                    <a
                      href={project.deployUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 hover:underline font-medium"
                    >
                      Open Live App →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}