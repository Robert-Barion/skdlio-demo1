# Feature Flags with RBAC - Troubleshooting Guide

## Overview

This troubleshooting guide provides solutions for common issues encountered when using the feature flag system with RBAC integration. Each section includes symptoms, causes, and step-by-step solutions.

## Quick Reference

| Issue | Section | Priority |
|-------|---------|----------|
| Feature flags not loading | [Authentication Issues](#authentication-issues) | High |
| Permission denied errors | [RBAC Permission Issues](#rbac-permission-issues) | High |
| Edge Functions not responding | [Edge Function Issues](#edge-function-issues) | High |
| Slow performance | [Performance Issues](#performance-issues) | Medium |
| Cache not working | [Caching Issues](#caching-issues) | Medium |
| Audit logs missing | [Audit Logging Issues](#audit-logging-issues) | Low |

---

## Authentication Issues

### Symptoms
- Feature flags return 401 Unauthorized
- "Invalid JWT token" errors
- User cannot access any feature flags
- Authentication fails in Edge Functions

### Common Causes
1. **Expired JWT token**
2. **Invalid JWT token format**
3. **Missing Authorization header**
4. **Supabase configuration issues**

### Solutions

#### 1. Check JWT Token Validity
```javascript
// Verify token is not expired
const token = localStorage.getItem('supabase.auth.token');
if (token) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  const now = Date.now() / 1000;
  
  if (payload.exp < now) {
    console.log('Token expired, refreshing...');
    // Trigger token refresh
    await supabase.auth.refreshSession();
  }
}
```

#### 2. Verify Authorization Header
```javascript
// Ensure proper Authorization header format
const response = await fetch('/feature-flags-get-state', {
  headers: {
    'Authorization': `Bearer ${jwtToken}`, // Must include 'Bearer '
    'Content-Type': 'application/json'
  }
});
```

#### 3. Check Supabase Configuration
```javascript
// Verify Supabase client configuration
const supabase = createClient(
  process.env.PUBLIC_SUPABASE_URL,
  process.env.PUBLIC_SUPABASE_ANON_KEY
);

// Test authentication
const { data: { user }, error } = await supabase.auth.getUser();
if (error) {
  console.error('Authentication error:', error);
}
```

#### 4. Debug Authentication Flow
```javascript
// Add debugging to authentication
console.log('JWT Token:', jwtToken ? 'Present' : 'Missing');
console.log('Token format:', jwtToken?.split('.').length === 3 ? 'Valid' : 'Invalid');

// Check token payload
if (jwtToken) {
  try {
    const payload = JSON.parse(atob(jwtToken.split('.')[1]));
    console.log('Token payload:', payload);
  } catch (error) {
    console.error('Invalid token format:', error);
  }
}
```

---

## RBAC Permission Issues

### Symptoms
- "Insufficient permissions" errors
- Feature flags not accessible despite being enabled
- Permission checks failing
- Role assignments not working

### Common Causes
1. **User not assigned to roles**
2. **Roles not assigned permissions**
3. **Permission names incorrect**
4. **Tenant isolation issues**

### Solutions

#### 1. Check User Roles
```sql
-- Verify user has assigned roles
SELECT 
  u.email,
  r.name as role_name,
  r.display_name as role_display_name
FROM auth.users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN rbac_roles r ON ur.role_id = r.id
WHERE u.email = 'user@example.com';
```

#### 2. Verify Role Permissions
```sql
-- Check what permissions a role has
SELECT 
  r.name as role_name,
  p.name as permission_name,
  p.resource,
  p.action
FROM rbac_roles r
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE r.name = 'system_admin'
ORDER BY p.resource, p.action;
```

#### 3. Test Permission Check Function
```sql
-- Test permission check directly
SELECT has_permission_simple(
  'user-uuid-here',
  'feature_flags:read'
) as has_permission;
```

#### 4. Debug Permission Issues
```javascript
// Add debugging to permission checks
const checkPermission = async (permission) => {
  console.log('Checking permission:', permission);
  
  const { data: permissions } = await supabase.rpc('get_user_permissions_simple', {
    user_uuid: user.id,
    tenant_id: 'default-tenant'
  });
  
  console.log('User permissions:', permissions);
  
  const hasPermission = permissions.includes(permission);
  console.log('Has permission:', hasPermission);
  
  return hasPermission;
};
```

#### 5. Fix Missing Role Assignments
```sql
-- Assign user to system_admin role
INSERT INTO user_roles (user_id, role_id)
SELECT 
  u.id,
  r.id
FROM auth.users u
CROSS JOIN rbac_roles r
WHERE u.email = 'admin@example.com'
  AND r.name = 'system_admin'
ON CONFLICT (user_id, role_id) DO NOTHING;
```

---

## Edge Function Issues

### Symptoms
- Edge Functions return 500 errors
- Functions not responding
- "Function not found" errors
- Deployment failures

### Common Causes
1. **Function not deployed**
2. **Deployment errors**
3. **Environment configuration issues**
4. **Database connection problems**

### Solutions

#### 1. Check Function Deployment Status
```bash
# List deployed functions
supabase functions list

# Check specific function
supabase functions list | grep feature-flags
```

#### 2. Redeploy Functions
```bash
# Deploy all feature flag functions
./supabase/functions/deploy-all-feature-flags.sh

# Or deploy individually
supabase functions deploy feature-flags-get-state
supabase functions deploy feature-flags-check-module
supabase functions deploy feature-flags-update
```

#### 3. Check Function Logs
```bash
# View function logs
supabase functions logs feature-flags-get-state

# View recent logs
supabase functions logs feature-flags-get-state --limit 50
```

#### 4. Test Function Endpoints
```bash
# Test function health
curl -X GET "https://your-project.supabase.co/functions/v1/feature-flags-get-state" \
  -H "Authorization: Bearer $JWT_TOKEN"

# Test with verbose output
curl -v -X GET "https://your-project.supabase.co/functions/v1/feature-flags-get-state" \
  -H "Authorization: Bearer $JWT_TOKEN"
```

#### 5. Verify Environment Variables
```bash
# Check function environment
supabase functions list --env-file .env.local

# Verify required environment variables
echo "SUPABASE_URL: $SUPABASE_URL"
echo "SUPABASE_ANON_KEY: $SUPABASE_ANON_KEY"
echo "SUPABASE_SERVICE_ROLE_KEY: $SUPABASE_SERVICE_ROLE_KEY"
```

---

## Performance Issues

### Symptoms
- Slow feature flag loading
- High response times
- Timeout errors
- Poor user experience

### Common Causes
1. **Database query performance**
2. **Cache miss rate high**
3. **Network latency**
4. **Resource constraints**

### Solutions

#### 1. Check Database Performance
```sql
-- Monitor slow queries
SELECT 
  query,
  calls,
  total_time,
  mean_time,
  rows
FROM pg_stat_statements
WHERE query LIKE '%feature_flags%'
  OR query LIKE '%rbac%'
ORDER BY total_time DESC
LIMIT 10;
```

#### 2. Optimize Cache Usage
```javascript
// Implement aggressive caching
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const getCachedFeatureFlags = async () => {
  const cacheKey = `feature-flags:${tenantId}`;
  const cached = localStorage.getItem(cacheKey);
  
  if (cached) {
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_DURATION) {
      return data;
    }
  }
  
  // Fetch fresh data
  const data = await fetchFeatureFlags();
  localStorage.setItem(cacheKey, JSON.stringify({
    data,
    timestamp: Date.now()
  }));
  
  return data;
};
```

#### 3. Monitor Response Times
```javascript
// Add performance monitoring
const measureResponseTime = async (fn) => {
  const start = performance.now();
  try {
    const result = await fn();
    const duration = performance.now() - start;
    console.log(`Operation took ${duration}ms`);
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    console.error(`Operation failed after ${duration}ms:`, error);
    throw error;
  }
};
```

#### 4. Implement Request Batching
```javascript
// Batch multiple feature flag checks
const batchFeatureFlagChecks = async (modules) => {
  const promises = modules.map(module => 
    fetch('/feature-flags-check-module', {
      method: 'POST',
      body: JSON.stringify({ moduleName: module })
    })
  );
  
  const responses = await Promise.all(promises);
  return Promise.all(responses.map(r => r.json()));
};
```

---

## Caching Issues

### Symptoms
- Feature flags not updating immediately
- Stale data being served
- Cache invalidation not working
- Inconsistent state

### Common Causes
1. **Cache not invalidated on changes**
2. **Cache duration too long**
3. **Cache key conflicts**
4. **Browser cache interference**

### Solutions

#### 1. Implement Proper Cache Invalidation
```javascript
// Invalidate cache when feature flags change
const updateFeatureFlag = async (moduleName, isEnabled) => {
  const response = await fetch('/feature-flags-update', {
    method: 'POST',
    body: JSON.stringify({ moduleName, isEnabled })
  });
  
  if (response.ok) {
    // Invalidate all feature flag caches
    const cacheKeys = Object.keys(localStorage)
      .filter(key => key.startsWith('feature-flags:'));
    
    cacheKeys.forEach(key => localStorage.removeItem(key));
    
    // Optionally, refetch immediately
    await refreshFeatureFlags();
  }
};
```

#### 2. Use ETags for Cache Validation
```javascript
// Implement ETag-based caching
const getFeatureFlagsWithETag = async () => {
  const response = await fetch('/feature-flags-get-state', {
    headers: {
      'If-None-Match': localStorage.getItem('feature-flags-etag') || ''
    }
  });
  
  if (response.status === 304) {
    // Not modified, use cached data
    return JSON.parse(localStorage.getItem('feature-flags-data'));
  }
  
  const data = await response.json();
  const etag = response.headers.get('ETag');
  
  // Update cache
  localStorage.setItem('feature-flags-data', JSON.stringify(data));
  localStorage.setItem('feature-flags-etag', etag);
  
  return data;
};
```

#### 3. Debug Cache Issues
```javascript
// Add cache debugging
const debugCache = () => {
  const cacheKeys = Object.keys(localStorage)
    .filter(key => key.startsWith('feature-flags:'));
  
  console.log('Cache keys:', cacheKeys);
  
  cacheKeys.forEach(key => {
    const data = localStorage.getItem(key);
    console.log(`${key}:`, data);
  });
};
```

---

## Audit Logging Issues

### Symptoms
- Audit logs not being created
- Missing audit entries
- Audit log queries slow
- Permission issues with audit logs

### Common Causes
1. **Audit logging disabled**
2. **Database function errors**
3. **Permission issues**
4. **Performance problems**

### Solutions

#### 1. Check Audit Log Creation
```sql
-- Verify audit logs are being created
SELECT 
  COUNT(*) as total_logs,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '1 hour') as recent_logs,
  COUNT(*) FILTER (WHERE action = 'enable') as enable_logs,
  COUNT(*) FILTER (WHERE action = 'disable') as disable_logs
FROM feature_flag_audit_logs
WHERE tenant_id = 'default-tenant';
```

#### 2. Test Audit Log Function
```sql
-- Test audit log function directly
SELECT log_feature_flag_change(
  'default-tenant',
  'user-uuid-here',
  'test',
  'test-module',
  '{}'::jsonb,
  '{"test": true}'::jsonb
);
```

#### 3. Check Audit Log Permissions
```sql
-- Verify RLS policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'feature_flag_audit_logs';
```

#### 4. Monitor Audit Log Performance
```sql
-- Check audit log query performance
SELECT 
  query,
  calls,
  total_time,
  mean_time
FROM pg_stat_statements
WHERE query LIKE '%feature_flag_audit_logs%'
ORDER BY total_time DESC;
```

---

## Database Issues

### Symptoms
- Database connection errors
- Migration failures
- Schema inconsistencies
- Query timeouts

### Common Causes
1. **Migration not applied**
2. **Database connection issues**
3. **Schema conflicts**
4. **Resource constraints**

### Solutions

#### 1. Check Migration Status
```sql
-- Verify all migrations are applied
SELECT 
  version,
  statements,
  name,
  executed_at
FROM supabase_migrations.schema_migrations
ORDER BY executed_at DESC;
```

#### 2. Apply Missing Migrations
```bash
# Apply migrations manually
psql $DATABASE_URL -f supabase/migrations/009_add_feature_flag_audit_logging.sql

# Or use Supabase CLI
supabase db push
```

#### 3. Verify Schema
```sql
-- Check if required tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
  AND table_name IN (
    'tenant_feature_flags',
    'feature_flag_audit_logs',
    'rbac_roles',
    'user_roles',
    'permissions',
    'role_permissions'
  );
```

#### 4. Check Database Functions
```sql
-- Verify functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'get_tenant_feature_state',
    'is_feature_enabled',
    'enable_feature',
    'disable_feature',
    'has_permission_simple',
    'get_user_permissions_simple'
  );
```

---

## Environment Configuration Issues

### Symptoms
- Environment variables not loaded
- Configuration errors
- Different behavior in different environments
- Missing configuration values

### Common Causes
1. **Environment variables not set**
2. **Configuration files missing**
3. **Environment mismatch**
4. **Secrets not configured**

### Solutions

#### 1. Verify Environment Variables
```bash
# Check required environment variables
echo "PUBLIC_SUPABASE_URL: $PUBLIC_SUPABASE_URL"
echo "PUBLIC_SUPABASE_ANON_KEY: $PUBLIC_SUPABASE_ANON_KEY"
echo "SUPABASE_SERVICE_ROLE_KEY: $SUPABASE_SERVICE_ROLE_KEY"
echo "USE_FEATURE_FLAG_EDGE_FUNCTIONS: $USE_FEATURE_FLAG_EDGE_FUNCTIONS"
```

#### 2. Check Environment Files
```bash
# Verify .env files exist
ls -la .env*

# Check environment file content
cat .env.local | grep -E "(SUPABASE|FEATURE_FLAG)"
```

#### 3. Validate Configuration
```javascript
// Validate configuration at runtime
const validateConfig = () => {
  const required = [
    'PUBLIC_SUPABASE_URL',
    'PUBLIC_SUPABASE_ANON_KEY'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }
};
```

---

## Debugging Tools

### 1. **Browser Developer Tools**
```javascript
// Add debugging to network requests
const debugRequest = async (url, options) => {
  console.log('Request:', { url, options });
  
  const start = performance.now();
  const response = await fetch(url, options);
  const duration = performance.now() - start;
  
  console.log('Response:', {
    status: response.status,
    duration: `${duration}ms`,
    headers: Object.fromEntries(response.headers.entries())
  });
  
  return response;
};
```

### 2. **Supabase Dashboard**
- Check Edge Function logs
- Monitor database performance
- Review authentication logs
- Analyze query performance

### 3. **Database Logs**
```sql
-- Enable query logging
SET log_statement = 'all';
SET log_min_duration_statement = 1000; -- Log queries > 1 second

-- Check recent slow queries
SELECT 
  query,
  duration,
  timestamp
FROM pg_stat_statements
WHERE duration > 1000
ORDER BY duration DESC;
```

### 4. **Application Logs**
```javascript
// Add comprehensive logging
const logger = {
  info: (message, data) => console.log(`[INFO] ${message}`, data),
  warn: (message, data) => console.warn(`[WARN] ${message}`, data),
  error: (message, error) => console.error(`[ERROR] ${message}`, error),
  debug: (message, data) => console.debug(`[DEBUG] ${message}`, data)
};
```

---

## Common Error Messages

### Authentication Errors
```
"Invalid JWT token"
```
**Solution**: Refresh the user's session or re-authenticate.

```
"JWT token expired"
```
**Solution**: Implement automatic token refresh.

### Permission Errors
```
"Insufficient permissions. Required: feature_flags:read"
```
**Solution**: Assign the user to a role with the required permission.

```
"User not found in RBAC system"
```
**Solution**: Create user role assignments in the database.

### Database Errors
```
"relation 'feature_flag_audit_logs' does not exist"
```
**Solution**: Apply the audit logging migration.

```
"function 'has_permission_simple' does not exist"
```
**Solution**: Apply the RBAC migration.

### Edge Function Errors
```
"Function not found"
```
**Solution**: Deploy the Edge Functions.

```
"Internal server error"
```
**Solution**: Check Edge Function logs for details.

---

## Getting Help

### 1. **Check Documentation**
- Review this troubleshooting guide
- Check the API documentation
- Review implementation guides

### 2. **Enable Debug Mode**
```javascript
// Enable debug logging
localStorage.setItem('debug', 'feature-flags:*');

// Or set environment variable
process.env.DEBUG = 'feature-flags:*';
```

### 3. **Collect Debug Information**
```javascript
// Collect system information
const debugInfo = {
  user: user?.id,
  tenant: tenantId,
  permissions: await getUserPermissions(),
  roles: await getUserRoles(),
  featureFlags: await getFeatureFlags(),
  timestamp: new Date().toISOString()
};

console.log('Debug info:', debugInfo);
```

### 4. **Contact Support**
- **Technical Issues**: Development team
- **Permission Issues**: System administrator
- **General Support**: Support team

Include the following information:
- Error message and stack trace
- User ID and tenant ID
- Steps to reproduce
- Debug information
- Environment details
