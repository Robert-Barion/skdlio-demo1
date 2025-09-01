# RBAC System Implementation Guide

## Overview

The Role-Based Access Control (RBAC) system provides granular permission management for the multi-tenant SaaS platform. It supports role-based access control with fine-grained permissions, tenant isolation, and both frontend and backend protection.

## Architecture

### Core Components

1. **Database Schema** - PostgreSQL tables with RLS policies
2. **Server-Side Service** - TypeScript service for server-side permission checks
3. **Client-Side Service** - TypeScript service for frontend permission checks via API calls
4. **Route Protection** - SvelteKit route guards and navigation filtering
5. **API Endpoints** - REST endpoints for permission and role management
6. **Reactive Stores** - Svelte stores for real-time permission updates

### Client-Side RBAC Service Architecture

The client-side RBAC service (`src/lib/services/client-rbac.ts`) provides a secure way to check permissions on the frontend without exposing server-side code to the browser.

#### Key Features:
- **API-Based**: Makes HTTP requests to RBAC API endpoints instead of direct database access
- **Caching**: Implements client-side caching with 5-minute TTL for performance
- **Reactive Stores**: Provides Svelte stores for real-time permission updates
- **Helper Functions**: Convenient functions for permission checking in components
- **Security**: No server-side secrets or database credentials exposed to browser

#### Service Methods:
- `getUserPermissions(userId, tenantId)` - Fetch user permissions via API
- `getUserRoles(userId, tenantId)` - Fetch user roles via API
- `hasPermission(userId, tenantId, permission)` - Check specific permission
- `hasRole(userId, tenantId, role)` - Check specific role
- `initializeUserAccess(userId, tenantId)` - Initialize reactive stores
- `clearCache()` - Clear client-side cache

#### Helper Functions:
- `checkPermission(permission)` - Check permission using current user context
- `checkRole(role)` - Check role using current user context
- `checkAnyPermission(permissions)` - Check if user has any of the specified permissions
- `checkAnyRole(roles)` - Check if user has any of the specified roles

#### Reactive Stores:
- `userPermissionsStore` - Svelte store containing current user permissions
- `userRolesStore` - Svelte store containing current user roles

### Database Tables

- `roles` - Role definitions per tenant
- `permissions` - System-wide permission definitions
- `user_roles` - User-role assignments
- `role_permissions` - Role-permission assignments

## Role Hierarchy

```
System Admin (Platform Level)
├── Tenant Owner
│   ├── Business Owner
│   │   ├── Roster Manager
│   │   ├── Payroll Manager
│   │   └── Line Manager
│   └── Employee
└── Provisioning Admin
```

## Usage Examples

### 1. Route Protection

#### Using RouteGuard Component

```svelte
<script lang="ts" runes>
  import RouteGuard from '$lib/components/auth/RouteGuard.svelte';
  import type { PermissionName, SystemRole } from '$lib/types/rbac.js';
  
  const requiredPermissions: PermissionName[] = ['rosters:create', 'rosters:read'];
  const requiredRoles: SystemRole[] = ['roster_manager'];
</script>

<RouteGuard {requiredPermissions} {requiredRoles}>
  <div>
    <!-- Protected content here -->
    <h1>Roster Management</h1>
    <p>Only roster managers can see this content.</p>
  </div>
</RouteGuard>
```

#### Using RouteGuard with Redirect

```svelte
<RouteGuard 
  {requiredPermissions} 
  {requiredRoles}
  fallbackPath="/app/unauthorized"
  showUnauthorizedPage={false}
>
  <div>Protected content</div>
</RouteGuard>
```

### 2. Navigation Filtering

#### Using RBACNavigation Component

```svelte
<script lang="ts" runes>
  import RBACNavigation from '$lib/components/layout/RBACNavigation.svelte';
</script>

<header class="flex items-center justify-between p-4">
  <div class="flex items-center space-x-4">
    <h1 class="text-xl font-bold">SKDL.io</h1>
    <RBACNavigation />
  </div>
</header>
```

### 3. Permission Checks in Components

#### Using Client-Side RBAC Service

```svelte
<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { clientRbacService, checkPermission, checkRole } from '$lib/services/client-rbac.js';
  import { userStore } from '$lib/stores/auth';
  import type { PermissionName, SystemRole } from '$lib/types/rbac.js';
  
  let canCreateRosters = $state(false);
  let isRosterManager = $state(false);
  
  onMount(async () => {
    const user = $userStore;
    if (user) {
      await clientRBACService.initializeUserAccess(user.id, user.tenant_id);
      
      canCreateRosters = checkPermission('rosters:create');
      isRosterManager = checkRole('roster_manager');
    }
  });
</script>

{#if canCreateRosters}
  <Button on:click={() => createRoster()}>
    Create New Roster
  </Button>
{/if}

{#if isRosterManager}
  <div class="bg-blue-50 p-4 rounded">
    <p>Roster Manager Dashboard</p>
  </div>
{/if}
```

### 4. Server-Side Permission Checks

#### In API Endpoints

```typescript
import { rbacService } from '$lib/services/rbac.js';
import { error } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  const tenantId = locals.tenantId;
  
  // Check if user can create rosters
  const canCreate = await rbacService.hasPermission(
    user.id, 
    tenantId, 
    'rosters:create'
  );
  
  if (!canCreate) {
    throw error(403, 'Forbidden: Cannot create rosters');
  }
  
  // Proceed with roster creation
  // ...
};
```

#### In Server Load Functions

```typescript
// src/routes/app/rosters/+page.server.ts
export const load: PageServerLoad = async ({ locals }) => {
  const user = locals.user;
  const tenantId = locals.tenantId;
  
  // Check permissions
  const [canRead, canCreate, canUpdate] = await Promise.all([
    rbacService.hasPermission(user.id, tenantId, 'rosters:read'),
    rbacService.hasPermission(user.id, tenantId, 'rosters:create'),
    rbacService.hasPermission(user.id, tenantId, 'rosters:update')
  ]);
  
  return {
    rosters: canRead ? await getRosters(tenantId) : [],
    permissions: {
      canRead,
      canCreate,
      canUpdate
    }
  };
};
```

### 5. Conditional Rendering

#### Using Permission Checks

```svelte
<script lang="ts" runes>
  import { checkPermission, checkAnyPermission } from '$lib/services/client-rbac.js';
  
  const canManageEmployees = checkPermission('employees:manage');
  const canViewReports = checkAnyPermission(['reports:read', 'reports:financial']);
</script>

{#if canManageEmployees}
  <div class="employee-management">
    <h2>Employee Management</h2>
    <!-- Employee management content -->
  </div>
{/if}

{#if canViewReports}
  <div class="reports-section">
    <h2>Reports</h2>
    <!-- Reports content -->
  </div>
{/if}
```

### 6. Role Management

#### Assigning Roles to Users

```typescript
import { rbacService } from '$lib/services/rbac.js';

// Assign a role to a user
const success = await rbacService.assignRoleToUser(
  userId,
  tenantId,
  roleId,
  assignedByUserId
);

if (success) {
  console.log('Role assigned successfully');
}
```

#### Creating Custom Roles

```typescript
import { rbacService } from '$lib/services/rbac.js';

const customRole = await rbacService.createRole(tenantId, {
  name: 'senior_manager',
  display_name: 'Senior Manager',
  description: 'Senior management role with extended permissions',
  permissions: ['rosters:create', 'rosters:read', 'employees:read'],
  is_system_role: false
});
```

## Permission System

### Permission Format

Permissions follow the format: `resource:action`

Examples:
- `rosters:create` - Create rosters
- `employees:read` - View employees
- `payroll:approve` - Approve payroll
- `reports:export` - Export reports

### Resources

- `dashboard` - Dashboard access
- `rosters` - Roster management
- `employees` - Employee management
- `payroll` - Payroll operations
- `timesheets` - Timesheet management
- `leave` - Leave management
- `cost_centres` - Cost centre management
- `reports` - Reporting
- `settings` - System settings
- `users` - User management
- `roles` - Role management
- `feature_flags` - Feature flag management
- `audit` - Audit logs
- `notifications` - Notifications
- `integrations` - Integrations

### Actions

- `create` - Create new records
- `read` - View records
- `update` - Modify records
- `delete` - Delete records
- `publish` - Publish content
- `approve` - Approve requests
- `export` - Export data
- `configure` - Configure settings
- `manage` - Full management access

## Data Scope

The RBAC system supports different data scopes:

- `own` - User can only access their own data
- `team` - User can access team data
- `department` - User can access department data
- `all` - User can access all data

### Example: Data Scope Implementation

```typescript
// Check if user has access to specific data
const hasAccess = await rbacService.hasDataScopeAccess(
  userId,
  tenantId,
  resourceId,
  'own'
);

if (!hasAccess) {
  throw error(403, 'Access denied');
}
```

## Caching

The RBAC system implements caching for performance:

- **Server-side**: 5-minute cache for user permissions and roles
- **Client-side**: 5-minute cache with automatic refresh
- **Cache invalidation**: Automatic when roles are assigned/removed

### Cache Management

```typescript
// Clear cache for specific user
rbacService.clearCache(userId, tenantId);

// Clear all cache
rbacService.clearAllCache();

// Refresh user access
await clientRBACService.refreshUserAccess(userId, tenantId);
```

## Security Features

### Row Level Security (RLS)

All RBAC tables have RLS policies:

- Users can only see roles in their tenant
- Users can only see their own role assignments
- System admins can manage all roles
- Tenant owners can manage roles in their tenant

### API Security

- All API endpoints validate user permissions
- Users can only view their own permissions/roles
- Admin endpoints require appropriate permissions
- Input validation and sanitization

## Best Practices

### 1. Permission Design

- Use descriptive permission names
- Group related permissions together
- Follow the `resource:action` format
- Keep permissions granular but not excessive

### 2. Role Design

- Create roles based on job functions
- Use inheritance for role hierarchies
- Limit the number of custom roles
- Document role purposes and permissions

### 3. Implementation

- Always check permissions on both client and server
- Use route guards for page-level protection
- Implement proper error handling
- Cache permissions for performance
- Log permission checks for audit

### 4. Testing

- Test all permission combinations
- Verify role inheritance works correctly
- Test cache invalidation
- Test error scenarios

## Troubleshooting

### Common Issues

1. **Permissions not loading**
   - Check if user has tenant context
   - Verify API endpoints are accessible
   - Check browser console for errors

2. **Cache issues**
   - Clear cache manually
   - Check cache TTL settings
   - Verify cache invalidation

3. **RLS policy errors**
   - Check user tenant context
   - Verify role assignments
   - Check database permissions

### Debug Commands

```typescript
// Check user permissions
const permissions = await rbacService.getUserPermissions(userId, tenantId);
console.log('User permissions:', permissions);

// Check user roles
const roles = await rbacService.getUserRoles(userId, tenantId);
console.log('User roles:', roles);

// Check specific permission
const hasPermission = await rbacService.hasPermission(userId, tenantId, 'rosters:create');
console.log('Can create rosters:', hasPermission);
```

## Migration Guide

### From Simple Role System

1. Create new RBAC tables
2. Migrate existing roles to new structure
3. Assign permissions to roles
4. Update application code to use new RBAC system
5. Test thoroughly
6. Remove old role system

### Adding New Permissions

1. Add permission to database
2. Update TypeScript types
3. Assign permission to appropriate roles
4. Update UI components
5. Test permission checks

## Performance Considerations

- Use caching for permission checks
- Index database tables properly
- Minimize permission check calls
- Use batch operations where possible
- Monitor query performance

## Monitoring

### Metrics to Track

- Permission check response times
- Cache hit/miss ratios
- Role assignment frequency
- Permission denial rates
- API endpoint usage

### Logging

- Log all permission checks
- Log role assignments/changes
- Log permission denials
- Log cache operations

## Remaining Implementation Tasks

### **High Priority - Core Route Protection**

#### 1. Route-Level RBAC Integration
**Status**: ❌ Not implemented
**Files**: All route pages in `/src/routes/app/`

**Required Actions**:
- Add `RouteGuard` components to all app routes
- Implement permission checks for each route
- Add proper error handling for unauthorized access

**Example Implementation**:
```svelte
<!-- src/routes/app/roster/+page.svelte -->
<script lang="ts" runes>
  import RouteGuard from '$lib/components/auth/RouteGuard.svelte';
</script>

<RouteGuard requiredPermissions={['rosters:read']}>
  <div class="container mx-auto p-4">
    <h1 class="text-2xl font-bold">Roster</h1>
    <!-- Existing content -->
  </div>
</RouteGuard>
```

#### 2. Server-Side Permission Validation
**Status**: ❌ Not implemented
**Files**: All `+page.server.js/ts` files

**Required Actions**:
- Add permission validation to server load functions
- Implement data filtering based on user permissions
- Add proper error responses for unauthorized access

**Example Implementation**:
```typescript
// src/routes/app/roster/+page.server.js
import { rbacService } from '$lib/services/rbac.js';
import { error } from '@sveltejs/kit';

export const load = async ({ locals }) => {
  const user = locals.user;
  const tenantId = locals.tenantId;
  
  // Check if user can read rosters
  const canRead = await rbacService.hasPermission(user.id, tenantId, 'rosters:read');
  if (!canRead) {
    throw error(403, 'Forbidden: Cannot access rosters');
  }
  
  // Return filtered data based on permissions
  return {
    rosters: await getRosters(tenantId),
    permissions: {
      canRead,
      canCreate: await rbacService.hasPermission(user.id, tenantId, 'rosters:create'),
      canUpdate: await rbacService.hasPermission(user.id, tenantId, 'rosters:update')
    }
  };
};
```

#### 3. Navigation Menu Filtering
**Status**: ❌ Not implemented
**File**: `/src/lib/stores/navigation.ts`

**Required Actions**:
- Integrate with `clientRBACService` for permission-based filtering
- Filter navigation items based on user permissions
- Update sidebar to show only accessible menu items

**Example Implementation**:
```typescript
// src/lib/stores/navigation.ts
import { checkPermission } from '$lib/services/client-rbac.js';

// Add permissions to navigation items
export const sidebarNavigationItems: NavigationItem[] = [
  {
    name: "Rosters",
    href: "/app/roster",
    icon: CalendarDays,
    permissions: ['rosters:read']
  },
  // ... other items
];

// Filter items based on permissions
export const getFilteredNavigationItems = () => {
  return sidebarNavigationItems.filter(item => {
    if (!item.permissions) return true;
    return item.permissions.every(p => checkPermission(p));
  });
};
```

### **Medium Priority - Component-Level Security**

#### 4. Component-Level RBAC Protection
**Status**: ❌ Not implemented
**Files**: All component files in `/src/routes/app/`

**Required Actions**:
- Add permission checks to action buttons
- Implement conditional rendering based on user permissions
- Add role-based UI elements

**Example Implementation**:
```svelte
<!-- src/routes/app/employees/+page.svelte -->
<script lang="ts" runes>
  import { checkPermission } from '$lib/services/client-rbac.js';
</script>

<div class="container mx-auto p-4">
  <div class="flex justify-between items-start mb-6">
    <h1 class="text-xl font-bold text-gray-900">Employees</h1>
    {#if checkPermission('employees:create')}
      <Button><PlusIcon /> Add Employee</Button>
    {/if}
  </div>
  
  <!-- Table with conditional actions -->
  <Table>
    <TableBody>
      {#each employees as employee}
        <TableRow>
          <TableCell>{employee.name}</TableCell>
          <TableCell>
            {#if checkPermission('employees:update')}
              <Button variant="outline" size="sm">Edit</Button>
            {/if}
            {#if checkPermission('employees:delete')}
              <Button variant="destructive" size="sm">Delete</Button>
            {/if}
          </TableCell>
        </TableRow>
      {/each}
    </TableBody>
  </Table>
</div>
```

### **Low Priority - Advanced Features**

#### 5. API Endpoint RBAC Protection
**Status**: ❌ Not implemented
**Files**: All API endpoints in `/src/routes/api/`

**Required Actions**:
- Add permission checks to API handlers
- Implement role-based access control for API operations
- Add audit logging for API access

#### 6. User Management Interface
**Status**: ❌ Not implemented
**Files**: Need to create new files

**Required Actions**:
- Create role assignment interface
- Build permission management UI
- Implement user role administration

## Implementation Checklist

### Phase 1: Core Route Protection
- [ ] Add RouteGuard to `/app/roster`
- [ ] Add RouteGuard to `/app/employees`
- [ ] Add RouteGuard to `/app/schedules`
- [ ] Add RouteGuard to `/app/timesheets/*`
- [ ] Add RouteGuard to `/app/reports`
- [ ] Add RouteGuard to `/app/settings`
- [ ] Add RouteGuard to `/app/cost-centres`
- [ ] Implement server-side permission checks for all routes
- [ ] Add navigation filtering based on permissions

### Phase 2: Component-Level Security
- [ ] Add permission checks to all action buttons
- [ ] Implement conditional rendering for all components
- [ ] Add role-based UI elements
- [ ] Test all permission-based UI logic

### Phase 3: Advanced Features
- [ ] Protect all API endpoints with RBAC
- [ ] Create user management interface
- [ ] Implement audit logging
- [ ] Add performance monitoring

## Future Enhancements

- Dynamic permission conditions
- Time-based permissions
- Permission inheritance
- Advanced caching (Redis)
- Permission analytics
- Automated role suggestions

