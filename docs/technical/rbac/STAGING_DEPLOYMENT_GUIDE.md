# Staging Deployment Guide - Phase 6

## Overview

This guide provides step-by-step instructions for deploying the feature flag system with RBAC integration to a staging environment for testing before production rollout.

## Prerequisites

### Required Tools
- [ ] Supabase CLI installed and configured
- [ ] Access to staging Supabase project
- [ ] Node.js and npm/yarn
- [ ] Git access to the repository

### Environment Setup
- [ ] Staging Supabase project created
- [ ] Environment variables configured
- [ ] Database migrations ready
- [ ] Edge Functions code prepared

## Step 1: Database Migration

### 1.1 Apply Feature Flag Schema
```bash
# Apply the feature flag schema migration
psql $STAGING_DATABASE_URL -f supabase/migrations/002_create_feature_flag_schema_fixed.sql

# Apply RBAC schema migration
psql $STAGING_DATABASE_URL -f supabase/migrations/008_simplified_rbac_setup.sql

# Apply feature flag permissions
psql $STAGING_DATABASE_URL -f supabase/migrations/006_add_feature_flag_permissions.sql

# Apply audit logging migration
psql $STAGING_DATABASE_URL -f supabase/migrations/009_add_feature_flag_audit_logging.sql
```

### 1.2 Verify Database Setup
```bash
# Check that all tables exist
psql $STAGING_DATABASE_URL -c "\dt"

# Verify feature flag permissions are assigned
psql $STAGING_DATABASE_URL -c "
SELECT r.name as role_name, p.name as permission_name 
FROM rbac_roles r 
JOIN role_permissions rp ON r.id = rp.role_id 
JOIN permissions p ON rp.permission_id = p.id 
WHERE p.resource = 'feature_flags' 
ORDER BY r.name, p.name;
"
```

## Step 2: Edge Function Deployment

### 2.1 Deploy to Staging
```bash
# Link to staging project (if not already linked)
supabase link --project-ref $STAGING_PROJECT_REF

# Deploy all feature flag Edge Functions
./supabase/functions/deploy-all-feature-flags.sh
```

### 2.2 Verify Deployment
```bash
# List deployed functions
supabase functions list

# Test function endpoints
curl -X GET "https://$STAGING_PROJECT_REF.supabase.co/functions/v1/feature-flags-get-state" \
  -H "Authorization: Bearer $STAGING_ANON_KEY"
```

## Step 3: Application Deployment

### 3.1 Environment Configuration
Create `.env.staging` file:
```env
# Supabase Configuration
PUBLIC_SUPABASE_URL=https://$STAGING_PROJECT_REF.supabase.co
PUBLIC_SUPABASE_ANON_KEY=$STAGING_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=$STAGING_SERVICE_ROLE_KEY

# Feature Flag Configuration
USE_FEATURE_FLAG_EDGE_FUNCTIONS=true
PUBLIC_APP_URL=https://staging.yourapp.com

# RBAC Configuration
RBAC_ENABLED=true
```

### 3.2 Build and Deploy Application
```bash
# Install dependencies
npm install

# Build for staging
npm run build

# Deploy to staging platform (Vercel, Netlify, etc.)
# This depends on your hosting platform
```

## Step 4: Testing in Staging

### 4.1 Functional Testing
- [ ] **Authentication**: Test user login/logout
- [ ] **RBAC Integration**: Verify role-based access
- [ ] **Feature Flags**: Test enable/disable functionality
- [ ] **Audit Logging**: Verify changes are logged
- [ ] **Edge Functions**: Test all function endpoints

### 4.2 Performance Testing
```bash
# Test Edge Function response times
curl -w "@curl-format.txt" -o /dev/null -s \
  "https://$STAGING_PROJECT_REF.supabase.co/functions/v1/feature-flags-get-state"

# Load test with multiple concurrent requests
ab -n 100 -c 10 \
  "https://$STAGING_PROJECT_REF.supabase.co/functions/v1/feature-flags-get-state"
```

### 4.3 Security Testing
- [ ] **Permission Checks**: Verify unauthorized access is blocked
- [ ] **JWT Validation**: Test with invalid tokens
- [ ] **Role Escalation**: Attempt to access restricted features
- [ ] **Input Validation**: Test with malformed requests

## Step 5: Monitoring Setup

### 5.1 Supabase Dashboard
- [ ] Monitor Edge Function invocations
- [ ] Check function response times
- [ ] Review error logs
- [ ] Monitor database performance

### 5.2 Application Monitoring
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Configure performance monitoring
- [ ] Set up alerts for failures
- [ ] Monitor user experience metrics

## Step 6: Gradual Rollout

### 6.1 Feature Flag Strategy
```javascript
// Enable feature flags gradually
const rolloutConfig = {
  'feature-flags-rbac': {
    enabled: true,
    rolloutPercentage: 50, // Start with 50% of users
    targetRoles: ['system_admin', 'tenant_owner']
  }
};
```

### 6.2 User Segmentation
- [ ] Start with admin users only
- [ ] Gradually expand to power users
- [ ] Finally roll out to all users
- [ ] Monitor for issues at each stage

## Step 7: Validation Checklist

### 7.1 Core Functionality
- [ ] Users can log in and access the application
- [ ] Feature flags are properly displayed
- [ ] RBAC permissions are enforced
- [ ] Feature flag changes are logged
- [ ] Edge Functions respond correctly

### 7.2 Performance
- [ ] Page load times are acceptable
- [ ] Feature flag checks are fast
- [ ] Database queries are optimized
- [ ] No memory leaks detected

### 7.3 Security
- [ ] All endpoints require authentication
- [ ] RBAC permissions are properly enforced
- [ ] No sensitive data is exposed
- [ ] Audit logs are comprehensive

### 7.4 Monitoring
- [ ] Error rates are low
- [ ] Performance metrics are tracked
- [ ] Alerts are configured
- [ ] Logs are accessible

## Step 8: Rollback Plan

### 8.1 Emergency Rollback
```bash
# Disable Edge Functions
supabase functions delete feature-flags-get-state
supabase functions delete feature-flags-check-module
supabase functions delete feature-flags-update

# Revert to SvelteKit API routes
# Set USE_FEATURE_FLAG_EDGE_FUNCTIONS=false
```

### 8.2 Database Rollback
```bash
# Revert database migrations if needed
psql $STAGING_DATABASE_URL -c "DROP TABLE IF EXISTS feature_flag_audit_logs;"
psql $STAGING_DATABASE_URL -c "DROP FUNCTION IF EXISTS log_feature_flag_change;"
```

## Success Criteria

### ✅ **Deployment Success**
- [ ] All Edge Functions deployed successfully
- [ ] Database migrations applied without errors
- [ ] Application builds and deploys correctly
- [ ] All tests pass in staging environment

### ✅ **Functional Success**
- [ ] Feature flags work as expected
- [ ] RBAC integration is functional
- [ ] Audit logging captures all changes
- [ ] Performance meets requirements

### ✅ **Operational Success**
- [ ] Monitoring is in place
- [ ] Alerts are configured
- [ ] Rollback procedures are tested
- [ ] Documentation is updated

## Next Steps

After successful staging deployment:

1. **Monitor**: Watch for issues for 24-48 hours
2. **Validate**: Ensure all functionality works as expected
3. **Document**: Update deployment procedures
4. **Plan**: Schedule production deployment
5. **Train**: Prepare support team for new features

## Troubleshooting

### Common Issues

#### Edge Function Deployment Failures
```bash
# Check function logs
supabase functions logs feature-flags-get-state

# Verify function configuration
cat supabase/functions/feature-flags-get-state/index.ts
```

#### Database Migration Errors
```bash
# Check migration status
psql $STAGING_DATABASE_URL -c "SELECT * FROM supabase_migrations.schema_migrations;"

# Rollback if needed
psql $STAGING_DATABASE_URL -c "DELETE FROM supabase_migrations.schema_migrations WHERE version = '009_add_feature_flag_audit_logging';"
```

#### Performance Issues
- Check Edge Function cold start times
- Monitor database query performance
- Review caching implementation
- Analyze network latency

## Support

For issues during staging deployment:
1. Check the logs first
2. Review this deployment guide
3. Consult the troubleshooting section
4. Contact the development team
