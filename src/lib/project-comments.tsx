import { getAutoSyncedDb } from '@/lib/db';

export async function addProjectComment(data: {
  projectId: string;
  versionNumber: number;
  authorName: string;
  content: string;
  xCoordinate?: number;
  yCoordinate?: number;
}) {
  try {
    const db = await getAutoSyncedDb();

    const comment = await db.projectComment.create({
      data: {
        projectId: data.projectId,
        versionNumber: data.versionNumber,
        authorName: data.authorName,
        content: data.content,
        xCoordinate: data.xCoordinate || null,
        yCoordinate: data.yCoordinate || null,
      },
    });

    return { success: true, comment };
  } catch (error) {
    console.error('Failed to add client comment:', error);
    throw new Error('Comment submission failed');
  }
}