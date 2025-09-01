# RBAC Permission Reference

## Overview

This document provides a comprehensive reference for all permissions available in the SKDL.io RBAC system. Each permission follows the format `resource:action` and is organized by functional area.

## Permission Format

### Structure
```
resource:action
```

### Examples
- `rosters:create` - Create new rosters
- `employees:read` - View employee data
- `payroll:approve` - Approve payroll entries

## Core Resources

### Dashboard
Permissions for dashboard access and analytics.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `dashboard:read` | View dashboard and analytics | All roles |
| `dashboard:export` | Export dashboard data | Manager roles |
| `dashboard:configure` | Configure dashboard widgets | Admin roles |

### Rosters
Permissions for roster management and scheduling.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `rosters:create` | Create new rosters | Roster Manager, Line Manager |
| `rosters:read` | View rosters and schedules | All roles |
| `rosters:update` | Modify existing rosters | Roster Manager, Line Manager |
| `rosters:delete` | Delete rosters | Roster Manager |
| `rosters:publish` | Publish rosters to employees | Roster Manager |
| `rosters:approve` | Approve roster changes | Business Owner |
| `rosters:export` | Export roster data | Manager roles |
| `rosters:import` | Import roster data | Roster Manager |

### Employees
Permissions for employee data management.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `employees:create` | Add new employees | HR Manager, Business Owner |
| `employees:read` | View employee information | Manager roles |
| `employees:update` | Modify employee data | HR Manager, Business Owner |
| `employees:delete` | Remove employees | HR Manager, Business Owner |
| `employees:manage` | Full employee management | HR Manager, Business Owner |
| `employees:export` | Export employee data | Manager roles |
| `employees:import` | Import employee data | HR Manager |

### Payroll
Permissions for payroll operations and processing.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `payroll:read` | View payroll information | Payroll Manager, Business Owner |
| `payroll:create` | Create payroll entries | Payroll Manager |
| `payroll:update` | Modify payroll entries | Payroll Manager |
| `payroll:delete` | Delete payroll entries | Payroll Manager |
| `payroll:approve` | Approve payroll for processing | Business Owner |
| `payroll:process` | Process payroll runs | Payroll Manager |
| `payroll:export` | Export payroll data | Payroll Manager |
| `payroll:reports` | Generate payroll reports | Payroll Manager, Business Owner |

### Timesheets
Permissions for time tracking and approval.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `timesheets:read` | View timesheet data | Manager roles |
| `timesheets:create` | Create timesheet entries | All roles |
| `timesheets:update` | Modify timesheet entries | Employee (own), Manager (team) |
| `timesheets:delete` | Delete timesheet entries | Employee (own), Manager (team) |
| `timesheets:approve` | Approve timesheet submissions | Manager roles |
| `timesheets:export` | Export timesheet data | Manager roles |
| `timesheets:reports` | Generate timesheet reports | Manager roles |

### Leave
Permissions for leave management and requests.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `leave:read` | View leave information | Manager roles |
| `leave:create` | Submit leave requests | All roles |
| `leave:update` | Modify leave requests | Employee (own), Manager (team) |
| `leave:delete` | Cancel leave requests | Employee (own), Manager (team) |
| `leave:approve` | Approve leave requests | Manager roles |
| `leave:reject` | Reject leave requests | Manager roles |
| `leave:export` | Export leave data | Manager roles |
| `leave:reports` | Generate leave reports | Manager roles |

### Cost Centres
Permissions for cost centre and budget management.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `cost_centres:create` | Create cost centres | Business Owner |
| `cost_centres:read` | View cost centre data | Manager roles |
| `cost_centres:update` | Modify cost centres | Business Owner |
| `cost_centres:delete` | Delete cost centres | Business Owner |
| `cost_centres:assign` | Assign employees to cost centres | Manager roles |
| `cost_centres:budget` | Manage cost centre budgets | Business Owner |
| `cost_centres:reports` | Generate cost centre reports | Manager roles |

### Reports
Permissions for reporting and analytics.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `reports:read` | View reports | Manager roles |
| `reports:create` | Create custom reports | Manager roles |
| `reports:update` | Modify reports | Manager roles |
| `reports:delete` | Delete reports | Manager roles |
| `reports:export` | Export reports | Manager roles |
| `reports:schedule` | Schedule automated reports | Manager roles |
| `reports:financial` | Access financial reports | Business Owner, Payroll Manager |
| `reports:compliance` | Access compliance reports | Manager roles |

### Settings
Permissions for system configuration.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `settings:read` | View system settings | Manager roles |
| `settings:update` | Modify system settings | Admin roles |
| `settings:configure` | Configure system features | Admin roles |
| `settings:backup` | Manage system backups | System Admin |
| `settings:restore` | Restore system data | System Admin |

## Administrative Resources

### Users
Permissions for user management.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `users:create` | Create new users | System Admin, Tenant Owner |
| `users:read` | View user information | System Admin, Tenant Owner |
| `users:update` | Modify user data | System Admin, Tenant Owner |
| `users:delete` | Remove users | System Admin, Tenant Owner |
| `users:manage` | Full user management | System Admin, Tenant Owner |
| `users:activate` | Activate/deactivate users | System Admin, Tenant Owner |
| `users:reset_password` | Reset user passwords | System Admin, Tenant Owner |

### Roles
Permissions for role management.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `roles:create` | Create custom roles | System Admin, Tenant Owner |
| `roles:read` | View role definitions | System Admin, Tenant Owner |
| `roles:update` | Modify role definitions | System Admin, Tenant Owner |
| `roles:delete` | Delete roles | System Admin, Tenant Owner |
| `roles:assign` | Assign roles to users | System Admin, Tenant Owner |
| `roles:permissions` | Manage role permissions | System Admin, Tenant Owner |

### Feature Flags
Permissions for feature flag management.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `feature_flags:read` | View feature flags | Manager roles |
| `feature_flags:update` | Modify feature flags | System Admin, Tenant Owner |
| `feature_flags:create` | Create feature flags | System Admin |
| `feature_flags:delete` | Delete feature flags | System Admin |

### Audit
Permissions for audit logs and compliance.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `audit:read` | View audit logs | System Admin, Tenant Owner |
| `audit:export` | Export audit logs | System Admin, Tenant Owner |
| `audit:configure` | Configure audit settings | System Admin |
| `audit:reports` | Generate audit reports | System Admin, Tenant Owner |

## Operational Resources

### Notifications
Permissions for notification management.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `notifications:read` | View notifications | All roles |
| `notifications:create` | Create notifications | Manager roles |
| `notifications:update` | Modify notifications | Manager roles |
| `notifications:delete` | Delete notifications | Manager roles |
| `notifications:send` | Send notifications | Manager roles |
| `notifications:configure` | Configure notification settings | Admin roles |

### Integrations
Permissions for third-party integrations.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `integrations:read` | View integration status | Manager roles |
| `integrations:create` | Create new integrations | System Admin |
| `integrations:update` | Modify integrations | System Admin |
| `integrations:delete` | Remove integrations | System Admin |
| `integrations:configure` | Configure integrations | System Admin |
| `integrations:test` | Test integration connections | System Admin |

### API Access
Permissions for API access and management.

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `api:read` | View API documentation | Developer roles |
| `api:create` | Create API keys | System Admin |
| `api:update` | Modify API keys | System Admin |
| `api:delete` | Delete API keys | System Admin |
| `api:logs` | View API usage logs | System Admin |

## Permission Categories

### Read Permissions
Permissions that allow viewing data without modification.

```typescript
const READ_PERMISSIONS = [
  'dashboard:read',
  'rosters:read',
  'employees:read',
  'payroll:read',
  'timesheets:read',
  'leave:read',
  'cost_centres:read',
  'reports:read',
  'settings:read',
  'users:read',
  'roles:read',
  'feature_flags:read',
  'audit:read',
  'notifications:read',
  'integrations:read',
  'api:read'
];
```

### Write Permissions
Permissions that allow creating and modifying data.

```typescript
const WRITE_PERMISSIONS = [
  'rosters:create',
  'rosters:update',
  'employees:create',
  'employees:update',
  'payroll:create',
  'payroll:update',
  'timesheets:create',
  'timesheets:update',
  'leave:create',
  'leave:update',
  'cost_centres:create',
  'cost_centres:update',
  'reports:create',
  'reports:update',
  'settings:update',
  'users:create',
  'users:update',
  'roles:create',
  'roles:update',
  'feature_flags:update',
  'notifications:create',
  'notifications:update',
  'integrations:create',
  'integrations:update',
  'api:create',
  'api:update'
];
```

### Delete Permissions
Permissions that allow removing data.

```typescript
const DELETE_PERMISSIONS = [
  'rosters:delete',
  'employees:delete',
  'payroll:delete',
  'timesheets:delete',
  'leave:delete',
  'cost_centres:delete',
  'reports:delete',
  'users:delete',
  'roles:delete',
  'feature_flags:delete',
  'notifications:delete',
  'integrations:delete',
  'api:delete'
];
```

### Administrative Permissions
Permissions that provide administrative capabilities.

```typescript
const ADMIN_PERMISSIONS = [
  'users:manage',
  'roles:assign',
  'roles:permissions',
  'settings:configure',
  'settings:backup',
  'settings:restore',
  'audit:configure',
  'integrations:configure',
  'api:logs'
];
```

## Role-Based Permission Mapping

### System Admin
Full access to all system features.

```typescript
const SYSTEM_ADMIN_PERMISSIONS = [
  // All permissions
  ...READ_PERMISSIONS,
  ...WRITE_PERMISSIONS,
  ...DELETE_PERMISSIONS,
  ...ADMIN_PERMISSIONS
];
```

### Tenant Owner
Full access within their tenant.

```typescript
const TENANT_OWNER_PERMISSIONS = [
  // All tenant-level permissions
  'dashboard:read',
  'dashboard:export',
  'dashboard:configure',
  'rosters:create',
  'rosters:read',
  'rosters:update',
  'rosters:delete',
  'rosters:publish',
  'rosters:approve',
  'rosters:export',
  'rosters:import',
  'employees:create',
  'employees:read',
  'employees:update',
  'employees:delete',
  'employees:manage',
  'employees:export',
  'employees:import',
  'payroll:read',
  'payroll:create',
  'payroll:update',
  'payroll:delete',
  'payroll:approve',
  'payroll:process',
  'payroll:export',
  'payroll:reports',
  'timesheets:read',
  'timesheets:approve',
  'timesheets:export',
  'timesheets:reports',
  'leave:read',
  'leave:approve',
  'leave:reject',
  'leave:export',
  'leave:reports',
  'cost_centres:create',
  'cost_centres:read',
  'cost_centres:update',
  'cost_centres:delete',
  'cost_centres:assign',
  'cost_centres:budget',
  'cost_centres:reports',
  'reports:read',
  'reports:create',
  'reports:update',
  'reports:delete',
  'reports:export',
  'reports:schedule',
  'reports:financial',
  'reports:compliance',
  'settings:read',
  'settings:update',
  'settings:configure',
  'users:create',
  'users:read',
  'users:update',
  'users:delete',
  'users:manage',
  'users:activate',
  'users:reset_password',
  'roles:create',
  'roles:read',
  'roles:update',
  'roles:delete',
  'roles:assign',
  'roles:permissions',
  'feature_flags:read',
  'feature_flags:update',
  'audit:read',
  'audit:export',
  'audit:reports',
  'notifications:read',
  'notifications:create',
  'notifications:update',
  'notifications:delete',
  'notifications:send',
  'notifications:configure',
  'integrations:read',
  'integrations:configure',
  'api:read'
];
```

### Business Owner
Strategic oversight and financial management.

```typescript
const BUSINESS_OWNER_PERMISSIONS = [
  'dashboard:read',
  'dashboard:export',
  'rosters:read',
  'rosters:approve',
  'rosters:export',
  'employees:read',
  'employees:export',
  'payroll:read',
  'payroll:approve',
  'payroll:reports',
  'timesheets:read',
  'timesheets:export',
  'timesheets:reports',
  'leave:read',
  'leave:export',
  'leave:reports',
  'cost_centres:read',
  'cost_centres:budget',
  'cost_centres:reports',
  'reports:read',
  'reports:export',
  'reports:financial',
  'reports:compliance',
  'settings:read',
  'notifications:read'
];
```

### Roster Manager
Roster creation and team management.

```typescript
const ROSTER_MANAGER_PERMISSIONS = [
  'dashboard:read',
  'rosters:create',
  'rosters:read',
  'rosters:update',
  'rosters:delete',
  'rosters:publish',
  'rosters:export',
  'rosters:import',
  'employees:read',
  'employees:update',
  'employees:assign',
  'timesheets:read',
  'timesheets:approve',
  'timesheets:export',
  'leave:read',
  'leave:approve',
  'leave:reject',
  'reports:read',
  'reports:create',
  'reports:export',
  'notifications:read',
  'notifications:create',
  'notifications:send'
];
```

### Payroll Manager
Payroll processing and management.

```typescript
const PAYROLL_MANAGER_PERMISSIONS = [
  'dashboard:read',
  'rosters:read',
  'employees:read',
  'payroll:read',
  'payroll:create',
  'payroll:update',
  'payroll:delete',
  'payroll:process',
  'payroll:export',
  'payroll:reports',
  'timesheets:read',
  'timesheets:approve',
  'timesheets:export',
  'timesheets:reports',
  'reports:read',
  'reports:create',
  'reports:export',
  'reports:financial',
  'notifications:read',
  'notifications:create'
];
```

### Line Manager
Team supervision and shift management.

```typescript
const LINE_MANAGER_PERMISSIONS = [
  'dashboard:read',
  'rosters:create',
  'rosters:read',
  'rosters:update',
  'rosters:export',
  'employees:read',
  'employees:update',
  'timesheets:read',
  'timesheets:approve',
  'timesheets:export',
  'leave:read',
  'leave:approve',
  'leave:reject',
  'reports:read',
  'reports:export',
  'notifications:read',
  'notifications:create'
];
```

### Employee
Self-service and personal schedule management.

```typescript
const EMPLOYEE_PERMISSIONS = [
  'dashboard:read',
  'rosters:read',
  'timesheets:create',
  'timesheets:read',
  'timesheets:update',
  'timesheets:delete',
  'leave:create',
  'leave:read',
  'leave:update',
  'leave:delete',
  'notifications:read'
];
```

## Permission Validation

### Required Format
All permissions must follow the format: `resource:action`

### Valid Resources
```typescript
const VALID_RESOURCES = [
  'dashboard',
  'rosters',
  'employees',
  'payroll',
  'timesheets',
  'leave',
  'cost_centres',
  'reports',
  'settings',
  'users',
  'roles',
  'feature_flags',
  'audit',
  'notifications',
  'integrations',
  'api'
];
```

### Valid Actions
```typescript
const VALID_ACTIONS = [
  'create',
  'read',
  'update',
  'delete',
  'publish',
  'approve',
  'reject',
  'process',
  'export',
  'import',
  'configure',
  'manage',
  'assign',
  'schedule',
  'send',
  'test',
  'logs'
];
```

### Validation Function
```typescript
function validatePermission(permission: string): boolean {
  const [resource, action] = permission.split(':');
  
  if (!resource || !action) {
    return false;
  }
  
  return VALID_RESOURCES.includes(resource) && VALID_ACTIONS.includes(action);
}
```

## Usage Guidelines

### 1. Grant Minimal Permissions
Always grant the minimum permissions required for a role to function.

### 2. Use Specific Permissions
Prefer specific permissions over broad ones (e.g., `rosters:read` instead of `rosters:manage`).

### 3. Regular Review
Regularly review and audit permission assignments to ensure they remain appropriate.

### 4. Document Changes
Document all permission changes with reasons and approval.

### 5. Test Permissions
Test permission combinations to ensure they work as expected.

## Migration and Updates

### Adding New Permissions
1. Add permission to this reference
2. Update TypeScript types
3. Add to database migration
4. Update role assignments
5. Test thoroughly

### Deprecating Permissions
1. Mark as deprecated in this reference
2. Create migration to remove from roles
3. Update code to use new permissions
4. Remove from database
5. Update TypeScript types

### Version History
- **v1.0**: Initial permission set
- **v1.1**: Added feature flag permissions
- **v1.2**: Added audit and compliance permissions
- **v1.3**: Added API access permissions
