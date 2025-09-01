import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { FeatureFlagService } from '../../../lib/api/feature-flags/FeatureFlagService.js';

// Use Edge Functions when environment variable is set
const useEdgeFunctions = process.env.USE_FEATURE_FLAG_EDGE_FUNCTIONS === 'true';
const featureFlagService = new FeatureFlagService(useEdgeFunctions);

export const GET: RequestHandler = async () => {
  try {
    const modules = await featureFlagService.getModuleDefinitions();
    
    return json({
      success: true,
      data: modules
    });
  } catch (error) {
    console.error('Error getting modules:', error);
    return json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
};
