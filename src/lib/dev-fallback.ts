export const isDbFallbackEnabled =
  process.env.NODE_ENV === 'development' &&
  process.env.USE_DB_FALLBACK === 'true';

export const DEV_FALLBACK_USER = {
  id: 'dev-user-1',
  email: 'dev-preview@local.test',
  name: 'Bubbles Dev',
  projects: [
    {
      id: 'preview-1',
      projectName: 'Sample Bubbles Landing Page',
      pitchProposal: 'Offline UI test project while Supabase is down',
      deployUrl: null,
      updatedAt: new Date('2026-11-30T12:00:00Z'),
    },
    {
      id: 'preview-2',
      projectName: 'Aura Med Spa Demo',
      pitchProposal: 'Second test project for workspace grid layout',
      deployUrl: 'https://example.com',
      updatedAt: new Date('2026-11-29T12:00:00Z'),
    },
  ],
};

export function createFallbackProject(projectName: string, pitchProposal?: string) {
  return {
    id: `preview-${Date.now()}`,
    projectName,
    pitchProposal: pitchProposal ?? null,
    deployUrl: null,
    updatedAt: new Date(),
  };
}