// Feature Flag System Type Definitions

export interface ModuleDefinition {
  id: string;
  name: string;
  displayName: string;
  description: string;
  category: 'core' | 'additional';
  icon: string;
  color: string;
  dependencies: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FeatureFlag {
  id: string;
  tenantId: string;
  moduleName: string;
  isEnabled: boolean;
  config: Record<string, any>;
  enabledAt?: string;
  disabledAt?: string;
  enabledBy?: string;
  disabledBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeatureFlagAudit {
  id: string;
  tenantId: string;
  moduleName: string;
  action: 'enabled' | 'disabled' | 'configured';
  previousState?: Record<string, any>;
  newState?: Record<string, any>;
  userId?: string;
  reason?: string;
  createdAt: string;
}

export interface TenantFeatureState {
  description: any;
  moduleName: string;
  isEnabled: boolean;
  config: Record<string, any>;
  moduleDisplayName: string;
  moduleCategory: 'core' | 'additional';
  moduleIcon: string;
  moduleColor: string;
}

export interface FeatureFlagConfig {
  [key: string]: any;
}

// Module constants
export const CORE_MODULES = [
  'people',
  'rostering', 
  'reports',
  'settings'
] as const;

export const ADDITIONAL_MODULES = [
  'ai_scheduling',
  'mobile_app',
  'compliance',
  'payroll',
  'time_tracking',
  'leave_management',
  'cost_centres',
  'notifications',
  'api_access',
  'audit_logs'
] as const;

export const ALL_MODULES = [...CORE_MODULES, ...ADDITIONAL_MODULES] as const;

export type CoreModule = typeof CORE_MODULES[number];
export type AdditionalModule = typeof ADDITIONAL_MODULES[number];
export type ModuleName = typeof ALL_MODULES[number];

// Module dependencies mapping
export const MODULE_DEPENDENCIES: Record<ModuleName, ModuleName[]> = {
  // Core modules
  people: [],
  rostering: ['people'],
  reports: ['people', 'rostering'],
  settings: [],
  
  // Additional modules
  ai_scheduling: ['rostering'],
  mobile_app: ['people'],
  compliance: ['rostering'],
  payroll: ['people', 'rostering'],
  time_tracking: ['people'],
  leave_management: ['people'],
  cost_centres: ['people'],
  notifications: [],
  api_access: [],
  audit_logs: []
};

// Module categories
export const MODULE_CATEGORIES = {
  core: 'Core modules that are always available',
  additional: 'Optional modules that can be enabled/disabled'
} as const;

// API Response types
export interface GetFeatureFlagsResponse {
  success: boolean;
  data: TenantFeatureState[];
  error?: string;
}

export interface UpdateFeatureFlagRequest {
  moduleName: ModuleName;
  isEnabled: boolean;
  config?: FeatureFlagConfig;
}

export interface UpdateFeatureFlagResponse {
  success: boolean;
  data: FeatureFlag;
  error?: string;
}

export interface GetModulesResponse {
  success: boolean;
  data: ModuleDefinition[];
  error?: string;
}

// Edge Function Response types
export interface EdgeFunctionResponse<T = any> {
  success: boolean;
  data: T;
  error?: string;
  timestamp?: string;
}

export interface FeatureFlagGetStateResponse {
  module_name: string;
  is_enabled: boolean;
  config: FeatureFlagConfig;
  module_display_name: string;
  module_category: string;
  module_icon: string;
  module_color: string;
}

export interface FeatureFlagCheckModuleResponse {
  moduleName: string;
  isEnabled: boolean;
  timestamp: string;
}

export interface FeatureFlagUpdateResponse {
  moduleName: string;
  isEnabled: boolean;
  updated: boolean;
  timestamp: string;
}

// Service interfaces
export interface FeatureFlagService {
  getTenantFeatureState(tenantId: string): Promise<TenantFeatureState[]>;
  isFeatureEnabled(tenantId: string, moduleName: ModuleName): Promise<boolean>;
  enableFeature(tenantId: string, moduleName: ModuleName, config?: FeatureFlagConfig, userId?: string): Promise<boolean>;
  disableFeature(tenantId: string, moduleName: ModuleName, userId?: string): Promise<boolean>;
  getFeatureConfig(tenantId: string, moduleName: ModuleName): Promise<FeatureFlagConfig>;
}

export interface ClientFeatureFlagService {
  isFeatureEnabled(moduleName: ModuleName): Promise<boolean>;
  isModuleEnabled(moduleName: ModuleName): Promise<boolean>;
  getFeatureConfig(moduleName: ModuleName): Promise<FeatureFlagConfig>;
  getTenantFeatureState(): Promise<TenantFeatureState[]>;
  refreshFeatureState(): Promise<void>;
  updateFeature(moduleName: ModuleName, isEnabled: boolean, config?: FeatureFlagConfig): Promise<boolean>;
}

// Component props
export interface FeatureFlagProps {
  module: ModuleName;
  fallback?: any;
  children: any;
}

export interface ModuleManagerProps {
  tenantId: string;
  onUpdate?: (moduleName: ModuleName, isEnabled: boolean) => void;
}

// Error types
export class FeatureFlagError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'FeatureFlagError';
  }
}

export class ModuleNotFoundError extends FeatureFlagError {
  constructor(moduleName: string) {
    super(`Module '${moduleName}' not found`, 'MODULE_NOT_FOUND');
  }
}

export class DependencyError extends FeatureFlagError {
  constructor(moduleName: string, dependencies: string[]) {
    super(`Module '${moduleName}' requires dependencies: ${dependencies.join(', ')}`, 'DEPENDENCY_ERROR');
  }
}

export class TenantNotFoundError extends FeatureFlagError {
  constructor(tenantId: string) {
    super(`Tenant '${tenantId}' not found`, 'TENANT_NOT_FOUND');
  }
}
