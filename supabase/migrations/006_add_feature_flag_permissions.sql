-- Add missing feature flag permissions to RBAC system
-- This migration adds the feature_flags:update permission that's needed for the Edge Functions

-- Add feature_flags:update permission
INSERT INTO permissions (name, display_name, description, resource, action) 
VALUES ('feature_flags:update', 'Update Feature Flags', 'Enable or disable feature flags', 'feature_flags', 'update')
ON CONFLICT (name) DO NOTHING;

-- Assign feature_flags:update permission to appropriate roles
-- System Admin and Tenant Owner should have this permission
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name IN ('system_admin', 'tenant_owner')
  AND p.name = 'feature_flags:update'
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp 
    WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );

-- Also assign to Business Owner for tenant-level feature management
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'business_owner'
  AND p.name = 'feature_flags:update'
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp 
    WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );
