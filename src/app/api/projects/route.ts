import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { createFallbackProject, isDbFallbackEnabled } from '@/lib/dev-fallback';

export async function POST(req: Request) {
  try {
    const [{ userId }, body] = await Promise.all([
      auth(),
      req.json().catch(() => null),
    ]);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const projectName = String(body.name || '').trim();
    const description = String(body.description || '').trim();

    if (!projectName) {
      return NextResponse.json({ error: 'Project name is required' }, { status: 400 });
    }

    if (isDbFallbackEnabled) {
      const project = createFallbackProject(projectName, description || undefined);
      return NextResponse.json({ success: true, projectId: project.id, project });
    }

    const dbUser = await db.user.findFirst({
      where: {
        OR: [{ clerkId: userId }, { id: userId }],
      },
      select: { id: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
    }

    const project = await db.project.create({
      data: {
        projectName,
        pitchProposal: description || null,
        files: '{}',
        userId: dbUser.id,
      },
      select: {
        id: true,
        projectName: true,
        pitchProposal: true,
        userId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ success: true, projectId: project.id, project });
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}