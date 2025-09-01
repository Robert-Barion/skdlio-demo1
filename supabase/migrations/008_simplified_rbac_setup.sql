-- Simplified RBAC Setup
-- This migration creates a simplified RBAC system without tenant dependencies

-- Create RBAC roles table (without tenant dependency for now)
CREATE TABLE IF NOT EXISTS rbac_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  is_system_role BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for RBAC roles
CREATE INDEX IF NOT EXISTS idx_rbac_roles_name ON rbac_roles(name);

-- Create system roles
INSERT INTO rbac_roles (name, display_name, description, is_system_role) VALUES
('system_admin', 'System Administrator', 'Full system access across all tenants', true),
('tenant_owner', 'Tenant Owner', 'Full access within a tenant', true),
('business_owner', 'Business Owner', 'Strategic and financial management', true),
('roster_manager', 'Roster Manager', 'Roster and employee management', true),
('payroll_manager', 'Payroll Manager', 'Payroll and time management', true),
('line_manager', 'Line Manager', 'Team and employee supervision', true),
('employee', 'Employee', 'Basic employee access', true),
('provisioning_admin', 'Provisioning Administrator', 'System provisioning and setup', true)
ON CONFLICT (name) DO NOTHING;

-- Create user_roles table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id UUID REFERENCES rbac_roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES auth.users(id),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, role_id)
);

-- Create indexes for user_roles
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles(role_id);

-- Update role_permissions table to reference rbac_roles
DO $$
BEGIN
  -- Check if role_permissions table exists
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'role_permissions' 
    AND table_schema = 'public'
  ) THEN
    -- Update the foreign key constraint if it exists
    IF EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'role_permissions_role_id_fkey'
      AND table_name = 'role_permissions'
    ) THEN
      -- Drop the existing foreign key constraint
      ALTER TABLE role_permissions DROP CONSTRAINT role_permissions_role_id_fkey;
    END IF;
    
    -- Add the new foreign key constraint to rbac_roles
    ALTER TABLE role_permissions ADD CONSTRAINT role_permissions_role_id_fkey 
      FOREIGN KEY (role_id) REFERENCES rbac_roles(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Assign feature flag permissions to appropriate roles
INSERT INTO role_permissions (role_id, permission_id, granted_by)
SELECT 
  r.id as role_id,
  p.id as permission_id,
  NULL as granted_by
FROM rbac_roles r
CROSS JOIN permissions p
WHERE r.name IN ('system_admin', 'tenant_owner', 'business_owner')
  AND p.name IN ('feature_flags:read', 'feature_flags:update', 'feature_flags:manage')
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp 
    WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );

-- Create simplified functions for permission checking
CREATE OR REPLACE FUNCTION get_user_permissions_simple(user_uuid UUID)
RETURNS TABLE(permission_name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT p.name::TEXT
  FROM permissions p
  JOIN role_permissions rp ON p.id = rp.permission_id
  JOIN rbac_roles r ON rp.role_id = r.id
  JOIN user_roles ur ON r.id = ur.role_id
  WHERE ur.user_id = user_uuid
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_user_roles_simple(user_uuid UUID)
RETURNS TABLE(role_name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT r.name::TEXT
  FROM rbac_roles r
  JOIN user_roles ur ON r.id = ur.role_id
  WHERE ur.user_id = user_uuid
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION has_permission_simple(user_uuid UUID, permission_name TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM get_user_permissions_simple(user_uuid) gp
    WHERE gp.permission_name = permission_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION has_role_simple(user_uuid UUID, role_name TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM get_user_roles_simple(user_uuid) gr
    WHERE gr.role_name = role_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
