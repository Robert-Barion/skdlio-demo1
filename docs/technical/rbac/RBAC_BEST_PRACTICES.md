# RBAC Best Practices

## Overview

This document outlines best practices for implementing and maintaining the RBAC system in SKDL.io. Following these guidelines ensures security, performance, and maintainability.

## Security Best Practices

### 1. Always Validate on Both Client and Server

**❌ Don't rely only on client-side checks:**
```typescript
// Client-side only - UNSAFE
const canEdit = checkPermission('employees:update');
if (canEdit) {
  // This can be bypassed
  updateEmployee();
}
```

**✅ Implement both client and server validation:**
```typescript
// Client-side for UI (using client-side RBAC service)
const canEdit = checkPermission('employees:update');

// Server-side for security (using server-side RBAC service)
const canEdit = await rbacService.hasPermission(userId, tenantId, 'employees:update');
if (!canEdit) {
  throw error(403, 'Forbidden: Cannot update employees');
}
```

**✅ Use the appropriate service for each context:**
```typescript
// In Svelte components - use client-side service
import { checkPermission } from '$lib/services/client-rbac.js';

// In API endpoints - use server-side service
import { rbacService } from '$lib/services/rbac.js';
```

### 2. Use Principle of Least Privilege

**❌ Don't grant excessive permissions:**
```typescript
// Too broad
const permissions = ['employees:manage']; // Grants all employee operations
```

**✅ Grant specific permissions:**
```typescript
// Specific and minimal
const permissions = ['employees:read', 'employees:update'];
```

### 3. Implement Proper Data Scope Filtering

**❌ Don't expose all data:**
```typescript
// Exposes all employee data
const employees = await supabase
  .from('employees')
  .select('*')
  .eq('tenant_id', tenantId);
```

**✅ Filter based on user's data scope:**
```typescript
// Filter based on user's access level
const dataScope = await rbacService.getUserDataScope(userId, tenantId);
const employees = await getEmployees(tenantId, userId, dataScope);
```

### 4. Validate Input Parameters

**❌ Don't trust user input:**
```typescript
// Unsafe - user can manipulate
const permission = req.body.permission;
await rbacService.hasPermission(userId, tenantId, permission);
```

**✅ Validate and sanitize input:**
```typescript
// Safe - validate against allowed permissions
const permission = req.body.permission;
if (!ALLOWED_PERMISSIONS.includes(permission)) {
  throw error(400, 'Invalid permission');
}
await rbacService.hasPermission(userId, tenantId, permission);
```

### 5. Use Row Level Security (RLS)

**❌ Don't rely only on application-level security:**
```sql
-- No RLS - unsafe
SELECT * FROM employees WHERE tenant_id = $1;
```

**✅ Implement RLS policies:**
```sql
-- With RLS - secure
CREATE POLICY "Users can only see employees in their tenant" ON employees
  FOR SELECT USING (tenant_id IN (
    SELECT tenant_id FROM user_roles WHERE user_id = auth.uid()
  ));
```

## Client-Side RBAC Best Practices

### 1. Initialize User Access Early

**❌ Don't check permissions before initialization:**
```typescript
// May fail if stores aren't initialized
const canEdit = checkPermission('employees:update');
```

**✅ Initialize user access in layout or early in component lifecycle:**
```typescript
// In layout or early component
onMount(async () => {
  const user = $userStore;
  const tenantId = $page.data.tenantId;
  
  if (user?.profile && tenantId) {
    await clientRbacService.initializeUserAccess(user.profile.id, tenantId);
  }
});
```

### 2. Use Reactive Permission Checking

**❌ Don't store permission state in local variables:**
```typescript
// Static - won't update if permissions change
let canEdit = false;
onMount(async () => {
  canEdit = await clientRbacService.hasPermission(userId, tenantId, 'employees:update');
});
```

**✅ Use reactive helper functions:**
```typescript
// Reactive - updates automatically
{#if checkPermission('employees:update')}
  <button>Edit Employee</button>
{/if}
```

### 3. Handle Loading States

**❌ Don't show protected content during loading:**
```typescript
// May show content before permissions are loaded
{#if checkPermission('employees:update')}
  <button>Edit Employee</button>
{/if}
```

**✅ Show loading state while permissions are being fetched:**
```typescript
let permissionsLoaded = $state(false);

onMount(async () => {
  await clientRbacService.initializeUserAccess(userId, tenantId);
  permissionsLoaded = true;
});

{#if permissionsLoaded}
  {#if checkPermission('employees:update')}
    <button>Edit Employee</button>
  {/if}
{:else}
  <div>Loading permissions...</div>
{/if}
```

### 4. Clear Cache When Needed

**❌ Don't let stale cache cause issues:**
```typescript
// Cache may be stale after role changes
const permissions = await clientRbacService.getUserPermissions(userId, tenantId);
```

**✅ Clear cache when user roles change:**
```typescript
// Clear cache after role assignment
await assignRoleToUser(userId, roleId);
clientRbacService.clearCache(userId, tenantId);
```

### 5. Use Appropriate Error Handling

**❌ Don't ignore API errors:**
```typescript
// Silent failures
const permissions = await clientRbacService.getUserPermissions(userId, tenantId);
```

**✅ Handle errors gracefully:**
```typescript
try {
  const permissions = await clientRbacService.getUserPermissions(userId, tenantId);
} catch (error) {
  console.error('Failed to load permissions:', error);
  // Fall back to default permissions or show error message
}
```

### 6. Optimize Performance with Caching

**❌ Don't make unnecessary API calls:**
```typescript
// Makes API call every time
const canEdit = await clientRbacService.hasPermission(userId, tenantId, 'employees:update');
```

**✅ Use cached helper functions:**
```typescript
// Uses cached data from stores
const canEdit = checkPermission('employees:update');
```

## Performance Best Practices

### 1. Implement Proper Caching

**❌ Don't check permissions on every request:**
```typescript
// Inefficient - no caching
const hasPermission = await rbacService.hasPermission(userId, tenantId, 'rosters:create');
```

**✅ Use caching for permission checks:**
```typescript
// Efficient - cached
await clientRBACService.initializeUserAccess(userId, tenantId);
const hasPermission = checkPermission('rosters:create'); // Uses cache
```

### 2. Batch Permission Checks

**❌ Don't make multiple individual checks:**
```typescript
// Inefficient - multiple database calls
const canRead = await rbacService.hasPermission(userId, tenantId, 'rosters:read');
const canCreate = await rbacService.hasPermission(userId, tenantId, 'rosters:create');
const canUpdate = await rbacService.hasPermission(userId, tenantId, 'rosters:update');
```

**✅ Batch permission checks:**
```typescript
// Efficient - single database call
const permissions = await rbacService.getUserPermissions(userId, tenantId);
const canRead = permissions.includes('rosters:read');
const canCreate = permissions.includes('rosters:create');
const canUpdate = permissions.includes('rosters:update');
```

### 3. Use Database Functions for Complex Queries

**❌ Don't use multiple queries:**
```typescript
// Inefficient - multiple queries
const userRoles = await getUserRoles(userId, tenantId);
const rolePermissions = await getRolePermissions(userRoles);
const hasPermission = rolePermissions.includes(permission);
```

**✅ Use optimized database functions:**
```typescript
// Efficient - single function call
const hasPermission = await supabase.rpc('has_permission_optimized', {
  user_uuid: userId,
  tenant_uuid: tenantId,
  permission_name: permission
});
```

### 4. Optimize Database Indexes

**❌ Don't forget to index frequently queried columns:**
```sql
-- Missing indexes
CREATE TABLE user_roles (
  user_id UUID,
  tenant_id UUID,
  role_id UUID
);
```

**✅ Add proper indexes:**
```sql
-- With indexes
CREATE INDEX idx_user_roles_user_tenant ON user_roles(user_id, tenant_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(role_id);
CREATE INDEX idx_role_permissions_role_id ON role_permissions(role_id);
```

## Code Organization Best Practices

### 1. Centralize Permission Definitions

**❌ Don't scatter permission strings throughout code:**
```typescript
// Scattered throughout codebase
if (checkPermission('rosters:create')) { ... }
if (checkPermission('rosters:read')) { ... }
if (checkPermission('rosters:update')) { ... }
```

**✅ Define permissions centrally:**
```typescript
// src/lib/constants/permissions.ts
export const PERMISSIONS = {
  ROSTERS: {
    CREATE: 'rosters:create',
    READ: 'rosters:read',
    UPDATE: 'rosters:update',
    DELETE: 'rosters:delete',
    PUBLISH: 'rosters:publish'
  },
  EMPLOYEES: {
    CREATE: 'employees:create',
    READ: 'employees:read',
    UPDATE: 'employees:update',
    DELETE: 'employees:delete'
  }
} as const;

// Usage
if (checkPermission(PERMISSIONS.ROSTERS.CREATE)) { ... }
```

### 2. Create Reusable Permission Components

**❌ Don't repeat permission logic:**
```svelte
<!-- Repeated throughout components -->
{#if checkPermission('rosters:create')}
  <Button>Create Roster</Button>
{/if}
```

**✅ Create reusable components:**
```svelte
<!-- src/lib/components/common/PermissionButton.svelte -->
<script lang="ts" runes>
  import { Button } from '$lib/components/ui/button';
  import { checkPermission } from '$lib/services/client-rbac.js';
  import type { PermissionName } from '$lib/types/rbac.js';
  
  export let permission: PermissionName;
  export let variant: any = 'default';
  export let size: any = 'default';
  
  const hasPermission = checkPermission(permission);
</script>

{#if hasPermission}
  <Button {variant} {size} on:click>
    <slot />
  </Button>
{/if}
```

### 3. Use TypeScript for Type Safety

**❌ Don't use string literals:**
```typescript
// No type safety
const permission: string = 'rosters:create';
```

**✅ Use TypeScript types:**
```typescript
// Type safe
import type { PermissionName } from '$lib/types/rbac.js';
const permission: PermissionName = 'rosters:create';
```

## Error Handling Best Practices

### 1. Provide Clear Error Messages

**❌ Don't use generic error messages:**
```typescript
if (!hasPermission) {
  throw error(403, 'Forbidden');
}
```

**✅ Provide specific error messages:**
```typescript
if (!hasPermission) {
  throw error(403, {
    message: 'You do not have permission to create rosters',
    code: 'INSUFFICIENT_PERMISSIONS',
    requiredPermission: 'rosters:create'
  });
}
```

### 2. Log Security Events

**❌ Don't ignore security events:**
```typescript
// No logging
if (!hasPermission) {
  throw error(403, 'Forbidden');
}
```

**✅ Log security events:**
```typescript
// With logging
if (!hasPermission) {
  logger.warn('Permission denied', {
    userId,
    tenantId,
    permission: 'rosters:create',
    resource: 'rosters',
    action: 'create'
  });
  throw error(403, 'Forbidden: Cannot create rosters');
}
```

### 3. Handle Edge Cases

**❌ Don't ignore edge cases:**
```typescript
// No edge case handling
const hasPermission = await rbacService.hasPermission(userId, tenantId, permission);
```

**✅ Handle edge cases:**
```typescript
// With edge case handling
try {
  const hasPermission = await rbacService.hasPermission(userId, tenantId, permission);
  return hasPermission;
} catch (error) {
  logger.error('Permission check failed', { userId, tenantId, permission, error });
  return false; // Fail secure
}
```

## Testing Best Practices

### 1. Test All Permission Combinations

**❌ Don't test only happy path:**
```typescript
// Only testing success case
it('should allow access when user has permission', () => {
  // Test implementation
});
```

**✅ Test all scenarios:**
```typescript
// Testing all scenarios
describe('Permission checks', () => {
  it('should allow access when user has permission', () => {
    // Test implementation
  });
  
  it('should deny access when user lacks permission', () => {
    // Test implementation
  });
  
  it('should deny access when user has no roles', () => {
    // Test implementation
  });
  
  it('should handle invalid permissions gracefully', () => {
    // Test implementation
  });
});
```

### 2. Mock External Dependencies

**❌ Don't test with real database:**
```typescript
// Testing with real database
const hasPermission = await rbacService.hasPermission(userId, tenantId, permission);
```

**✅ Mock external dependencies:**
```typescript
// Testing with mocks
vi.mock('$lib/services/rbac.js');
vi.mocked(rbacService.hasPermission).mockResolvedValue(true);

const hasPermission = await rbacService.hasPermission(userId, tenantId, permission);
expect(hasPermission).toBe(true);
```

### 3. Test Data Scope Filtering

**❌ Don't ignore data scope testing:**
```typescript
// No data scope testing
const employees = await getEmployees(tenantId);
```

**✅ Test data scope filtering:**
```typescript
// Testing data scope
describe('Data scope filtering', () => {
  it('should return own data for employee scope', async () => {
    // Test implementation
  });
  
  it('should return team data for team scope', async () => {
    // Test implementation
  });
  
  it('should return all data for admin scope', async () => {
    // Test implementation
  });
});
```

## Monitoring and Observability Best Practices

### 1. Track Permission Check Performance

**❌ Don't ignore performance metrics:**
```typescript
// No performance tracking
const hasPermission = await rbacService.hasPermission(userId, tenantId, permission);
```

**✅ Track performance metrics:**
```typescript
// With performance tracking
const startTime = Date.now();
const hasPermission = await rbacService.hasPermission(userId, tenantId, permission);
const duration = Date.now() - startTime;

metrics.record('rbac.permission_check.duration', duration, {
  permission,
  tenantId,
  result: hasPermission ? 'granted' : 'denied'
});
```

### 2. Monitor Permission Denials

**❌ Don't ignore permission denials:**
```typescript
// No monitoring
if (!hasPermission) {
  throw error(403, 'Forbidden');
}
```

**✅ Monitor permission denials:**
```typescript
// With monitoring
if (!hasPermission) {
  metrics.increment('rbac.permission_denied', {
    permission,
    userId,
    tenantId,
    resource: 'rosters',
    action: 'create'
  });
  throw error(403, 'Forbidden');
}
```

### 3. Alert on Security Issues

**❌ Don't ignore security alerts:**
```typescript
// No security monitoring
// Permission checks happen without monitoring
```

**✅ Set up security alerts:**
```typescript
// With security monitoring
if (permissionDenialRate > 0.1) { // 10% denial rate
  alert('High permission denial rate detected', {
    rate: permissionDenialRate,
    timeWindow: '1h'
  });
}
```

## Maintenance Best Practices

### 1. Regular Permission Audits

**❌ Don't ignore permission audits:**
```typescript
// No audit process
// Permissions accumulate over time
```

**✅ Conduct regular audits:**
```typescript
// Regular audit process
async function auditPermissions() {
  const unusedPermissions = await findUnusedPermissions();
  const excessivePermissions = await findExcessivePermissions();
  
  logger.info('Permission audit results', {
    unusedPermissions,
    excessivePermissions
  });
}
```

### 2. Document Permission Changes

**❌ Don't make undocumented changes:**
```typescript
// No documentation
// Permission changes happen without tracking
```

**✅ Document all changes:**
```typescript
// With documentation
const permissionChange = {
  permission: 'rosters:create',
  action: 'added',
  reason: 'New roster creation feature',
  date: new Date(),
  approvedBy: 'admin@company.com'
};

await logPermissionChange(permissionChange);
```

### 3. Version Control Permission Changes

**❌ Don't make ad-hoc permission changes:**
```sql
-- Ad-hoc changes
INSERT INTO permissions (name) VALUES ('new:permission');
```

**✅ Use migrations for permission changes:**
```sql
-- Migration-based changes
-- 006_add_new_permissions.sql
INSERT INTO permissions (name, display_name, resource, action) 
VALUES ('new:permission', 'New Permission', 'new', 'permission');
```

## Deployment Best Practices

### 1. Test Permission Changes in Staging

**❌ Don't deploy permission changes directly to production:**
```typescript
// Direct production deployment
// Risk of breaking access
```

**✅ Test in staging first:**
```typescript
// Staging testing process
1. Deploy to staging environment
2. Test all permission scenarios
3. Verify no access is broken
4. Deploy to production
```

### 2. Use Feature Flags for Permission Rollouts

**❌ Don't enable new permissions immediately:**
```typescript
// Immediate permission enablement
// Risk of unexpected access
```

**✅ Use feature flags:**
```typescript
// Gradual rollout with feature flags
if (isFeatureEnabled('new_permission_system')) {
  // New permission logic
} else {
  // Legacy permission logic
}
```

### 3. Monitor Post-Deployment

**❌ Don't ignore post-deployment monitoring:**
```typescript
// No post-deployment monitoring
// Issues may go unnoticed
```

**✅ Monitor post-deployment:**
```typescript
// Post-deployment monitoring
const postDeploymentChecks = [
  'Permission check response times',
  'Permission denial rates',
  'User access patterns',
  'Error rates'
];

monitorMetrics(postDeploymentChecks);
```

## Summary

Following these best practices ensures:

1. **Security**: Proper validation, least privilege, and data protection
2. **Performance**: Efficient caching, batching, and optimization
3. **Maintainability**: Clean code organization and documentation
4. **Reliability**: Comprehensive testing and error handling
5. **Observability**: Monitoring and alerting for issues
6. **Compliance**: Audit trails and change management

Remember: RBAC is a critical security component. Always prioritize security over convenience and ensure proper testing before deployment.
