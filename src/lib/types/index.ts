// Basic type definitions for the application
import type { Employee, CreateEmployeeData, UpdateEmployeeData, EmployeeListResponse } from './employee';
import type { 
  ModuleDefinition, 
  FeatureFlag, 
  FeatureFlagAudit, 
  TenantFeatureState, 
  FeatureFlagConfig,
  ModuleName,
  CoreModule,
  AdditionalModule,
  FeatureFlagService,
  ClientFeatureFlagService,
  FeatureFlagProps,
  ModuleManagerProps,
  FeatureFlagError,
  ModuleNotFoundError,
  DependencyError,
  TenantNotFoundError
} from './feature-flags';
import type {
  BadgeColorConfig,
  StatusBadgeColors,
  TypeBadgeColors,
  PriorityBadgeColors,
  BadgeColorSystem
} from './badge-colors';

// Employee Export Types
export type { Employee, CreateEmployeeData, UpdateEmployeeData, EmployeeListResponse };

// Feature Flag Export Types
export type { 
  ModuleDefinition, 
  FeatureFlag, 
  FeatureFlagAudit, 
  TenantFeatureState, 
  FeatureFlagConfig,
  ModuleName,
  CoreModule,
  AdditionalModule,
  FeatureFlagService,
  ClientFeatureFlagService,
  FeatureFlagProps,
  ModuleManagerProps,
  FeatureFlagError,
  ModuleNotFoundError,
  DependencyError,
  TenantNotFoundError
};

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'MANAGER' | 'USER';
  status: 'ACTIVE' | 'TERMINATED';
  createdAt: string;
  updatedAt: string;
}

export interface CostCentre {
  id: string;
  name: string;
  type: CostCentreType;
  code?: string;
  budget?: number;
  totalSpending?: number;
  userCount?: number;
  shiftCount?: number;
  parentId?: string;
  customTypeId?: string;
  children?: CostCentre[];
}

export type CostCentreType = 
  | 'location'
  | 'department'
  | 'project'
  | 'custom';

export interface CustomCostCentreType {
  id: string;
  name: string;
  icon?: string;
}

export interface CostCentreTypeConfig {
  label: string;
  icon: string;
  color?: string;
}

// Filter Types
export type {
  FilterType,
  FilterOperator,
  FilterOption,
  FilterConfig,
  FilterValue,
  FilterState,
  FilterBarProps,
  SupabaseFilterQuery
} from './filters';

// Badge Color Types
export type {
  BadgeColorConfig,
  StatusBadgeColors,
  TypeBadgeColors,
  PriorityBadgeColors,
  BadgeColorSystem
} from './badge-colors';

export {
  FILTER_PRESETS,
  buildSupabaseQuery,
  parseUrlFilters,
  buildUrlParams
} from './filters';
