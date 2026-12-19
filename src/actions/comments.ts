'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function addProjectComment({
  projectId,
  versionNumber,
  content,
  xCoordinate,
  yCoordinate,
  authorName,
}: {
  projectId: string;
  versionNumber: number;
  content: string;
  xCoordinate: number;
  yCoordinate: number;
  authorName?: string;
}) {
  try {
    const comment = await db.projectComment.create({
      data: {
        projectId,
        versionNumber,
        content,
        xCoordinate,
        yCoordinate,
        authorName: authorName || 'Client / Reviewer',
      },
    });

    revalidatePath(`/projects/${projectId}`);
    return { success: true, comment };
  } catch (error) {
    console.error('Failed to create project comment:', error);
    return { success: false, error: 'Failed to save comment' };
  }
}