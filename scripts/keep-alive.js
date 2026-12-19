import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

// Manually load .env and .env.local into process.env if not already set
for (const fileName of ['.env', '.env.local']) {
  const fullPath = path.resolve(process.cwd(), fileName);
  if (fs.existsSync(fullPath)) {
    for (const line of fs.readFileSync(fullPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      let val = trimmed.slice(eqIndex + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('[Supabase Keep-Alive] Missing DATABASE_URL in .env or .env.local');
  process.exit(1);
}

const db = new PrismaClient({
  datasources: {
    db: {
      url: databaseUrl,
    },
  },
});

const TEN_MINUTES = 10 * 60 * 1000;
const once = process.argv.includes('--once');

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

async function pingSupabase() {
  try {
    await db.$queryRaw`SELECT 1`;
    console.log('[Supabase Keep-Alive] Ping successful at', new Date().toLocaleTimeString());
    return true;
  } catch (error) {
    console.error('[Supabase Keep-Alive] Ping failed:', getErrorMessage(error));
    return false;
  }
}

async function shutdown(exitCode = 0) {
  await db.$disconnect().catch(() => {});
  process.exit(exitCode);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

async function run() {
  const ok = await pingSupabase();
  if (once) {
    await shutdown(ok ? 0 : 1);
    return;
  }
  setInterval(pingSupabase, TEN_MINUTES);
}

run();