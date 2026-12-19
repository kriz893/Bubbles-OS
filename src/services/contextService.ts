// src/services/contextService.ts

import { supabase } from '../lib/supabaseClient';
import { BubblesProjectBlueprint, BusinessContext } from '../types/blueprint';

export class ContextService {
  // Save or update business brand context
  async saveBusinessProfile(userId: string, context: BusinessContext) {
    const { data, error } = await supabase
      .from('business_profiles')
      .upsert({
        user_id: userId,
        company_name: context.companyName,
        industry: context.industry,
        target_audience: context.targetAudience,
        brand_aesthetic: context.brandAesthetic,
        updated_at: new Date().toISOString(),
      });

    if (error) throw error;
    return data;
  }

  // Fetch brand context to feed into Bubbles' System Prompt dynamically
  async getBusinessProfile(userId: string): Promise<BusinessContext | null> {
    const { data, error } = await supabase
      .from('business_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !data) return null;

    return {
      companyName: data.company_name,
      industry: data.industry,
      targetAudience: data.target_audience,
      brandAesthetic: data.brand_aesthetic,
    };
  }

  // Save a generated project blueprint to project history
  async saveProjectBlueprint(userId: string, blueprint: BubblesProjectBlueprint) {
    const { data, error } = await supabase
      .from('projects')
      .upsert({
        id: blueprint.projectId,
        user_id: userId,
        blueprint_data: blueprint,
        created_at: new Date().toISOString(),
      });

    if (error) throw error;
    return data;
  }
}

export const contextService = new ContextService();