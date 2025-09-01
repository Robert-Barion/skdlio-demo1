import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { FeatureFlagService } from '../../../../lib/api/feature-flags/FeatureFlagService.js';
import type { UpdateFeatureFlagRequest } from '../../../../lib/types/feature-flags.js';

// Use Edge Functions when environment variable is set
const useEdgeFunctions = process.env.USE_FEATURE_FLAG_EDGE_FUNCTIONS === 'true';
const featureFlagService = new FeatureFlagService(useEdgeFunctions);

export const GET: RequestHandler = async ({ params, url }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const featureState = await featureFlagService.getTenantFeatureState(tenantId);
    
    return json({
      success: true,
      data: featureState
    });
  } catch (error) {
    console.error('Error getting feature flags:', error);
    return json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
};

export const POST: RequestHandler = async ({ params, request }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const body: UpdateFeatureFlagRequest = await request.json();
    const { moduleName, isEnabled, config } = body;

    if (!moduleName) {
      return json(
        { success: false, error: 'Module name is required' },
        { status: 400 }
      );
    }

    let result: boolean;

    if (isEnabled) {
      result = await featureFlagService.enableFeature(tenantId, moduleName, config);
    } else {
      result = await featureFlagService.disableFeature(tenantId, moduleName);
    }

    if (!result) {
      return json(
        { success: false, error: 'Failed to update feature flag' },
        { status: 500 }
      );
    }

    // Get updated feature state
    const featureState = await featureFlagService.getTenantFeatureState(tenantId);
    const updatedFeature = featureState.find(f => f.moduleName === moduleName);

    return json({
      success: true,
      data: {
        moduleName,
        isEnabled,
        config: config || {},
        ...updatedFeature
      }
    });
  } catch (error) {
    console.error('Error updating feature flag:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('MODULE_NOT_FOUND')) {
        return json(
          { success: false, error: 'Module not found' },
          { status: 404 }
        );
      }
      if (error.message.includes('DEPENDENCY_ERROR')) {
        return json(
          { success: false, error: error.message },
          { status: 400 }
        );
      }
    }

    return json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
};
