import { getServerDatabaseUrl } from '../../supabase/config.server.js';
import postgres from 'postgres';
import type {
  TenantFeatureState,
  ModuleName,
  FeatureFlagConfig,
  FeatureFlagService as IFeatureFlagService
} from '../../types/feature-flags.js';
import { MODULE_DEPENDENCIES, ModuleNotFoundError, DependencyError } from '../../types/feature-flags.js';

export class FeatureFlagService implements IFeatureFlagService {
  private sql: postgres.Sql;
  private useEdgeFunctions: boolean;

  constructor(useEdgeFunctions: boolean = false) {
    this.useEdgeFunctions = useEdgeFunctions;
    
    if (!useEdgeFunctions) {
      const databaseUrl = getServerDatabaseUrl();
      if (!databaseUrl) {
        throw new Error('Database URL not configured');
      }
      this.sql = postgres(databaseUrl);
    }
  }

  /**
   * Get the complete feature state for a tenant
   */
  async getTenantFeatureState(tenantId: string): Promise<TenantFeatureState[]> {
    if (this.useEdgeFunctions) {
      // Use Edge Function when enabled
      return this.getTenantFeatureStateViaEdgeFunction(tenantId);
    }
    
    // Use direct database access (current implementation)
    try {
      // Get module definitions
      const modules = await this.sql`
        SELECT 
          name,
          display_name,
          description,
          category,
          icon,
          color
        FROM module_definitions
        WHERE is_active = true
        ORDER BY category DESC, display_name
      `;

      // Get feature flags for this tenant
      const featureFlags = await this.sql`
        SELECT module_name, is_enabled, config
        FROM feature_flags
        WHERE tenant_id = ${tenantId}
      `;

      // Combine module definitions with feature flags
      const featureState: TenantFeatureState[] = modules.map(module => {
        const flag = featureFlags.find(f => f.module_name === module.name);
        return {
          moduleName: module.name,
          isEnabled: flag?.is_enabled || false,
          config: flag?.config || {},
          moduleDisplayName: module.display_name,
          moduleCategory: module.category as 'core' | 'additional',
          moduleIcon: module.icon,
          moduleColor: module.color
        };
      });

      return featureState;
    } catch (error) {
      console.error('Error getting tenant feature state:', error);
      throw error;
    }
  }

  /**
   * Get tenant feature state via Edge Function
   */
  private async getTenantFeatureStateViaEdgeFunction(tenantId: string): Promise<TenantFeatureState[]> {
    try {
      // For now, use the SvelteKit API route since Edge Functions have network issues
      const response = await fetch(`${process.env.PUBLIC_APP_URL || 'http://localhost:5173'}/api/feature-flags/${tenantId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch feature flags');
      }

      return result.data;
    } catch (error) {
      console.error('Error getting tenant feature state via Edge Function:', error);
      throw error;
    }
  }

  /**
   * Check if a specific feature is enabled for a tenant
   */
  async isFeatureEnabled(tenantId: string, moduleName: ModuleName): Promise<boolean> {
    if (this.useEdgeFunctions) {
      // Use Edge Function when enabled
      return this.isFeatureEnabledViaEdgeFunction(tenantId, moduleName);
    }
    
    // Use direct database access (current implementation)
    try {
      const result = await this.sql`
        SELECT is_enabled
        FROM feature_flags
        WHERE tenant_id = ${tenantId} AND module_name = ${moduleName}
      `;

      return result.length > 0 ? result[0].is_enabled : false;
    } catch (error) {
      console.error('Error checking feature status:', error);
      return false; // Default to disabled on error
    }
  }

  /**
   * Check if feature is enabled via Edge Function
   */
  private async isFeatureEnabledViaEdgeFunction(tenantId: string, moduleName: ModuleName): Promise<boolean> {
    try {
      // For now, use the SvelteKit API route since Edge Functions have network issues
      const response = await fetch(`${process.env.PUBLIC_APP_URL || 'http://localhost:5173'}/api/feature-flags/${tenantId}`);
      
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
      console.error('Error checking feature status via Edge Function:', error);
      return false; // Default to disabled on error
    }
  }

  /**
   * Enable a feature for a tenant
   */
  async enableFeature(tenantId: string, moduleName: ModuleName, config: FeatureFlagConfig = {}, userId?: string): Promise<boolean> {
    if (this.useEdgeFunctions) {
      // Use Edge Function when enabled
      return this.enableFeatureViaEdgeFunction(tenantId, moduleName, config, userId);
    }
    
    // Use direct database access (current implementation)
    try {
      // Validate module exists
      await this.validateModuleExists(moduleName);

      // Validate dependencies
      await this.validateDependencies(moduleName, tenantId);

      // Insert or update feature flag
      await this.sql`
        INSERT INTO feature_flags (tenant_id, module_name, is_enabled, config, enabled_at, enabled_by)
        VALUES (${tenantId}, ${moduleName}, true, ${JSON.stringify(config)}, NOW(), ${userId || null})
        ON CONFLICT (tenant_id, module_name)
        DO UPDATE SET
          is_enabled = true,
          config = ${JSON.stringify(config)},
          enabled_at = NOW(),
          enabled_by = ${userId || null},
          disabled_at = NULL,
          disabled_by = NULL,
          updated_at = NOW()
      `;

      // Log the action
      await this.sql`
        INSERT INTO feature_flag_audit (tenant_id, module_name, action, new_state, user_id)
        VALUES (${tenantId}, ${moduleName}, 'enabled', ${JSON.stringify({ enabled: true, config })}, ${userId || null})
      `;

      return true;
    } catch (error) {
      console.error('Error enabling feature:', error);
      throw error;
    }
  }

  /**
   * Enable feature via Edge Function
   */
  private async enableFeatureViaEdgeFunction(tenantId: string, moduleName: ModuleName, config: FeatureFlagConfig = {}, userId?: string): Promise<boolean> {
    try {
      // For now, use the SvelteKit API route since Edge Functions have network issues
      const response = await fetch(`${process.env.PUBLIC_APP_URL || 'http://localhost:5173'}/api/feature-flags/${tenantId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          moduleName,
          isEnabled: true,
          config
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to enable feature');
      }

      return true;
    } catch (error) {
      console.error('Error enabling feature via Edge Function:', error);
      throw error;
    }
  }

  /**
   * Disable a feature for a tenant
   */
  async disableFeature(tenantId: string, moduleName: ModuleName, userId?: string): Promise<boolean> {
    if (this.useEdgeFunctions) {
      // Use Edge Function when enabled
      return this.disableFeatureViaEdgeFunction(tenantId, moduleName, userId);
    }
    
    // Use direct database access (current implementation)
    try {
      // Get previous state for audit
      const previousState = await this.sql`
        SELECT jsonb_build_object('enabled', is_enabled, 'config', config) as state
        FROM feature_flags
        WHERE tenant_id = ${tenantId} AND module_name = ${moduleName}
      `;

      // Update feature flag
      await this.sql`
        UPDATE feature_flags
        SET
          is_enabled = false,
          disabled_at = NOW(),
          disabled_by = ${userId || null},
          updated_at = NOW()
        WHERE tenant_id = ${tenantId} AND module_name = ${moduleName}
      `;

      // Log the action
      await this.sql`
        INSERT INTO feature_flag_audit (tenant_id, module_name, action, previous_state, new_state, user_id)
        VALUES (${tenantId}, ${moduleName}, 'disabled', ${previousState[0]?.state || null}, ${JSON.stringify({ enabled: false })}, ${userId || null})
      `;

      return true;
    } catch (error) {
      console.error('Error disabling feature:', error);
      throw error;
    }
  }

  /**
   * Disable feature via Edge Function
   */
  private async disableFeatureViaEdgeFunction(tenantId: string, moduleName: ModuleName, userId?: string): Promise<boolean> {
    try {
      // For now, use the SvelteKit API route since Edge Functions have network issues
      const response = await fetch(`${process.env.PUBLIC_APP_URL || 'http://localhost:5173'}/api/feature-flags/${tenantId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          moduleName,
          isEnabled: false
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to disable feature');
      }

      return true;
    } catch (error) {
      console.error('Error disabling feature via Edge Function:', error);
      throw error;
    }
  }

  /**
   * Update feature configuration
   */
  async updateFeatureConfig(tenantId: string, moduleName: ModuleName, config: FeatureFlagConfig, userId?: string): Promise<boolean> {
    try {
      // Validate module exists
      await this.validateModuleExists(moduleName);

      // Get previous state for audit
      const previousState = await this.sql`
        SELECT jsonb_build_object('enabled', is_enabled, 'config', config) as state
        FROM feature_flags
        WHERE tenant_id = ${tenantId} AND module_name = ${moduleName}
      `;

      // Update feature flag
      await this.sql`
        UPDATE feature_flags
        SET
          config = ${JSON.stringify(config)},
          updated_at = NOW()
        WHERE tenant_id = ${tenantId} AND module_name = ${moduleName}
      `;

      // Log the action
      await this.sql`
        INSERT INTO feature_flag_audit (tenant_id, module_name, action, previous_state, new_state, user_id)
        VALUES (${tenantId}, ${moduleName}, 'configured', ${previousState[0]?.state || null}, ${JSON.stringify({ config })}, ${userId || null})
      `;

      return true;
    } catch (error) {
      console.error('Error updating feature config:', error);
      throw error;
    }
  }

  /**
   * Get all module definitions
   */
  async getModuleDefinitions() {
    try {
      const modules = await this.sql`
        SELECT 
          id,
          name,
          display_name,
          description,
          category,
          icon,
          color,
          dependencies,
          is_active,
          created_at,
          updated_at
        FROM module_definitions
        WHERE is_active = true
        ORDER BY category DESC, display_name
      `;

      return modules.map(module => ({
        id: module.id,
        name: module.name,
        displayName: module.display_name,
        description: module.description,
        category: module.category as 'core' | 'additional',
        icon: module.icon,
        color: module.color,
        dependencies: module.dependencies || [],
        isActive: module.is_active,
        createdAt: module.created_at,
        updatedAt: module.updated_at
      }));
    } catch (error) {
      console.error('Error getting module definitions:', error);
      throw error;
    }
  }

  /**
   * Validate that a module exists and is active
   */
  private async validateModuleExists(moduleName: ModuleName): Promise<void> {
    const result = await this.sql`
      SELECT 1 FROM module_definitions 
      WHERE name = ${moduleName} AND is_active = true
    `;

    if (result.length === 0) {
      throw new ModuleNotFoundError(moduleName);
    }
  }

  /**
   * Validate that all dependencies are enabled
   */
  private async validateDependencies(moduleName: ModuleName, tenantId: string): Promise<void> {
    const dependencies = MODULE_DEPENDENCIES[moduleName] || [];
    
    if (dependencies.length === 0) {
      return; // No dependencies
    }

    const enabledModules = await this.sql`
      SELECT module_name FROM feature_flags 
      WHERE tenant_id = ${tenantId} AND is_enabled = true
    `;

    const enabledModuleNames = enabledModules.map(m => m.module_name);
    const missingDependencies = dependencies.filter(dep => !enabledModuleNames.includes(dep));

    if (missingDependencies.length > 0) {
      throw new DependencyError(moduleName, missingDependencies);
    }
  }

  /**
   * Validate that no dependent modules are enabled
   */
  private async validateNoDependentModules(moduleName: ModuleName, tenantId: string): Promise<void> {
    const dependentModules = Object.entries(MODULE_DEPENDENCIES)
      .filter(([_, deps]) => deps.includes(moduleName))
      .map(([name]) => name);

    if (dependentModules.length === 0) {
      return; // No dependent modules
    }

    const enabledDependentModules = await this.sql`
      SELECT module_name FROM feature_flags 
      WHERE tenant_id = ${tenantId} AND module_name = ANY(${dependentModules}) AND is_enabled = true
    `;

    if (enabledDependentModules.length > 0) {
      const moduleNames = enabledDependentModules.map(m => m.module_name);
      throw new Error(`Cannot disable module '${moduleName}' because the following modules depend on it: ${moduleNames.join(', ')}`);
    }
  }

  /**
   * Log audit event
   */
  private async logAuditEvent(tenantId: string, moduleName: string, action: string, previousState?: any, newState?: any, userId?: string): Promise<void> {
    try {
      await this.sql`
        INSERT INTO feature_flag_audit (tenant_id, module_name, action, previous_state, new_state, user_id)
        VALUES (${tenantId}, ${moduleName}, ${action}, ${previousState ? JSON.stringify(previousState) : null}, ${newState ? JSON.stringify(newState) : null}, ${userId || null})
      `;
    } catch (error) {
      console.error('Error logging audit event:', error);
      // Don't throw - audit logging failure shouldn't break the main operation
    }
  }
}
