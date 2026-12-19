'use server';

import { getAutoSyncedDb } from '@/lib/db';
import crypto from 'crypto';

export async function createClientHandoverLink(projectId: string, pinCode?: string, expiresInDays: number = 7) {
  try {
    const db = await getAutoSyncedDb();

    // 1. Generate a high-entropy cryptographic token
    const token = crypto.randomBytes(32).toString('hex');

    // 2. Set expiration date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    // 3. Save the share record with optional PIN
    const shareRecord = await db.clientShare.create({
      data: {
        projectId,
        token,
        pinCode: pinCode || null, // Optional PIN protection
        expiresAt,
        isActive: true,
      },
    });

    const handoverUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/handover/${token}`;

    return { success: true, handoverUrl, shareRecord };
  } catch (error) {
    console.error('Failed to create secure handover link:', error);
    throw new Error('Handover link generation failed');
  }
}

/**
 * Instantly revokes a client handover link by setting isActive to false.
 */
export async function revokeClientHandoverLink(shareId: string) {
  try {
    const db = await getAutoSyncedDb();

    const updatedShare = await db.clientShare.update({
      where: { id: shareId },
      data: { isActive: false },
    });

    return { success: true, share: updatedShare };
  } catch (error) {
    console.error('Failed to revoke handover link:', error);
    throw new Error('Handover link revocation failed');
  }
}