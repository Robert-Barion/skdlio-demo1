# RBAC System - Supabase Refactor

## Overview

The RBAC system has been refactored to leverage Supabase's native capabilities including database functions and edge functions for better performance, security, and maintainability.

## Architecture Changes

### Before (Direct Client Calls)
```
Frontend → SvelteKit API → Supabase Client → Database Tables
```

### After (Database Functions + Edge Functions)
```
Frontend → Edge Functions → Database Functions → Database Tables
```

## Key Improvements

### 1. **Database Functions** (`005_create_rbac_functions.sql`)

#### Optimized Permission Checks
- `get_user_permissions_cached()` - Efficient permission retrieval
- `get_user_roles_cached()` - Optimized role fetching
- `has_permission_optimized()` - Fast permission validation
- `has_role_optimized()` - Quick role checking

#### Advanced Operations
- `get_user_access_summary()` - Complete user access data
- `assign_role_to_user()` - Secure role assignment
- `remove_role_from_user()` - Safe role removal
- `can_access_route()` - Route access validation
- `get_user_navigation_items()` - Dynamic navigation

### 2. **Edge Functions**

#### `rbac-get-user-access`
- **Purpose**: Get user permissions and roles
- **Security**: JWT validation and permission checks
- **Performance**: Cached responses with proper invalidation

#### `rbac-assign-role`
- **Purpose**: Assign roles to users
- **Security**: Permission validation before assignment
- **Features**: Automatic cache invalidation

#### `rbac-check-permission`
- **Purpose**: Check specific permissions/roles
- **Flexibility**: Support for single or multiple checks
- **Performance**: Optimized database queries

## Performance Benefits

### 1. **Reduced Network Calls**
- **Before**: Multiple API calls for permissions, roles, and checks
- **After**: Single Edge Function call returns all needed data

### 2. **Database Optimization**
- **Before**: Multiple SELECT queries with JOINs
- **After**: Optimized database functions with proper indexing

### 3. **Caching Strategy**
- **Client-side**: 5-minute cache for user permissions/roles
- **Database**: Function-level caching for repeated queries
- **Edge**: Response caching for frequently accessed data

## Security Enhancements

### 1. **Row Level Security (RLS)**
- All RBAC tables have comprehensive RLS policies
- Tenant isolation enforced at database level
- User can only access their own data or data they're authorized for

### 2. **Edge Function Security**
- JWT validation on every request
- Permission checks before data access
- Proper error handling and logging

### 3. **Database Function Security**
- `SECURITY DEFINER` functions for elevated privileges
- Input validation and sanitization
- Proper error handling with rollback

## Usage Examples

### 1. **Client-Side Usage**

```typescript
// Initialize user access
await clientRBACService.initializeUserAccess(userId, tenantId);

// Check permissions
const canCreateRosters = checkPermission('rosters:create');
const isRosterManager = checkRole('roster_manager');

// Assign roles
await clientRBACService.assignRoleToUser(userId, tenantId, 'roster_manager');
```

### 2. **Server-Side Usage**

```typescript
// Check permissions using database functions
const hasPermission = await rbacService.hasPermission(userId, tenantId, 'rosters:create');

// Get user access summary
const accessSummary = await rbacService.getUserAccessSummary(userId, tenantId);

// Check route access
const canAccess = await rbacService.canAccessRoute(userId, tenantId, routeConfig);
```

### 3. **Edge Function Usage**

```typescript
// Get user access via Edge Function
const { data, error } = await supabase.functions.invoke('rbac-get-user-access', {
  body: { userId, tenantId }
});

// Check specific permission
const { data, error } = await supabase.functions.invoke('rbac-check-permission', {
  body: { userId, tenantId, permission: 'rosters:create' }
});
```

## Database Functions Reference

### Permission Functions
```sql
-- Get user permissions
SELECT * FROM get_user_permissions_cached(user_uuid, tenant_uuid);

-- Check specific permission
SELECT has_permission_optimized(user_uuid, tenant_uuid, permission_name);

-- Get user access summary
SELECT * FROM get_user_access_summary(user_uuid, tenant_uuid);
```

### Role Functions
```sql
-- Get user roles
SELECT * FROM get_user_roles_cached(user_uuid, tenant_uuid);

-- Check specific role
SELECT has_role_optimized(user_uuid, tenant_uuid, role_name);

-- Assign role to user
SELECT assign_role_to_user(target_user_uuid, tenant_uuid, role_name, assigned_by_uuid);

-- Remove role from user
SELECT remove_role_from_user(target_user_uuid, tenant_uuid, role_name);
```

### Navigation Functions
```sql
-- Get navigation items for user
SELECT * FROM get_user_navigation_items(user_uuid, tenant_uuid);

-- Check route access
SELECT can_access_route(user_uuid, tenant_uuid, required_permissions, required_roles);
```

## Edge Functions Reference

### `rbac-get-user-access`
```typescript
// GET /functions/v1/rbac-get-user-access?userId=xxx&tenantId=xxx
{
  "success": true,
  "data": {
    "permissions": ["rosters:create", "rosters:read"],
    "roles": ["roster_manager"],
    "role_details": [...],
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

### `rbac-assign-role`
```typescript
// POST /functions/v1/rbac-assign-role
{
  "targetUserId": "user-uuid",
  "tenantId": "tenant-uuid",
  "roleName": "roster_manager"
}
```

### `rbac-check-permission`
```typescript
// GET /functions/v1/rbac-check-permission?userId=xxx&tenantId=xxx&permission=xxx
{
  "success": true,
  "data": {
    "hasPermission": true
  }
}
```

## Migration Guide

### 1. **Database Migration**
```bash
# Apply the new database functions
supabase db push

# Or run migrations manually
psql -h localhost -p 54322 -U postgres -d postgres -f supabase/migrations/005_create_rbac_functions.sql
```

### 2. **Deploy Edge Functions**
```bash
# Make deployment script executable
chmod +x supabase/functions/deploy-rbac.sh

# Deploy all RBAC functions
./supabase/functions/deploy-rbac.sh
```

### 3. **Update Application Code**
- Replace direct service calls with Edge Function calls
- Update client-side RBAC service to use new functions
- Update server-side API endpoints to use database functions

## Monitoring and Debugging

### 1. **Edge Function Logs**
```bash
# View Edge Function logs
supabase functions logs rbac-get-user-access --project-ref your-project-ref
```

### 2. **Database Function Performance**
```sql
-- Check function execution times
SELECT 
  schemaname,
  funcname,
  calls,
  total_time,
  mean_time
FROM pg_stat_user_functions
WHERE funcname LIKE '%rbac%';
```

### 3. **Cache Performance**
```sql
-- Check cache hit rates
SELECT 
  schemaname,
  tablename,
  heap_blks_read,
  heap_blks_hit,
  heap_blks_hit::float / (heap_blks_hit + heap_blks_read) as hit_ratio
FROM pg_statio_user_tables
WHERE schemaname = 'public';
```

## Best Practices

### 1. **Performance**
- Use Edge Functions for client-side operations
- Use database functions for server-side operations
- Implement proper caching strategies
- Monitor function execution times

### 2. **Security**
- Always validate JWT tokens in Edge Functions
- Use RLS policies for data access control
- Implement proper error handling
- Log security events

### 3. **Maintenance**
- Regular function performance monitoring
- Cache invalidation on role changes
- Database function optimization
- Edge Function updates

## Troubleshooting

### Common Issues

1. **Edge Function Timeout**
   - Optimize database queries
   - Implement proper caching
   - Use database functions for complex operations

2. **Permission Denied Errors**
   - Check RLS policies
   - Verify user tenant context
   - Ensure proper role assignments

3. **Cache Inconsistency**
   - Clear cache on role changes
   - Implement cache invalidation
   - Use proper cache keys

### Debug Commands

```bash
# Test Edge Function locally
supabase functions serve rbac-get-user-access

# Check database function
psql -c "SELECT get_user_permissions_cached('user-uuid', 'tenant-uuid');"

# Monitor Edge Function logs
supabase functions logs --follow
```

## Future Enhancements

1. **Redis Integration**
   - Replace in-memory cache with Redis
   - Implement distributed caching
   - Add cache invalidation webhooks

2. **Advanced Analytics**
   - Permission usage tracking
   - Role assignment analytics
   - Access pattern analysis

3. **Dynamic Permissions**
   - Runtime permission evaluation
   - Conditional permissions
   - Context-aware access control

4. **Performance Optimization**
   - Database query optimization
   - Edge Function bundling
   - CDN integration for static assets
