# RBAC Usage Examples

## Overview

This document provides practical examples of how to implement RBAC in different scenarios within the SKDL.io platform.

## Route Protection Examples

### Basic Route Protection

```svelte
<!-- src/routes/app/rosters/+page.svelte -->
<script lang="ts" runes>
  import RouteGuard from '$lib/components/auth/RouteGuard.svelte';
  import type { PermissionName, SystemRole } from '$lib/types/rbac.js';
  
  const requiredPermissions: PermissionName[] = ['rosters:read'];
  const requiredRoles: SystemRole[] = ['roster_manager', 'line_manager'];
</script>

<RouteGuard {requiredPermissions} {requiredRoles}>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Roster Management</h1>
    <p>Welcome to the roster management dashboard.</p>
    <!-- Roster management content -->
  </div>
</RouteGuard>
```

### Route Protection with Custom Unauthorized Page

```svelte
<!-- src/routes/app/admin/+page.svelte -->
<script lang="ts" runes>
  import RouteGuard from '$lib/components/auth/RouteGuard.svelte';
  import type { PermissionName, SystemRole } from '$lib/types/rbac.js';
  
  const requiredPermissions: PermissionName[] = ['users:manage', 'roles:manage'];
  const requiredRoles: SystemRole[] = ['system_admin', 'tenant_owner'];
  const fallbackPath = '/app/unauthorized';
  const showUnauthorizedPage = false;
</script>

<RouteGuard 
  {requiredPermissions} 
  {requiredRoles}
  {fallbackPath}
  {showUnauthorizedPage}
>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Admin Dashboard</h1>
    <!-- Admin content -->
  </div>
</RouteGuard>
```

### Route Protection with Loading State

```svelte
<!-- src/routes/app/payroll/+page.svelte -->
<script lang="ts" runes>
  import RouteGuard from '$lib/components/auth/RouteGuard.svelte';
  import { Skeleton } from '$lib/components/ui/skeleton';
  import type { PermissionName, SystemRole } from '$lib/types/rbac.js';
  
  const requiredPermissions: PermissionName[] = ['payroll:read'];
  const requiredRoles: SystemRole[] = ['payroll_manager', 'business_owner'];
  
  const LoadingComponent = () => (
    <div class="p-6 space-y-4">
      <Skeleton class="h-8 w-48" />
      <Skeleton class="h-4 w-full" />
      <Skeleton class="h-4 w-3/4" />
    </div>
  );
</script>

<RouteGuard 
  {requiredPermissions} 
  {requiredRoles}
  loadingComponent={LoadingComponent}
>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Payroll Management</h1>
    <!-- Payroll content -->
  </div>
</RouteGuard>
```

## Client-Side RBAC Service Usage Patterns

### Initializing User Access

```svelte
<!-- src/routes/app/+layout.svelte -->
<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { clientRbacService } from '$lib/services/client-rbac.js';
  import { userStore } from '$lib/stores/auth';
  import { page } from '$app/stores';
  
  onMount(async () => {
    const user = $userStore;
    const tenantId = $page.data.tenantId;
    
    if (user?.profile && tenantId) {
      try {
        await clientRbacService.initializeUserAccess(user.profile.id, tenantId);
      } catch (error) {
        console.error('Failed to initialize user access:', error);
      }
    }
  });
</script>

<slot />
```

### Reactive Permission Checking

```svelte
<!-- src/lib/components/dashboard/DashboardActions.svelte -->
<script lang="ts" runes>
  import { checkPermission, checkRole, checkAnyPermission } from '$lib/services/client-rbac.js';
</script>

<div class="flex gap-2">
  {#if checkPermission('rosters:create')}
    <button class="btn btn-primary">Create Roster</button>
  {/if}
  
  {#if checkRole('roster_manager')}
    <button class="btn btn-secondary">Manage Team</button>
  {/if}
  
  {#if checkAnyPermission(['employees:read', 'employees:update'])}
    <button class="btn btn-outline">View Employees</button>
  {/if}
</div>
```

### Loading States with Permissions

```svelte
<!-- src/lib/components/rosters/RosterList.svelte -->
<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { clientRbacService, checkPermission } from '$lib/services/client-rbac.js';
  import { userStore } from '$lib/stores/auth';
  import { page } from '$app/stores';
  
  let permissionsLoaded = $state(false);
  let rosters = $state([]);
  
  onMount(async () => {
    const user = $userStore;
    const tenantId = $page.data.tenantId;
    
    if (user?.profile && tenantId) {
      await clientRbacService.initializeUserAccess(user.profile.id, tenantId);
      permissionsLoaded = true;
      
      // Load rosters after permissions are ready
      rosters = await loadRosters();
    }
  });
</script>

{#if permissionsLoaded}
  <div class="roster-list">
    {#each rosters as roster}
      <div class="roster-item">
        <h3>{roster.name}</h3>
        {#if checkPermission('rosters:update')}
          <button>Edit</button>
        {/if}
        {#if checkPermission('rosters:delete')}
          <button>Delete</button>
        {/if}
      </div>
    {/each}
  </div>
{:else}
  <div class="loading">Loading permissions...</div>
{/if}
```

### Error Handling

```svelte
<!-- src/lib/components/admin/UserManagement.svelte -->
<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { clientRbacService, checkPermission } from '$lib/services/client-rbac.js';
  import { userStore } from '$lib/stores/auth';
  import { page } from '$app/stores';
  
  let permissionsLoaded = $state(false);
  let error = $state(null);
  
  onMount(async () => {
    const user = $userStore;
    const tenantId = $page.data.tenantId;
    
    if (user?.profile && tenantId) {
      try {
        await clientRbacService.initializeUserAccess(user.profile.id, tenantId);
        permissionsLoaded = true;
      } catch (err) {
        error = 'Failed to load permissions. Please refresh the page.';
        console.error('Permission loading error:', err);
      }
    }
  });
</script>

{#if error}
  <div class="error-message">
    {error}
    <button on:click={() => window.location.reload()}>Refresh</button>
  </div>
{:else if permissionsLoaded}
  {#if checkPermission('users:manage')}
    <div class="user-management">
      <!-- User management content -->
    </div>
  {:else}
    <div class="unauthorized">
      You don't have permission to manage users.
    </div>
  {/if}
{:else}
  <div class="loading">Loading...</div>
{/if}
```

### Cache Management

```svelte
<!-- src/lib/components/admin/RoleAssignment.svelte -->
<script lang="ts" runes>
  import { clientRbacService } from '$lib/services/client-rbac.js';
  
  async function assignRole(userId: string, roleId: string) {
    try {
      // Assign role via API
      await assignRoleToUser(userId, roleId);
      
      // Clear cache for this user to refresh permissions
      const tenantId = $page.data.tenantId;
      clientRbacService.clearCache(userId, tenantId);
      
      // Optionally re-initialize if it's the current user
      const currentUser = $userStore;
      if (currentUser?.profile?.id === userId) {
        await clientRbacService.initializeUserAccess(userId, tenantId);
      }
    } catch (error) {
      console.error('Failed to assign role:', error);
    }
  }
</script>
```

## Component-Level Protection Examples

### Conditional Button Rendering

```svelte
<!-- src/lib/components/rosters/RosterActions.svelte -->
<script lang="ts" runes>
  import { Button } from '$lib/components/ui/button';
  import { checkPermission, checkRole } from '$lib/services/client-rbac.js';
  import type { PermissionName, SystemRole } from '$lib/types/rbac.js';
  
  // Initialize user access if not already done
  import { onMount } from 'svelte';
  import { clientRbacService } from '$lib/services/client-rbac.js';
  import { userStore } from '$lib/stores/auth';
  import { page } from '$app/stores';
  
  onMount(async () => {
    const user = $userStore;
    const tenantId = $page.data.tenantId;
    
    if (user?.profile && tenantId) {
      await clientRbacService.initializeUserAccess(user.profile.id, tenantId);
    }
  });
  
  export let rosterId: string;
  
  const canEditRoster = checkPermission('rosters:update');
  const canDeleteRoster = checkPermission('rosters:delete');
  const canPublishRoster = checkPermission('rosters:publish');
  const isRosterManager = checkRole('roster_manager');
</script>

<div class="flex gap-2">
  {#if canEditRoster}
    <Button variant="outline" on:click={() => editRoster(rosterId)}>
      Edit Roster
    </Button>
  {/if}
  
  {#if canPublishRoster}
    <Button variant="default" on:click={() => publishRoster(rosterId)}>
      Publish Roster
    </Button>
  {/if}
  
  {#if canDeleteRoster && isRosterManager}
    <Button variant="destructive" on:click={() => deleteRoster(rosterId)}>
      Delete Roster
    </Button>
  {/if}
</div>
```

### Conditional Section Rendering

```svelte
<!-- src/lib/components/employees/EmployeeCard.svelte -->
<script lang="ts" runes>
  import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { checkPermission, checkAnyPermission } from '$lib/services/client-rbac.js';
  import type { PermissionName } from '$lib/types/rbac.js';
  
  export let employee: any;
  
  const canViewPersonalInfo = checkPermission('employees:read');
  const canViewPayrollInfo = checkAnyPermission(['payroll:read', 'employees:read']);
  const canEditEmployee = checkPermission('employees:update');
</script>

<Card>
  <CardHeader>
    <CardTitle>{employee.name}</CardTitle>
  </CardHeader>
  <CardContent class="space-y-4">
    <!-- Basic info - always visible -->
    <div>
      <h3 class="font-medium">Position</h3>
      <p class="text-sm text-gray-600">{employee.position}</p>
    </div>
    
    <!-- Personal info - requires permission -->
    {#if canViewPersonalInfo}
      <div>
        <h3 class="font-medium">Contact Information</h3>
        <p class="text-sm text-gray-600">{employee.email}</p>
        <p class="text-sm text-gray-600">{employee.phone}</p>
      </div>
    {/if}
    
    <!-- Payroll info - requires specific permission -->
    {#if canViewPayrollInfo}
      <div>
        <h3 class="font-medium">Payroll Information</h3>
        <p class="text-sm text-gray-600">Hourly Rate: ${employee.hourlyRate}</p>
        <p class="text-sm text-gray-600">Pay Grade: {employee.payGrade}</p>
      </div>
    {/if}
    
    <!-- Edit button - requires update permission -->
    {#if canEditEmployee}
      <Button variant="outline" size="sm" on:click={() => editEmployee(employee.id)}>
        Edit Employee
      </Button>
    {/if}
  </CardContent>
</Card>
```

## Navigation Filtering Examples

### Dynamic Navigation Menu

```svelte
<!-- src/lib/components/layout/Navigation.svelte -->
<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { clientRBACService, checkPermission, checkRole } from '$lib/services/client-rbac.js';
  import { userStore } from '$lib/stores/index.js';
  import { page } from '$app/stores';
  import type { PermissionName, SystemRole } from '$lib/types/rbac.js';
  
  let navigationItems = $state<any[]>([]);
  
  onMount(async () => {
    const user = $userStore;
    const currentPage = $page;
    
    if (user?.profile && currentPage.data.tenantId) {
      await clientRBACService.initializeUserAccess(user.profile.id, currentPage.data.tenantId);
      
      // Build navigation based on permissions
      navigationItems = [
        {
          label: 'Dashboard',
          href: '/app',
          icon: 'home',
          visible: checkPermission('dashboard:read')
        },
        {
          label: 'Rosters',
          href: '/app/rosters',
          icon: 'calendar',
          visible: checkPermission('rosters:read')
        },
        {
          label: 'Employees',
          href: '/app/employees',
          icon: 'users',
          visible: checkPermission('employees:read')
        },
        {
          label: 'Payroll',
          href: '/app/payroll',
          icon: 'dollar-sign',
          visible: checkPermission('payroll:read')
        },
        {
          label: 'Reports',
          href: '/app/reports',
          icon: 'bar-chart',
          visible: checkPermission('reports:read')
        },
        {
          label: 'Settings',
          href: '/app/settings',
          icon: 'settings',
          visible: checkPermission('settings:read')
        }
      ].filter(item => item.visible);
    }
  });
</script>

<nav class="space-y-2">
  {#each navigationItems as item}
    <a 
      href={item.href}
      class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
      class:bg-blue-50={$page.url.pathname === item.href}
    >
      <svelte:component this={item.icon} class="h-5 w-5" />
      <span>{item.label}</span>
    </a>
  {/each}
</nav>
```

### Role-Based Navigation

```svelte
<!-- src/lib/components/layout/RoleBasedNavigation.svelte -->
<script lang="ts" runes>
  import { checkRole, checkAnyRole } from '$lib/services/client-rbac.js';
  import type { SystemRole } from '$lib/types/rbac.js';
  
  const isAdmin = checkAnyRole(['system_admin', 'tenant_owner']);
  const isManager = checkAnyRole(['business_owner', 'roster_manager', 'payroll_manager']);
  const isEmployee = checkRole('employee');
</script>

{#if isAdmin}
  <div class="admin-navigation">
    <h3 class="text-sm font-medium text-gray-500 mb-2">Administration</h3>
    <nav class="space-y-1">
      <a href="/app/admin/users" class="block px-3 py-2 text-sm hover:bg-gray-100 rounded">
        User Management
      </a>
      <a href="/app/admin/roles" class="block px-3 py-2 text-sm hover:bg-gray-100 rounded">
        Role Management
      </a>
      <a href="/app/admin/audit" class="block px-3 py-2 text-sm hover:bg-gray-100 rounded">
        Audit Logs
      </a>
    </nav>
  </div>
{/if}

{#if isManager}
  <div class="management-navigation">
    <h3 class="text-sm font-medium text-gray-500 mb-2">Management</h3>
    <nav class="space-y-1">
      <a href="/app/reports" class="block px-3 py-2 text-sm hover:bg-gray-100 rounded">
        Reports & Analytics
      </a>
      <a href="/app/settings" class="block px-3 py-2 text-sm hover:bg-gray-100 rounded">
        System Settings
      </a>
    </nav>
  </div>
{/if}

{#if isEmployee}
  <div class="employee-navigation">
    <h3 class="text-sm font-medium text-gray-500 mb-2">Self Service</h3>
    <nav class="space-y-1">
      <a href="/app/timesheets" class="block px-3 py-2 text-sm hover:bg-gray-100 rounded">
        My Timesheets
      </a>
      <a href="/app/leave" class="block px-3 py-2 text-sm hover:bg-gray-100 rounded">
        Leave Requests
      </a>
    </nav>
  </div>
{/if}
```

## Server-Side Protection Examples

### API Endpoint Protection

```typescript
// src/routes/api/rosters/+server.ts
import { json } from '@sveltejs/kit';
import { rbacService } from '$lib/services/rbac.js';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  const tenantId = locals.tenantId;
  const { rosterData } = await request.json();
  
  // Check if user can create rosters
  const canCreate = await rbacService.hasPermission(
    user.id, 
    tenantId, 
    'rosters:create'
  );
  
  if (!canCreate) {
    return json(
      { error: 'Forbidden: Cannot create rosters' },
      { status: 403 }
    );
  }
  
  // Proceed with roster creation
  const newRoster = await createRoster(tenantId, rosterData);
  
  return json({ success: true, data: newRoster });
};

export const GET: RequestHandler = async ({ url, locals }) => {
  const user = locals.user;
  const tenantId = locals.tenantId;
  
  // Check if user can read rosters
  const canRead = await rbacService.hasPermission(
    user.id, 
    tenantId, 
    'rosters:read'
  );
  
  if (!canRead) {
    return json(
      { error: 'Forbidden: Cannot view rosters' },
      { status: 403 }
    );
  }
  
  // Get rosters with data scope filtering
  const rosters = await getRosters(tenantId, user.id);
  
  return json({ success: true, data: rosters });
};
```

### Server Load Function Protection

```typescript
// src/routes/app/employees/+page.server.ts
import { error } from '@sveltejs/kit';
import { rbacService } from '$lib/services/rbac.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const user = locals.user;
  const tenantId = locals.tenantId;
  
  // Check permissions
  const [canRead, canCreate, canUpdate, canDelete] = await Promise.all([
    rbacService.hasPermission(user.id, tenantId, 'employees:read'),
    rbacService.hasPermission(user.id, tenantId, 'employees:create'),
    rbacService.hasPermission(user.id, tenantId, 'employees:update'),
    rbacService.hasPermission(user.id, tenantId, 'employees:delete')
  ]);
  
  if (!canRead) {
    throw error(403, 'Forbidden: Cannot view employees');
  }
  
  // Get employees with data scope filtering
  const employees = await getEmployees(tenantId, user.id);
  
  return {
    employees,
    permissions: {
      canRead,
      canCreate,
      canUpdate,
      canDelete
    }
  };
};
```

### Form Action Protection

```typescript
// src/routes/app/employees/+page.server.ts
import { fail } from '@sveltejs/kit';
import { rbacService } from '$lib/services/rbac.js';
import type { Actions } from './$types';

export const actions: Actions = {
  create: async ({ request, locals }) => {
    const user = locals.user;
    const tenantId = locals.tenantId;
    const formData = await request.formData();
    
    // Check if user can create employees
    const canCreate = await rbacService.hasPermission(
      user.id, 
      tenantId, 
      'employees:create'
    );
    
    if (!canCreate) {
      return fail(403, {
        error: 'Forbidden: Cannot create employees'
      });
    }
    
    // Validate form data
    const employeeData = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      position: formData.get('position') as string
    };
    
    // Create employee
    const newEmployee = await createEmployee(tenantId, employeeData);
    
    return { success: true, data: newEmployee };
  },
  
  update: async ({ request, locals }) => {
    const user = locals.user;
    const tenantId = locals.tenantId;
    const formData = await request.formData();
    
    // Check if user can update employees
    const canUpdate = await rbacService.hasPermission(
      user.id, 
      tenantId, 
      'employees:update'
    );
    
    if (!canUpdate) {
      return fail(403, {
        error: 'Forbidden: Cannot update employees'
      });
    }
    
    const employeeId = formData.get('id') as string;
    const employeeData = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      position: formData.get('position') as string
    };
    
    // Update employee
    const updatedEmployee = await updateEmployee(tenantId, employeeId, employeeData);
    
    return { success: true, data: updatedEmployee };
  }
};
```

## Data Scope Examples

### Own Data Access

```typescript
// src/lib/services/employees.ts
export async function getOwnEmployeeData(userId: string, tenantId: string) {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('user_id', userId)
    .single();
    
  if (error) throw error;
  return data;
}
```

### Team Data Access

```typescript
// src/lib/services/employees.ts
export async function getTeamEmployeeData(userId: string, tenantId: string) {
  // Get user's team/department
  const { data: userData } = await supabase
    .from('employees')
    .select('department_id')
    .eq('tenant_id', tenantId)
    .eq('user_id', userId)
    .single();
    
  if (!userData?.department_id) {
    return [];
  }
  
  // Get all employees in the same department
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('department_id', userData.department_id);
    
  if (error) throw error;
  return data || [];
}
```

### All Data Access (Admin)

```typescript
// src/lib/services/employees.ts
export async function getAllEmployeeData(tenantId: string) {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('tenant_id', tenantId);
    
  if (error) throw error;
  return data || [];
}
```

## Advanced Examples

### Dynamic Permission Checking

```svelte
<!-- src/lib/components/common/PermissionGate.svelte -->
<script lang="ts" runes>
  import { checkPermission, checkAnyPermission } from '$lib/services/client-rbac.js';
  import type { PermissionName } from '$lib/types/rbac.js';
  
  export let permissions: PermissionName | PermissionName[];
  export let fallback: any = null;
  
  let hasAccess = $state(false);
  
  $effect(() => {
    if (Array.isArray(permissions)) {
      hasAccess = checkAnyPermission(permissions);
    } else {
      hasAccess = checkPermission(permissions);
    }
  });
</script>

{#if hasAccess}
  <slot />
{:else if fallback}
  {@html fallback}
{/if}
```

### Usage of PermissionGate

```svelte
<!-- src/routes/app/dashboard/+page.svelte -->
<script lang="ts" runes>
  import PermissionGate from '$lib/components/common/PermissionGate.svelte';
  import type { PermissionName } from '$lib/types/rbac.js';
</script>

<div class="dashboard">
  <h1>Dashboard</h1>
  
  <PermissionGate permissions="rosters:read">
    <div class="roster-widget">
      <h2>Recent Rosters</h2>
      <!-- Roster content -->
    </div>
  </PermissionGate>
  
  <PermissionGate permissions={['payroll:read', 'reports:financial']}>
    <div class="financial-widget">
      <h2>Financial Summary</h2>
      <!-- Financial content -->
    </div>
  </PermissionGate>
  
  <PermissionGate 
    permissions="employees:manage" 
    fallback="<div class='text-gray-500'>Employee management not available</div>"
  >
    <div class="employee-widget">
      <h2>Employee Management</h2>
      <!-- Employee management content -->
    </div>
  </PermissionGate>
</div>
```

### Role-Based Feature Flags

```svelte
<!-- src/lib/components/features/FeatureFlag.svelte -->
<script lang="ts" runes>
  import { checkRole, checkAnyRole } from '$lib/services/client-rbac.js';
  import type { SystemRole } from '$lib/types/rbac.js';
  
  export let roles: SystemRole | SystemRole[];
  export let fallback: any = null;
  
  let hasAccess = $state(false);
  
  $effect(() => {
    if (Array.isArray(roles)) {
      hasAccess = checkAnyRole(roles);
    } else {
      hasAccess = checkRole(roles);
    }
  });
</script>

{#if hasAccess}
  <slot />
{:else if fallback}
  {@html fallback}
{/if}
```

### Usage of FeatureFlag

```svelte
<!-- src/routes/app/settings/+page.svelte -->
<script lang="ts" runes>
  import FeatureFlag from '$lib/components/features/FeatureFlag.svelte';
  import type { SystemRole } from '$lib/types/rbac.js';
</script>

<div class="settings">
  <h1>Settings</h1>
  
  <FeatureFlag roles="system_admin">
    <div class="admin-settings">
      <h2>System Administration</h2>
      <!-- Admin settings -->
    </div>
  </FeatureFlag>
  
  <FeatureFlag roles={['tenant_owner', 'business_owner']}>
    <div class="business-settings">
      <h2>Business Settings</h2>
      <!-- Business settings -->
    </div>
  </FeatureFlag>
  
  <FeatureFlag 
    roles="employee" 
    fallback="<div class='text-gray-500'>Settings not available for your role</div>"
  >
    <div class="user-settings">
      <h2>User Settings</h2>
      <!-- User settings -->
    </div>
  </FeatureFlag>
</div>
```

## Testing Examples

### Component Testing

```typescript
// src/lib/components/auth/RouteGuard.test.ts
import { render, screen } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import RouteGuard from './RouteGuard.svelte';
import * as clientRBAC from '$lib/services/client-rbac.js';

// Mock the RBAC service
vi.mock('$lib/services/client-rbac.js');

describe('RouteGuard', () => {
  it('should render content when user has required permissions', () => {
    vi.mocked(clientRBAC.checkPermission).mockReturnValue(true);
    
    render(RouteGuard, {
      props: {
        requiredPermissions: ['rosters:read'],
        requiredRoles: []
      }
    });
    
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
  
  it('should show unauthorized page when user lacks permissions', () => {
    vi.mocked(clientRBAC.checkPermission).mockReturnValue(false);
    
    render(RouteGuard, {
      props: {
        requiredPermissions: ['rosters:read'],
        requiredRoles: []
      }
    });
    
    expect(screen.getByText('Access Denied')).toBeInTheDocument();
  });
});
```

### Service Testing

```typescript
// src/lib/services/rbac.test.ts
import { describe, it, expect, vi } from 'vitest';
import { RBACService } from './rbac.js';

describe('RBACService', () => {
  it('should check permissions correctly', async () => {
    const service = new RBACService();
    
    // Mock database response
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: true,
      error: null
    });
    
    const hasPermission = await service.hasPermission(
      'user-id',
      'tenant-id',
      'rosters:create'
    );
    
    expect(hasPermission).toBe(true);
  });
});
```

## Best Practices

### 1. Always Check Both Client and Server
```typescript
// Client-side check for UI
const canEdit = checkPermission('employees:update');

// Server-side check for security
const canEdit = await rbacService.hasPermission(userId, tenantId, 'employees:update');
```

### 2. Use Appropriate Data Scope
```typescript
// Check user's data scope
const dataScope = await rbacService.getUserDataScope(userId, tenantId);

// Filter data accordingly
const employees = await getEmployees(tenantId, userId, dataScope);
```

### 3. Cache Permission Checks
```typescript
// Initialize user access once
await clientRBACService.initializeUserAccess(userId, tenantId);

// Use cached checks for UI
const canCreate = checkPermission('rosters:create');
```

### 4. Handle Loading States
```svelte
{#if loading}
  <Skeleton />
{:else if hasPermission}
  <ProtectedContent />
{:else}
  <UnauthorizedMessage />
{/if}
```

### 5. Provide Clear Error Messages
```typescript
if (!canAccess) {
  throw error(403, {
    message: 'You do not have permission to access this resource',
    code: 'INSUFFICIENT_PERMISSIONS'
  });
}
```
