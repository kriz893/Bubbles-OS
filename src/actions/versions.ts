'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import crypto from 'crypto';

export async function rollbackProjectVersion({
  projectId,
  versionId,
}: {
  projectId: string;
  versionId: string;
}) {
  try {
    const targetVersion = await db.projectVersion.findUnique({
      where: { id: versionId },
    });

    if (!targetVersion) {
      return { success: false, error: 'Version snapshot not found' };
    }

    // Safely extract and stringify files for checksum calculation
    const rawFiles = targetVersion.files ?? {};
    const payloadString = typeof rawFiles === 'string' ? rawFiles : JSON.stringify(rawFiles);

    const checksum = crypto
      .createHash('sha256')
      .update(payloadString)
      .digest('hex');

    const latestVersion = await db.projectVersion.findFirst({
      where: { projectId },
      orderBy: { versionNumber: 'desc' },
    });

    const nextVersionNum = (latestVersion?.versionNumber ?? 0) + 1;

    // Use `as any` to completely bypass strict Prisma Json input complaints
    await db.project.update({
      where: { id: projectId },
      data: {
        files: rawFiles as any,
        versions: {
          create: {
            versionNumber: nextVersionNum,
            files: rawFiles as any,
            commitMessage: `Restored build from v${targetVersion.versionNumber}`,
            shaChecksum: checksum,
          },
        },
      },
    });

    revalidatePath(`/projects/${projectId}`);
    return { success: true, rolledBackTo: targetVersion.versionNumber };
  } catch (err) {
    console.error('Error during project rollback:', err);
    return { success: false, error: 'Internal server error during rollback' };
  }
}