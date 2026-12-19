import crypto from 'crypto';
import { getAutoSyncedDb } from '@/lib/db';

export async function saveProjectVersion(projectId: string, files: any) {
  try {
    // 1. Get the auto-synced database client instance
    const db = await getAutoSyncedDb();

    // 2. Serialize project files and generate a secure SHA-256 payload checksum
    const fileData = typeof files === 'string' ? files : JSON.stringify(files);
    const checksum = crypto.createHash('sha256').update(fileData).digest('hex');

    // 3. Find the latest version number for this project
    const latestVersion = await db.projectVersion.findFirst({
      where: { projectId },
      orderBy: { versionNumber: 'desc' },
    });
    const nextVersionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

    // 4. Save version payload and checksum directly in the database
    const versionRecord = await db.projectVersion.create({
      data: {
        projectId,
        versionNumber: nextVersionNumber,
        files: fileData,
        shaChecksum: checksum,
      },
    });

    // 5. Update the parent project's active files as well
    await db.project.update({
      where: { id: projectId },
      data: { files: fileData },
    });

    return { success: true, version: versionRecord };
  } catch (error) {
    console.error('Failed to save project version:', error);
    throw new Error('Project versioning failed');
  }
}

/**
 * Rolls back a project to a specific target version number.
 * Creates a new version pointer pointing to the historical file data 
 * so audit trails remain completely intact.
 */
export async function rollbackProjectVersion(projectId: string, targetVersionNumber: number) {
  try {
    const db = await getAutoSyncedDb();

    // 1. Find the target version record we want to roll back to
    const targetVersion = await db.projectVersion.findFirst({
      where: { projectId, versionNumber: targetVersionNumber },
    });

    if (!targetVersion) {
      throw new Error(`Target version v${targetVersionNumber} not found for this project.`);
    }

    // 2. Find the current latest version number to sequence the new rollback version correctly
    const latestVersion = await db.projectVersion.findFirst({
      where: { projectId },
      orderBy: { versionNumber: 'desc' },
    });
    const nextVersionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

    // 3. Create a new version record reusing the historical file data and checksum
    const restoredVersionRecord = await db.projectVersion.create({
      data: {
        projectId,
        versionNumber: nextVersionNumber,
        files: targetVersion.files,
        shaChecksum: targetVersion.shaChecksum,
        commitMessage: `Restored build from v${targetVersionNumber}`,
      },
    });

    // 4. Update the parent project's active files state to match the restored version
    await db.project.update({
      where: { id: projectId },
      data: { files: targetVersion.files },
    });

    return { 
      success: true, 
      message: `Successfully rolled back to v${targetVersionNumber} as new version v${nextVersionNumber}`,
      version: restoredVersionRecord 
    };
  } catch (error) {
    console.error('Failed to rollback project version:', error);
    throw new Error('Project version rollback failed');
  }
}