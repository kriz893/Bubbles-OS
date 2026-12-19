import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const db = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

let isSynced = false;

/**
 * Lazy Handshake: Automatically verifies database connection 
 * and handles background reconnection without breaking dashboard access.
 */
export async function getAutoSyncedDb() {
  if (isSynced) return db;

  try {
    // Perform a lightweight ping query to verify active connection
    await db.$queryRaw`SELECT 1`;
    isSynced = true;
  } catch (error) {
    console.warn('[Bubbles OS] DB connection lost. Executing background auto-sync...');
    try {
      await db.$connect();
      isSynced = true;
      console.log('[Bubbles OS] DB auto-sync succeeded.');
    } catch (syncError) {
      console.error('[Bubbles OS] DB auto-sync failed:', syncError);
      throw new Error('Database connection could not be established automatically.');
    }
  }

  return db;
}