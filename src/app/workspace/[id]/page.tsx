import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { isDbFallbackEnabled } from '@/lib/dev-fallback';
import WorkspaceContainer from '@/Components/workspace/WorkspaceContainer';
import { buildProjectAction } from '@/actions/buildProject';

interface ProjectPageProps {
  params: Promise<{
    id: string;
  }>;
}

function parseProjectFiles(rawFiles: unknown): Record<string, string> {
  if (!rawFiles) return {};
  try {
    if (typeof rawFiles === 'string') {
      const parsed = JSON.parse(rawFiles);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
    }
    if (typeof rawFiles === 'object') {
      return rawFiles as Record<string, string>;
    }
  } catch (error) {
    console.error('Failed to parse project files:', error);
  }
  return {};
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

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

  let project: {
    id: string;
    projectName: string;
    files: unknown;
  } | null = null;

  try {
    project = await prisma.project.findUnique({
      where: { id },
      select: {
        id: true,
        projectName: true,
        files: true,
      },
    });
  } catch (err) {
    console.error('Failed to fetch project from database:', err);
  }

  if (!project && isDbFallbackEnabled) {
    project = {
      id,
      projectName: 'Workspace Project',
      files: {},
    };
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-zinc-950 text-zinc-400 font-mono text-sm">
        <h1 className="text-xl font-bold text-red-400 mb-2">Project Not Found</h1>
        <p>
          No project found with ID: <span className="text-white">{id}</span>
        </p>
      </div>
    );
  }

  const parsedFiles = parseProjectFiles(project.files);

  return (
    <WorkspaceContainer
      projectId={project.id}
      projectName={project.projectName}
      initialFiles={parsedFiles}
      buildAction={buildProjectAction}
    />
  );
}