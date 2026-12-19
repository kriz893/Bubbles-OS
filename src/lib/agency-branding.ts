import { getAutoSyncedDb } from '@/lib/db';

export interface AgencyBrandingInput {
  name: string;
  logoUrl?: string;
  brandColor?: string;
  supportEmail?: string;
}

/**
 * Updates an agency's white-label brand settings.
 */
export async function updateAgencyBranding(agencyId: string, input: AgencyBrandingInput) {
  try {
    const db = await getAutoSyncedDb();

    const updatedAgency = await db.agency.update({
      where: { id: agencyId },
      data: {
        name: input.name,
        logoUrl: input.logoUrl || null,
        brandColor: input.brandColor || '#8b5cf6', // Fallback to Bubbles purple
        supportEmail: input.supportEmail || null,
      },
    });

    return { success: true, agency: updatedAgency };
  } catch (error) {
    console.error('Failed to update agency branding:', error);
    throw new Error('Branding update failed');
  }
}