// RBAC System Types

export interface Role {
  id: string;
  tenant_id: string;
  name: string;
  display_name: string;
  description?: string;
  permissions: string[];
  is_system_role: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  tenant_id: string;
  role_id: string;
  assigned_by?: string;
  assigned_at: string;
  expires_at?: string;
}

export interface Permission {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  resource: string;
  action: string;
  conditions?: PermissionConditions;
  created_at: string;
}

export interface PermissionConditions {
  costCentre?: string[];
  location?: string[];
  department?: string[];
  timeRestriction?: {
    startTime?: string;
    endTime?: string;
    daysOfWeek?: number[];
  };
  dataScope?: 'own' | 'team' | 'department' | 'all';
}

export interface RolePermission {
  role_id: string;
  permission_id: string;
  granted_at: string;
  granted_by?: string;
}

// Role definitions based on personas
export const SYSTEM_ROLES = {
  SYSTEM_ADMIN: 'system_admin',
  TENANT_OWNER: 'tenant_owner',
  BUSINESS_OWNER: 'business_owner',
  ROSTER_MANAGER: 'roster_manager',
  PAYROLL_MANAGER: 'payroll_manager',
  LINE_MANAGER: 'line_manager',
  EMPLOYEE: 'employee'
} as const;

export type SystemRole = typeof SYSTEM_ROLES[keyof typeof SYSTEM_ROLES];

// Resource definitions
export const RESOURCES = {
  // Core Modules
  DASHBOARD: 'dashboard',
  ROSTERS: 'rosters',
  EMPLOYEES: 'employees',
  TIMESHEETS: 'timesheets',
  LEAVE: 'leave',
  PAYROLL: 'payroll',
  
  // Additional Modules
  COST_CENTRES: 'cost_centres',
  COMPLIANCE: 'compliance',
  REPORTS: 'reports',
  NOTIFICATIONS: 'notifications',
  INTEGRATIONS: 'integrations',
  
  // System
  USERS: 'users',
  ROLES: 'roles',
  SETTINGS: 'settings',
  FEATURE_FLAGS: 'feature_flags',
  AUDIT: 'audit'
} as const;

export type Resource = typeof RESOURCES[keyof typeof RESOURCES];

// Action definitions
export const ACTIONS = {
  CREATE: 'create',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',
  PUBLISH: 'publish',
  APPROVE: 'approve',
  EXPORT: 'export',
  CONFIGURE: 'configure',
  MANAGE: 'manage',
  REQUEST: 'request',
  PROCESS: 'process',
  RECONCILE: 'reconcile',
  ADJUST: 'adjust',
  ASSIGN: 'assign',
  REVOKE: 'revoke',
  INVITE: 'invite',
  SEND: 'send',
  RECEIVE: 'receive',
  SYNC: 'sync',
  EXECUTIVE: 'executive',
  FINANCIAL: 'financial',
  TEMPLATE_CREATE: 'template_create',
  TEMPLATE_UPDATE: 'template_update',
  AVAILABILITY_READ: 'availability_read',
  AVAILABILITY_UPDATE: 'availability_update',
  ASSIGN_ROLES: 'assign_roles',
  ACCRUALS_MANAGE: 'accruals_manage',
  SCHEDULE: 'schedule',
  DEPLOY: 'deploy'
} as const;

export type Action = typeof ACTIONS[keyof typeof ACTIONS];

// Permission name type
export type PermissionName = `${Resource}:${Action}`;

// Role definitions with permissions
export const ROLE_DEFINITIONS: Record<SystemRole, {
  displayName: string;
  description: string;
  permissions: PermissionName[];
}> = {
  [SYSTEM_ROLES.SYSTEM_ADMIN]: {
    displayName: 'System Administrator',
    description: 'Full platform access and management',
    permissions: [
      // Tenant Management
      'users:create', 'users:read', 'users:update', 'users:delete',
      'users:invite', 'users:assign_roles', 'users:revoke_roles',
      
      // Role Management
      'roles:create', 'roles:read', 'roles:update', 'roles:delete',
      
      // System Configuration
      'settings:read', 'settings:update',
      
      // Feature Flags
      'feature_flags:read', 'feature_flags:manage', 'feature_flags:deploy',
      
      // Audit & Compliance
      'audit:read', 'audit:export',
      
      // All other permissions
      'dashboard:read', 'dashboard:executive', 'dashboard:financial',
      'rosters:create', 'rosters:read', 'rosters:update', 'rosters:delete',
      'rosters:publish', 'rosters:unpublish', 'rosters:approve',
      'rosters:template_create', 'rosters:template_update',
      'employees:create', 'employees:read', 'employees:update', 'employees:delete',
      'employees:assign_roles', 'employees:availability_read', 'employees:availability_update',
      'payroll:read', 'payroll:process', 'payroll:approve', 'payroll:export', 'payroll:reconcile',
      'timesheets:read', 'timesheets:approve', 'timesheets:adjust', 'timesheets:export',
      'leave:read', 'leave:request', 'leave:approve', 'leave:adjust', 'leave:accruals_manage',
      'cost_centres:create', 'cost_centres:read', 'cost_centres:update', 'cost_centres:delete', 'cost_centres:assign',
      'reports:read', 'reports:financial', 'reports:compliance', 'reports:analytics', 'reports:export', 'reports:schedule',
      'notifications:send', 'notifications:configure', 'notifications:receive',
      'integrations:read', 'integrations:configure', 'integrations:sync'
    ]
  },
  
  [SYSTEM_ROLES.TENANT_OWNER]: {
    displayName: 'Tenant Owner',
    description: 'Full tenant management and configuration',
    permissions: [
      // Organization Management
      'users:read', 'users:update',
      
      // User Management (within tenant)
      'users:invite', 'users:assign_roles', 'users:revoke_roles',
      
      // System Settings
      'settings:read', 'settings:update',
      
      // Feature Management
      'feature_flags:read', 'feature_flags:manage',
      
      // All Business Owner permissions
      'dashboard:read', 'dashboard:executive', 'dashboard:financial',
      'rosters:create', 'rosters:read', 'rosters:update', 'rosters:delete',
      'rosters:publish', 'rosters:unpublish', 'rosters:approve',
      'rosters:template_create', 'rosters:template_update',
      'employees:create', 'employees:read', 'employees:update', 'employees:delete',
      'employees:assign_roles', 'employees:availability_read', 'employees:availability_update',
      'payroll:read', 'payroll:process', 'payroll:approve', 'payroll:export', 'payroll:reconcile',
      'timesheets:read', 'timesheets:approve', 'timesheets:adjust', 'timesheets:export',
      'leave:read', 'leave:request', 'leave:approve', 'leave:adjust', 'leave:accruals_manage',
      'cost_centres:create', 'cost_centres:read', 'cost_centres:update', 'cost_centres:delete', 'cost_centres:assign',
      'reports:read', 'reports:financial', 'reports:compliance', 'reports:analytics', 'reports:export', 'reports:schedule',
      'notifications:send', 'notifications:configure', 'notifications:receive',
      'integrations:read', 'integrations:configure', 'integrations:sync'
    ]
  },
  
  [SYSTEM_ROLES.BUSINESS_OWNER]: {
    displayName: 'Business Owner',
    description: 'Strategic oversight and financial management',
    permissions: [
      // Financial & Cost Management
      'cost_centres:read', 'cost_centres:update',
      'payroll:read', 'payroll:approve',
      
      // Strategic Reporting
      'reports:financial', 'reports:compliance', 'reports:analytics',
      'reports:export', 'reports:schedule',
      
      // KPI & Dashboard Access
      'dashboard:executive', 'dashboard:financial',
      
      // Approval Workflows
      'rosters:approve', 'leave:approve', 'timesheets:approve',
      
      // Compliance Management
      'compliance:read',
      
      // All Roster Manager permissions
      'dashboard:read',
      'rosters:create', 'rosters:read', 'rosters:update', 'rosters:delete',
      'rosters:publish', 'rosters:unpublish',
      'rosters:template_create', 'rosters:template_update',
      'employees:read', 'employees:update', 'employees:assign_roles',
      'employees:availability_read', 'employees:availability_update',
      'timesheets:read', 'timesheets:export',
      'leave:read', 'leave:request',
      'cost_centres:read', 'cost_centres:assign',
      'reports:read',
      'notifications:send', 'notifications:configure'
    ]
  },
  
  [SYSTEM_ROLES.ROSTER_MANAGER]: {
    displayName: 'Roster Manager',
    description: 'Roster creation, scheduling, and team management',
    permissions: [
      // Roster Management
      'rosters:create', 'rosters:read', 'rosters:update', 'rosters:delete',
      'rosters:publish', 'rosters:unpublish', 'rosters:approve',
      'rosters:template_create', 'rosters:template_update',
      
      // Employee Management
      'employees:read', 'employees:update', 'employees:assign_roles',
      'employees:availability_read', 'employees:availability_update',
      
      // Cost Centre Management
      'cost_centres:read', 'cost_centres:assign',
      
      // Reporting
      'reports:read',
      
      // Notifications
      'notifications:send', 'notifications:configure',
      
      // All Line Manager permissions
      'dashboard:read',
      'timesheets:read', 'timesheets:approve',
      'leave:read', 'leave:approve',
      'notifications:receive'
    ]
  },
  
  [SYSTEM_ROLES.PAYROLL_MANAGER]: {
    displayName: 'Payroll Manager',
    description: 'Payroll processing and timesheet management',
    permissions: [
      // Payroll Management
      'payroll:read', 'payroll:process', 'payroll:approve',
      'payroll:export', 'payroll:reconcile',
      
      // Timesheet Management
      'timesheets:read', 'timesheets:approve', 'timesheets:adjust',
      'timesheets:export',
      
      // Leave Management
      'leave:read', 'leave:approve', 'leave:adjust',
      'leave:accruals_manage',
      
      // Financial Reports
      'reports:financial',
      
      // Integration Management
      'integrations:read', 'integrations:configure', 'integrations:sync'
    ]
  },
  
  [SYSTEM_ROLES.LINE_MANAGER]: {
    displayName: 'Line Manager',
    description: 'Team supervision and shift management',
    permissions: [
      // Team Management
      'employees:read', 'employees:availability_read',
      
      // Roster Access
      'rosters:read',
      
      // Employee Management
      'leave:approve',
      
      // Time Tracking
      'timesheets:read', 'timesheets:approve',
      
      // Basic Reporting
      'reports:read',
      
      // Notifications
      'notifications:receive'
    ]
  },
  
  [SYSTEM_ROLES.EMPLOYEE]: {
    displayName: 'Employee',
    description: 'Self-service and personal schedule management',
    permissions: [
      // Self-Service
      'employees:read', 'employees:update',
      'employees:availability_read', 'employees:availability_update',
      'leave:request', 'leave:read',
      
      // Roster Access
      'rosters:read',
      
      // Time Tracking
      'timesheets:read',
      
      // Notifications
      'notifications:receive'
    ]
  }
};

// Route configuration with permissions
export interface RouteConfig {
  path: string;
  permissions: PermissionName[];
  roles: SystemRole[];
  conditions?: {
    dataScope?: 'own' | 'team' | 'department' | 'all';
  };
}

export const ROUTES: Record<string, RouteConfig> = {
  // Dashboard Routes
  DASHBOARD: {
    path: '/app',
    permissions: ['dashboard:read'],
    roles: ['business_owner', 'roster_manager', 'payroll_manager', 'line_manager']
  },
  
  // Roster Management
  ROSTERS: {
    path: '/app/rosters',
    permissions: ['rosters:read'],
    roles: ['roster_manager', 'line_manager']
  },
  ROSTER_BUILDER: {
    path: '/app/rosters/builder',
    permissions: ['rosters:create', 'rosters:update'],
    roles: ['roster_manager']
  },
  
  // Employee Management
  EMPLOYEES: {
    path: '/app/employees',
    permissions: ['employees:read'],
    roles: ['roster_manager', 'line_manager']
  },
  EMPLOYEE_DETAILS: {
    path: '/app/employees/[id]',
    permissions: ['employees:read'],
    roles: ['roster_manager', 'line_manager'],
    conditions: {
      dataScope: 'own'
    }
  },
  
  // Payroll & Timesheets
  PAYROLL: {
    path: '/app/payroll',
    permissions: ['payroll:read'],
    roles: ['payroll_manager', 'business_owner']
  },
  TIMESHEETS: {
    path: '/app/timesheets',
    permissions: ['timesheets:read'],
    roles: ['payroll_manager', 'line_manager', 'employee'],
    conditions: {
      dataScope: 'own'
    }
  },
  
  // Settings & Admin
  SETTINGS: {
    path: '/app/settings',
    permissions: ['settings:read'],
    roles: ['tenant_owner', 'business_owner']
  },
  USER_MANAGEMENT: {
    path: '/app/users',
    permissions: ['users:read'],
    roles: ['tenant_owner', 'business_owner']
  }
};

// Navigation item interface
export interface NavigationItem {
  label: string;
  href: string;
  icon: string;
  permissions: PermissionName[];
  roles: SystemRole[];
  children?: NavigationItem[];
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    label: 'Dashboard',
    href: '/app',
    icon: 'dashboard',
    permissions: ['dashboard:read'],
    roles: ['business_owner', 'roster_manager', 'payroll_manager', 'line_manager']
  },
  {
    label: 'Rosters',
    href: '/app/rosters',
    icon: 'calendar',
    permissions: ['rosters:read'],
    roles: ['roster_manager', 'line_manager']
  },
  {
    label: 'Employees',
    href: '/app/employees',
    icon: 'users',
    permissions: ['employees:read'],
    roles: ['roster_manager', 'line_manager']
  },
  {
    label: 'Payroll',
    href: '/app/payroll',
    icon: 'dollar-sign',
    permissions: ['payroll:read'],
    roles: ['payroll_manager', 'business_owner']
  },
  {
    label: 'Reports',
    href: '/app/reports',
    icon: 'bar-chart',
    permissions: ['reports:read'],
    roles: ['business_owner', 'roster_manager', 'payroll_manager']
  },
  {
    label: 'Settings',
    href: '/app/settings',
    icon: 'settings',
    permissions: ['settings:read'],
    roles: ['tenant_owner', 'business_owner']
  }
];

// RBAC service interface
export interface RBACService {
  getUserPermissions(userId: string, tenantId: string): Promise<PermissionName[]>;
  getUserRoles(userId: string, tenantId: string): Promise<SystemRole[]>;
  hasPermission(userId: string, tenantId: string, permission: PermissionName): Promise<boolean>;
  hasRole(userId: string, tenantId: string, role: SystemRole): Promise<boolean>;
  hasAnyPermission(userId: string, tenantId: string, permissions: PermissionName[]): Promise<boolean>;
  hasAnyRole(userId: string, tenantId: string, roles: SystemRole[]): Promise<boolean>;
  canAccessRoute(userId: string, tenantId: string, route: RouteConfig): Promise<boolean>;
}

