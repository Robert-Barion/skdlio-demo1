import type { 
  TenantFeatureState, 
  ModuleName, 
  FeatureFlagConfig, 
  ClientFeatureFlagService as IClientFeatureFlagService 
} from '../../types/feature-flags.js';
import { supabase } from '../../supabase/client.js';

export class ClientFeatureFlagService implements IClientFeatureFlagService {
  private cache: Map<string, TenantFeatureState[]> = new Map();
  private cacheExpiry: Map<string, number> = new Map();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private currentTenantId: string | null = null;

  constructor(tenantId?: string) {
    if (tenantId) {
      this.currentTenantId = tenantId;
    }
  }

  /**
   * Set the current tenant ID
   */
  setTenantId(tenantId: string): void {
    this.currentTenantId = tenantId;
    // Clear cache when tenant changes
    this.clearCache();
  }

  /**
   * Auto-detect tenant ID from current user session
   */
  async autoDetectTenantId(): Promise<string | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // For now, use a default tenant ID for testing
        // In production, this would come from user metadata or organization
        return 'default-tenant';
      }
      return null;
    } catch (error) {
      console.error('Error auto-detecting tenant ID:', error);
      return null;
    }
  }

  /**
   * Get or auto-detect tenant ID
   */
  private async getTenantId(): Promise<string | null> {
    if (this.currentTenantId) {
      return this.currentTenantId;
    }
    
    const detectedTenantId = await this.autoDetectTenantId();
    if (detectedTenantId) {
      this.currentTenantId = detectedTenantId;
    }
    
    return detectedTenantId;
  }

  /**
   * Check if a feature is enabled for the current tenant
   */
  async isFeatureEnabled(moduleName: ModuleName): Promise<boolean> {
    const tenantId = await this.getTenantId();
    if (!tenantId) {
      console.warn('No tenant ID available for feature flag check');
      return false;
    }

    try {
      // For now, use the existing SvelteKit API route since Edge Functions have issues
      const response = await fetch(`/api/feature-flags/${tenantId}`);
      
      if (!response.ok) {
        console.error('Error checking feature status:', response.status);
        return false; // Default to disabled on error
      }

      const result = await response.json();
      
      if (!result.success) {
        console.error('Feature check failed:', result.error);
        return false; // Default to disabled on error
      }

      const feature = result.data.find((f: any) => f.moduleName === moduleName);
      return feature?.isEnabled || false;
    } catch (error) {
      console.error('Error checking feature status:', error);
      return false; // Default to disabled on error
    }
  }

  /**
   * Alias for isFeatureEnabled for consistency
   */
  async isModuleEnabled(moduleName: ModuleName): Promise<boolean> {
    return this.isFeatureEnabled(moduleName);
  }

  /**
   * Get configuration for a specific feature
   */
  async getFeatureConfig(moduleName: ModuleName): Promise<FeatureFlagConfig> {
    if (!this.currentTenantId) {
      console.warn('No tenant ID set for feature flag check');
      return {};
    }

    try {
      const featureState = await this.getTenantFeatureState();
      const feature = featureState.find(f => f.moduleName === moduleName);
      return feature?.config || {};
    } catch (error) {
      console.error('Error getting feature config:', error);
      return {}; // Return empty config on error
    }
  }

  /**
   * Get the complete feature state for the current tenant
   */
  async getTenantFeatureState(): Promise<TenantFeatureState[]> {
    const tenantId = await this.getTenantId();
    if (!tenantId) {
      throw new Error('No tenant ID available');
    }

    const cacheKey = tenantId;
    const now = Date.now();

    // Check if we have valid cached data
    const cachedData = this.cache.get(cacheKey);
    const cacheExpiry = this.cacheExpiry.get(cacheKey);

    if (cachedData && cacheExpiry && now < cacheExpiry) {
      return cachedData;
    }

    try {
      // For now, use the existing SvelteKit API route since Edge Functions have issues
      const response = await fetch(`/api/feature-flags/${tenantId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch feature flags');
      }

      const featureState = result.data;

      // Cache the result
      this.cache.set(cacheKey, featureState);
      this.cacheExpiry.set(cacheKey, now + this.CACHE_DURATION);

      return featureState;
    } catch (error) {
      console.error('Error fetching feature state:', error);
      
      // Return cached data if available, even if expired
      if (cachedData) {
        console.warn('Using expired cache due to fetch error');
        return cachedData;
      }
      
      throw error;
    }
  }

  /**
   * Refresh the feature state cache
   */
  async refreshFeatureState(): Promise<void> {
    if (!this.currentTenantId) {
      return;
    }

    // Clear cache for current tenant
    this.cache.delete(this.currentTenantId);
    this.cacheExpiry.delete(this.currentTenantId);

    // Fetch fresh data
    await this.getTenantFeatureState();
  }

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.cache.clear();
    this.cacheExpiry.clear();
  }

  /**
   * Get cached feature state without fetching from server
   */
  getCachedFeatureState(): TenantFeatureState[] | null {
    if (!this.currentTenantId) {
      return null;
    }

    const cacheKey = this.currentTenantId;
    const now = Date.now();
    const cacheExpiry = this.cacheExpiry.get(cacheKey);

    if (cacheExpiry && now < cacheExpiry) {
      return this.cache.get(cacheKey) || null;
    }

    return null;
  }

  /**
   * Check if a feature is enabled using cached data only
   */
  isFeatureEnabledCached(moduleName: ModuleName): boolean {
    const cachedData = this.getCachedFeatureState();
    if (!cachedData) {
      return false;
    }

    const feature = cachedData.find(f => f.moduleName === moduleName);
    return feature?.isEnabled || false;
  }

  /**
   * Get feature config using cached data only
   */
  getFeatureConfigCached(moduleName: ModuleName): FeatureFlagConfig {
    const cachedData = this.getCachedFeatureState();
    if (!cachedData) {
      return {};
    }

    const feature = cachedData.find(f => f.moduleName === moduleName);
    return feature?.config || {};
  }

  /**
   * Update a feature flag (this will refresh the cache)
   */
  async updateFeatureFlag(
    moduleName: ModuleName, 
    isEnabled: boolean, 
    config?: FeatureFlagConfig
  ): Promise<boolean> {
    if (!this.currentTenantId) {
      throw new Error('No tenant ID set');
    }

    try {
      // Use Edge Function instead of SvelteKit API
      const { data, error } = await supabase.functions.invoke('feature-flags-update', {
        body: {
          tenantId: this.currentTenantId,
          moduleName,
          isEnabled,
          config: config || {}
        }
      });

      if (error) {
        throw new Error(error.message || 'Failed to update feature flag');
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to update feature flag');
      }

      // Refresh cache after successful update
      await this.refreshFeatureState();

      return true;
    } catch (error) {
      console.error('Error updating feature flag:', error);
      throw error;
    }
  }

  /**
   * Update a feature (alias for updateFeatureFlag for consistency)
   */
  async updateFeature(
    moduleName: ModuleName, 
    isEnabled: boolean, 
    config?: FeatureFlagConfig
  ): Promise<boolean> {
    return this.updateFeatureFlag(moduleName, isEnabled, config);
  }

  /**
   * Get cache statistics for debugging
   */
  getCacheStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }
}
