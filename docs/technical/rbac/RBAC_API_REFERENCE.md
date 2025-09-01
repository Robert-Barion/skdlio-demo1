# RBAC API Reference

## Overview

This document provides a comprehensive reference for all RBAC-related APIs, database functions, and services in the SKDL.io platform. The RBAC system includes both server-side and client-side services to provide secure permission checking across the application.

## Client-Side RBAC Service

### Overview

The client-side RBAC service (`src/lib/services/client-rbac.ts`) provides secure permission checking on the frontend without exposing server-side code to the browser. It uses API calls to fetch permission data and provides reactive stores for real-time updates.

### Service Class: `ClientRBACService`

#### Constructor
```typescript
const clientRbacService = new ClientRBACService();
```

#### Methods

##### `getUserPermissions(userId: string, tenantId: string): Promise<PermissionName[]>`
Fetches user permissions via API with caching.

**Parameters:**
- `userId` (string): User identifier
- `tenantId` (string): Tenant identifier

**Returns:**
```typescript
Promise<PermissionName[]>
```

**Example:**
```typescript
const permissions = await clientRbacService.getUserPermissions(
  'user-123',
  'tenant-456'
);
```

##### `getUserRoles(userId: string, tenantId: string): Promise<SystemRole[]>`
Fetches user roles via API with caching.

**Parameters:**
- `userId` (string): User identifier
- `tenantId` (string): Tenant identifier

**Returns:**
```typescript
Promise<SystemRole[]>
```

**Example:**
```typescript
const roles = await clientRbacService.getUserRoles(
  'user-123',
  'tenant-456'
);
```

##### `hasPermission(userId: string, tenantId: string, permission: PermissionName): Promise<boolean>`
Checks if a user has a specific permission.

**Parameters:**
- `userId` (string): User identifier
- `tenantId` (string): Tenant identifier
- `permission` (PermissionName): Permission to check

**Returns:**
```typescript
Promise<boolean>
```

**Example:**
```typescript
const canCreateRoster = await clientRbacService.hasPermission(
  'user-123',
  'tenant-456',
  'rosters:create'
);
```

##### `hasRole(userId: string, tenantId: string, role: SystemRole): Promise<boolean>`
Checks if a user has a specific role.

**Parameters:**
- `userId` (string): User identifier
- `tenantId` (string): Tenant identifier
- `role` (SystemRole): Role to check

**Returns:**
```typescript
Promise<boolean>
```

**Example:**
```typescript
const isManager = await clientRbacService.hasRole(
  'user-123',
  'tenant-456',
  'roster_manager'
);
```

##### `initializeUserAccess(userId: string, tenantId: string): Promise<void>`
Initializes reactive stores for the current user.

**Parameters:**
- `userId` (string): User identifier
- `tenantId` (string): Tenant identifier

**Example:**
```typescript
await clientRbacService.initializeUserAccess('user-123', 'tenant-456');
```

##### `clearCache(userId?: string, tenantId?: string): void`
Clears client-side cache for specific user/tenant or all cache.

**Parameters:**
- `userId` (string, optional): User identifier
- `tenantId` (string, optional): Tenant identifier

**Example:**
```typescript
// Clear specific user cache
clientRbacService.clearCache('user-123', 'tenant-456');

// Clear all cache
clientRbacService.clearAllCache();
```

### Helper Functions

#### `checkPermission(permission: PermissionName): boolean`
Checks permission using current user context from reactive stores.

**Parameters:**
- `permission` (PermissionName): Permission to check

**Returns:**
```typescript
boolean
```

**Example:**
```typescript
import { checkPermission } from '$lib/services/client-rbac.js';

if (checkPermission('rosters:create')) {
  // User can create rosters
}
```

#### `checkRole(role: SystemRole): boolean`
Checks role using current user context from reactive stores.

**Parameters:**
- `role` (SystemRole): Role to check

**Returns:**
```typescript
boolean
```

**Example:**
```typescript
import { checkRole } from '$lib/services/client-rbac.js';

if (checkRole('roster_manager')) {
  // User is a roster manager
}
```

#### `checkAnyPermission(permissions: PermissionName[]): boolean`
Checks if user has any of the specified permissions.

**Parameters:**
- `permissions` (PermissionName[]): Array of permissions to check

**Returns:**
```typescript
boolean
```

**Example:**
```typescript
import { checkAnyPermission } from '$lib/services/client-rbac.js';

if (checkAnyPermission(['rosters:create', 'rosters:read'])) {
  // User can create or read rosters
}
```

#### `checkAnyRole(roles: SystemRole[]): boolean`
Checks if user has any of the specified roles.

**Parameters:**
- `roles` (SystemRole[]): Array of roles to check

**Returns:**
```typescript
boolean
```

**Example:**
```typescript
import { checkAnyRole } from '$lib/services/client-rbac.js';

if (checkAnyRole(['roster_manager', 'business_owner'])) {
  // User is a roster manager or business owner
}
```

### Reactive Stores

#### `userPermissionsStore: WritableStore<PermissionName[]>`
Svelte store containing current user permissions.

**Example:**
```typescript
import { userPermissionsStore } from '$lib/services/client-rbac.js';

userPermissionsStore.subscribe(permissions => {
  console.log('Current permissions:', permissions);
});
```

#### `userRolesStore: WritableStore<SystemRole[]>`
Svelte store containing current user roles.

**Example:**
```typescript
import { userRolesStore } from '$lib/services/client-rbac.js';

userRolesStore.subscribe(roles => {
  console.log('Current roles:', roles);
});
```

### Usage Examples

#### Component with Permission Checking
```svelte
<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { clientRbacService, checkPermission } from '$lib/services/client-rbac.js';
  import { userStore } from '$lib/stores/auth';
  import { page } from '$app/stores';

  let canCreateRoster = $state(false);

  onMount(async () => {
    const user = $userStore;
    const tenantId = $page.data.tenantId;
    
    if (user?.profile && tenantId) {
      await clientRbacService.initializeUserAccess(user.profile.id, tenantId);
      canCreateRoster = checkPermission('rosters:create');
    }
  });
</script>

{#if canCreateRoster}
  <button>Create New Roster</button>
{/if}
```

#### Reactive Permission Checking
```svelte
<script lang="ts" runes>
  import { checkPermission, checkRole } from '$lib/services/client-rbac.js';
</script>

{#if checkPermission('rosters:create')}
  <div>Create Roster Form</div>
{/if}

{#if checkRole('roster_manager')}
  <div>Manager Dashboard</div>
{/if}
```

## Database Functions

### Permission Functions

#### `get_user_permissions_cached(user_uuid, tenant_uuid)`
Retrieves all permissions for a user in a specific tenant with caching.

**Parameters:**
- `user_uuid` (UUID): User identifier
- `tenant_uuid` (UUID): Tenant identifier

**Returns:**
```sql
TABLE (
  permission_name VARCHAR(100),
  display_name VARCHAR(150),
  resource VARCHAR(50),
  action VARCHAR(50)
)
```

**Example:**
```sql
SELECT * FROM get_user_permissions_cached(
  '123e4567-e89b-12d3-a456-426614174000',
  '987fcdeb-51a2-43d1-9f12-345678901234'
);
```

#### `has_permission_optimized(user_uuid, tenant_uuid, permission_name)`
Checks if a user has a specific permission with optimized performance.

**Parameters:**
- `user_uuid` (UUID): User identifier
- `tenant_uuid` (UUID): Tenant identifier
- `permission_name` (VARCHAR): Permission to check

**Returns:**
```sql
BOOLEAN
```

**Example:**
```sql
SELECT has_permission_optimized(
  '123e4567-e89b-12d3-a456-426614174000',
  '987fcdeb-51a2-43d1-9f12-345678901234',
  'rosters:create'
);
```

### Role Functions

#### `get_user_roles_cached(user_uuid, tenant_uuid)`
Retrieves all roles for a user in a specific tenant with caching.

**Parameters:**
- `user_uuid` (UUID): User identifier
- `tenant_uuid` (UUID): Tenant identifier

**Returns:**
```sql
TABLE (
  role_name VARCHAR(50),
  display_name VARCHAR(100),
  description TEXT,
  is_system_role BOOLEAN
)
```

**Example:**
```sql
SELECT * FROM get_user_roles_cached(
  '123e4567-e89b-12d3-a456-426614174000',
  '987fcdeb-51a2-43d1-9f12-345678901234'
);
```

#### `has_role_optimized(user_uuid, tenant_uuid, role_name)`
Checks if a user has a specific role with optimized performance.

**Parameters:**
- `user_uuid` (UUID): User identifier
- `tenant_uuid` (UUID): Tenant identifier
- `role_name` (VARCHAR): Role to check

**Returns:**
```sql
BOOLEAN
```

**Example:**
```sql
SELECT has_role_optimized(
  '123e4567-e89b-12d3-a456-426614174000',
  '987fcdeb-51a2-43d1-9f12-345678901234',
  'roster_manager'
);
```

### Advanced Functions

#### `get_user_access_summary(user_uuid, tenant_uuid)`
Retrieves complete user access information including permissions, roles, and metadata.

**Parameters:**
- `user_uuid` (UUID): User identifier
- `tenant_uuid` (UUID): Tenant identifier

**Returns:**
```sql
JSONB
```

**Example Response:**
```json
{
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "tenant_id": "987fcdeb-51a2-43d1-9f12-345678901234",
  "permissions": [
    {
      "name": "rosters:create",
      "display_name": "Create Rosters",
      "resource": "rosters",
      "action": "create"
    }
  ],
  "roles": [
    {
      "name": "roster_manager",
      "display_name": "Roster Manager",
      "description": "Roster creation and management"
    }
  ],
  "metadata": {
    "last_updated": "2024-01-01T00:00:00Z",
    "cache_ttl": 300
  }
}
```

#### `can_access_route(user_uuid, tenant_uuid, required_permissions, required_roles)`
Checks if a user can access a specific route based on permissions and roles.

**Parameters:**
- `user_uuid` (UUID): User identifier
- `tenant_uuid` (UUID): Tenant identifier
- `required_permissions` (VARCHAR[]): Array of required permissions
- `required_roles` (VARCHAR[]): Array of required roles

**Returns:**
```sql
BOOLEAN
```

**Example:**
```sql
SELECT can_access_route(
  '123e4567-e89b-12d3-a456-426614174000',
  '987fcdeb-51a2-43d1-9f12-345678901234',
  ARRAY['rosters:read', 'rosters:create'],
  ARRAY['roster_manager']
);
```

### Management Functions

#### `assign_role_to_user(target_user_uuid, tenant_uuid, role_name, assigned_by_uuid)`
Assigns a role to a user with audit trail.

**Parameters:**
- `target_user_uuid` (UUID): User to assign role to
- `tenant_uuid` (UUID): Tenant identifier
- `role_name` (VARCHAR): Role to assign
- `assigned_by_uuid` (UUID): User performing the assignment

**Returns:**
```sql
BOOLEAN
```

**Example:**
```sql
SELECT assign_role_to_user(
  '123e4567-e89b-12d3-a456-426614174000',
  '987fcdeb-51a2-43d1-9f12-345678901234',
  'roster_manager',
  '456e7890-e89b-12d3-a456-426614174001'
);
```

#### `remove_role_from_user(target_user_uuid, tenant_uuid, role_name)`
Removes a role from a user.

**Parameters:**
- `target_user_uuid` (UUID): User to remove role from
- `tenant_uuid` (UUID): Tenant identifier
- `role_name` (VARCHAR): Role to remove

**Returns:**
```sql
BOOLEAN
```

**Example:**
```sql
SELECT remove_role_from_user(
  '123e4567-e89b-12d3-a456-426614174000',
  '987fcdeb-51a2-43d1-9f12-345678901234',
  'roster_manager'
);
```

## Edge Functions

### `rbac-get-user-access`

**Endpoint:** `GET /functions/v1/rbac-get-user-access`

**Query Parameters:**
- `userId` (string, optional): Target user ID (defaults to authenticated user)
- `tenantId` (string, required): Tenant identifier

**Headers:**
- `Authorization: Bearer <jwt_token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "permissions": ["rosters:create", "rosters:read"],
    "roles": ["roster_manager"],
    "role_details": [
      {
        "name": "roster_manager",
        "display_name": "Roster Manager",
        "description": "Roster creation and management"
      }
    ],
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Unauthorized"
}
```

### `rbac-check-permission`

**Endpoint:** `GET /functions/v1/rbac-check-permission`

**Query Parameters:**
- `userId` (string, optional): Target user ID (defaults to authenticated user)
- `tenantId` (string, required): Tenant identifier
- `permission` (string, optional): Specific permission to check
- `role` (string, optional): Specific role to check

**Headers:**
- `Authorization: Bearer <jwt_token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "hasPermission": true,
    "hasRole": false,
    "accessSummary": {
      "permissions": ["rosters:create"],
      "roles": ["roster_manager"]
    }
  }
}
```

### `rbac-assign-role`

**Endpoint:** `POST /functions/v1/rbac-assign-role`

**Headers:**
- `Authorization: Bearer <jwt_token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "targetUserId": "123e4567-e89b-12d3-a456-426614174000",
  "tenantId": "987fcdeb-51a2-43d1-9f12-345678901234",
  "roleName": "roster_manager"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "assigned": true,
    "role": "roster_manager",
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

## SvelteKit API Endpoints

### `GET /api/rbac/user-permissions/[tenantId]`

**Parameters:**
- `tenantId` (string): Tenant identifier

**Headers:**
- `Authorization: Bearer <jwt_token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "permissions": ["rosters:create", "rosters:read"],
    "roles": ["roster_manager"],
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

### `POST /api/rbac/check-permission/[tenantId]`

**Parameters:**
- `tenantId` (string): Tenant identifier

**Headers:**
- `Authorization: Bearer <jwt_token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "permission": "rosters:create",
  "role": "roster_manager"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hasPermission": true,
    "hasRole": true
  }
}
```

### `POST /api/rbac/assign-role/[tenantId]`

**Parameters:**
- `tenantId` (string): Tenant identifier

**Headers:**
- `Authorization: Bearer <jwt_token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "targetUserId": "123e4567-e89b-12d3-a456-426614174000",
  "roleName": "roster_manager"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "assigned": true,
    "role": "roster_manager"
  }
}
```

## Client-Side Services

### `ClientFeatureFlagService`

**Location:** `src/lib/services/client-rbac.ts`

**Methods:**

#### `initializeUserAccess(userId: string, tenantId: string): Promise<void>`
Initializes user access and loads permissions/roles into cache.

#### `isFeatureEnabled(moduleName: string): boolean`
Checks if a specific module is enabled for the current user.

#### `getFeatureConfig(moduleName: string): any`
Gets configuration for a specific module.

#### `refreshUserAccess(): Promise<void>`
Refreshes user access data from the server.

#### `clearCache(): void`
Clears the local cache.

### `checkPermission(permission: PermissionName): boolean`
Checks if the current user has a specific permission.

### `checkRole(role: SystemRole): boolean`
Checks if the current user has a specific role.

### `checkAnyPermission(permissions: PermissionName[]): boolean`
Checks if the current user has any of the specified permissions.

### `checkAnyRole(roles: SystemRole[]): boolean`
Checks if the current user has any of the specified roles.

## Server-Side Services

### `RBACService`

**Location:** `src/lib/services/rbac.ts`

**Methods:**

#### `getUserPermissions(userId: string, tenantId: string): Promise<PermissionName[]>`
Retrieves all permissions for a user.

#### `getUserRoles(userId: string, tenantId: string): Promise<SystemRole[]>`
Retrieves all roles for a user.

#### `hasPermission(userId: string, tenantId: string, permission: PermissionName): Promise<boolean>`
Checks if a user has a specific permission.

#### `hasRole(userId: string, tenantId: string, role: SystemRole): Promise<boolean>`
Checks if a user has a specific role.

#### `hasAnyPermission(userId: string, tenantId: string, permissions: PermissionName[]): Promise<boolean>`
Checks if a user has any of the specified permissions.

#### `hasAnyRole(userId: string, tenantId: string, roles: SystemRole[]): Promise<boolean>`
Checks if a user has any of the specified roles.

#### `canAccessRoute(userId: string, tenantId: string, route: RouteConfig): Promise<boolean>`
Checks if a user can access a specific route.

#### `getUserAccessSummary(userId: string, tenantId: string): Promise<any>`
Gets complete user access summary.

## TypeScript Types

### Core Types

```typescript
export type PermissionName = `${Resource}:${Action}`;

export type SystemRole = 
  | 'system_admin'
  | 'tenant_owner'
  | 'business_owner'
  | 'roster_manager'
  | 'payroll_manager'
  | 'line_manager'
  | 'employee';

export interface RouteConfig {
  path: string;
  permissions: PermissionName[];
  roles: SystemRole[];
  conditions?: {
    dataScope?: 'own' | 'team' | 'department' | 'all';
  };
}
```

### Service Interfaces

```typescript
export interface RBACService {
  getUserPermissions(userId: string, tenantId: string): Promise<PermissionName[]>;
  getUserRoles(userId: string, tenantId: string): Promise<SystemRole[]>;
  hasPermission(userId: string, tenantId: string, permission: PermissionName): Promise<boolean>;
  hasRole(userId: string, tenantId: string, role: SystemRole): Promise<boolean>;
  hasAnyPermission(userId: string, tenantId: string, permissions: PermissionName[]): Promise<boolean>;
  hasAnyRole(userId: string, tenantId: string, roles: SystemRole[]): Promise<boolean>;
  canAccessRoute(userId: string, tenantId: string, route: RouteConfig): Promise<boolean>;
}
```

## Error Handling

### Common Error Codes

- `401 Unauthorized`: Invalid or missing JWT token
- `403 Forbidden`: User lacks required permissions
- `404 Not Found`: Resource not found
- `422 Unprocessable Entity`: Invalid request data
- `500 Internal Server Error`: Server error

### Error Response Format

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "Additional error details"
  }
}
```

## Rate Limiting

- **Database Functions**: No rate limiting (internal use only)
- **Edge Functions**: 100 requests per minute per user
- **API Endpoints**: 1000 requests per minute per user
- **Client Services**: No rate limiting (local operations)

## Caching

### Cache TTL (Time To Live)

- **Client-side permissions**: 5 minutes
- **Client-side roles**: 5 minutes
- **Database function results**: 1 minute
- **Edge function responses**: 30 seconds

### Cache Invalidation

- Automatic invalidation on role assignment/removal
- Manual cache clearing via API
- Cache refresh on user session changes

## Security Considerations

### Authentication
- All endpoints require valid JWT token
- Token validation on every request
- Automatic token refresh handling

### Authorization
- Tenant isolation enforced at database level
- Row Level Security (RLS) policies
- Permission checks on all data access

### Input Validation
- Type-safe parameters
- SQL injection prevention
- XSS protection
- Rate limiting

## Performance Notes

### Optimization Tips
- Use database functions for complex queries
- Implement proper caching strategies
- Use batch operations for multiple checks
- Monitor query performance

### Monitoring
- Track API response times
- Monitor cache hit rates
- Log permission check frequency
- Alert on performance degradation
