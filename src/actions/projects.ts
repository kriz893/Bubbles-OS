'use server';

import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function createProject(formData: FormData) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  const projectName = String(formData.get('name') || '').trim();
  const description = String(formData.get('description') || '').trim();

  if (!projectName) {
    throw new Error('Project name is required');
  }

  // Find user in Prisma by clerkId, id, or fallback
  const dbUser = await db.user.findFirst({
    where: {
      OR: [
        { clerkId: userId },
        { id: userId },
      ],
    },
  });

  if (!dbUser) {
    throw new Error('User not found in database');
  }

  // Create Project in Prisma matching your schema
  const project = await db.project.create({
    data: {
      projectName,
      pitchProposal: description || null,
      files: {}, // Required Json field in your schema
      userId: dbUser.id,
    },
  });

  revalidatePath('/workspace');

  return { success: true, projectId: project.id, project };
}