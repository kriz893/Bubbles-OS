import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { DEV_FALLBACK_USER, isDbFallbackEnabled } from '@/lib/dev-fallback';
import { isDevSubscriptionBypassed } from '@/lib/subscription-access';
import Link from 'next/link';
import NewProjectButton from '@/Components/NewProjectButton';
import DatabaseCard from '@/Components/DatabaseCard';
import ApiKeysCard from '@/Components/ApiKeysCard';
import SandboxCard from '@/Components/SandboxCard';
import VaultTestSection from '@/Components/VaultTestSection';
import { BackToParentButton } from '@/Components/BackToParentButton';

interface WorkspaceProject {
  id: string;
  projectName: string | null;
  pitchProposal: string | null;
}

export default async function WorkspacePage() {
  let userId: string | null = null;

  try {
    const authData = await auth();
    userId = authData.userId;
  } catch (err) {
    console.error('Clerk authentication service error:', err);
  }

  if (!isDbFallbackEnabled && !userId) {
    redirect('/sign-in');
  }

  const dbUser = isDbFallbackEnabled
    ? DEV_FALLBACK_USER
    : userId
      ? await db.user.findUnique({
          where: { clerkId: userId },
          select: {
            email: true,
            subscriptionStatus: true,
            projects: {
              select: {
                id: true,
                projectName: true,
                pitchProposal: true,
              },
              orderBy: { updatedAt: 'desc' },
            },
          },
        })
      : null;

  const projects: WorkspaceProject[] = (dbUser?.projects as WorkspaceProject[] | undefined) || [];
  const subscriptionBypassed = isDevSubscriptionBypassed();

  const subscriptionStatus =
    dbUser && 'subscriptionStatus' in dbUser && typeof dbUser.subscriptionStatus === 'string'
      ? dbUser.subscriptionStatus
      : 'Pilot Trial (14 days)';

  const userDataForModal = {
    email: dbUser?.email || 'User',
    clerkId: userId || (isDbFallbackEnabled ? DEV_FALLBACK_USER.id : ''),
    projectCount: projects.length,
    subscriptionStatus,
  };
  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <BackToParentButton
                variant="brand"
                label="Bubbles AI Workspace"
                className="inline-flex items-center gap-2 text-3xl font-bold tracking-tight text-white transition hover:opacity-90"
              />
              {subscriptionBypassed && (
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Dev Sub Bypass Active
                </span>
              )}
              {isDbFallbackEnabled && (
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  Local DB Fallback
                </span>
              )}
            </div>
            <p className="text-zinc-400 mt-1">Manage your AI projects, prompts, and sandboxes.</p>
          </div>

          <div className="flex items-center gap-3">
            <BackToParentButton
              variant="dashboard"
              label="← Dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 hover:text-white"
            />
            <NewProjectButton />
          </div>
        </div>

        <VaultTestSection />

        {/* Action Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SandboxCard />
          <DatabaseCard userData={userDataForModal} />
          <ApiKeysCard />
        </div>

        {/* Dynamic Project List */}
        <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800">
          <h2 className="text-lg font-semibold mb-4">Your Projects ({projects.length})</h2>

          {projects.length === 0 ? (
            <div className="text-sm text-zinc-400 py-8 text-center border border-dashed border-zinc-800 rounded-lg">
              No active projects found. Click "+ New Project" above to create one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((proj: WorkspaceProject) => (
                <Link
                  key={proj.id}
                  href={`/workspace/${proj.id}`}
                  className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-blue-500/50 hover:bg-zinc-900/50 transition block group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white group-hover:text-blue-400 transition">
                      {proj.projectName || 'Untitled Project'}
                    </h3>
                    <span className="text-xs text-zinc-500 group-hover:text-zinc-300 transition">Open Canvas -&gt;</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{proj.pitchProposal || 'No description'}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}