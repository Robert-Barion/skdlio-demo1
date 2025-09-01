-- Setup RBAC Roles System
-- This migration creates the RBAC roles table and system roles

-- Create RBAC roles table (separate from cost centre roles)
CREATE TABLE IF NOT EXISTS rbac_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  permissions JSONB NOT NULL DEFAULT '[]',
  is_system_role BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, name)
);

-- Create indexes for RBAC roles
CREATE INDEX IF NOT EXISTS idx_rbac_roles_tenant_id ON rbac_roles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rbac_roles_name ON rbac_roles(name);

-- Enable RLS on RBAC roles table
ALTER TABLE rbac_roles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for rbac_roles table
CREATE POLICY "Users can view roles in their tenant" ON rbac_roles
  FOR SELECT USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "System admins can manage all roles" ON rbac_roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN rbac_roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name = 'system_admin'
    )
  );

CREATE POLICY "Tenant owners can manage roles in their tenant" ON rbac_roles
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles ur 
      JOIN rbac_roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name = 'tenant_owner'
    )
  );

-- Create system roles (tenant_id = NULL for system-wide roles)
INSERT INTO rbac_roles (tenant_id, name, display_name, description, is_system_role) VALUES
(NULL, 'system_admin', 'System Administrator', 'Full system access across all tenants', true),
(NULL, 'tenant_owner', 'Tenant Owner', 'Full access within a tenant', true),
(NULL, 'business_owner', 'Business Owner', 'Strategic and financial management', true),
(NULL, 'roster_manager', 'Roster Manager', 'Roster and employee management', true),
(NULL, 'payroll_manager', 'Payroll Manager', 'Payroll and time management', true),
(NULL, 'line_manager', 'Line Manager', 'Team and employee supervision', true),
(NULL, 'employee', 'Employee', 'Basic employee access', true),
(NULL, 'provisioning_admin', 'Provisioning Administrator', 'System provisioning and setup', true);

-- Update user_roles table to reference rbac_roles instead of roles
-- First, let's check if user_roles exists and what it references
DO $$
BEGIN
  -- Check if user_roles table exists and has the correct structure
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'user_roles' 
    AND table_schema = 'public'
  ) THEN
    -- Update the foreign key constraint if it exists
    IF EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'user_roles_role_id_fkey'
      AND table_name = 'user_roles'
    ) THEN
      -- Drop the existing foreign key constraint
      ALTER TABLE user_roles DROP CONSTRAINT user_roles_role_id_fkey;
    END IF;
    
    -- Add the new foreign key constraint to rbac_roles
    ALTER TABLE user_roles ADD CONSTRAINT user_roles_role_id_fkey 
      FOREIGN KEY (role_id) REFERENCES rbac_roles(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Update role_permissions table to reference rbac_roles instead of roles
DO $$
BEGIN
  -- Check if role_permissions table exists and has the correct structure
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

-- Create function to get user permissions (updated for rbac_roles)
CREATE OR REPLACE FUNCTION get_user_permissions(user_uuid UUID, tenant_uuid UUID)
RETURNS TABLE(permission_name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT p.name::TEXT
  FROM permissions p
  JOIN role_permissions rp ON p.id = rp.permission_id
  JOIN rbac_roles r ON rp.role_id = r.id
  JOIN user_roles ur ON r.id = ur.role_id
  WHERE ur.user_id = user_uuid
    AND ur.tenant_id = tenant_uuid
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get user roles (updated for rbac_roles)
CREATE OR REPLACE FUNCTION get_user_roles(user_uuid UUID, tenant_uuid UUID)
RETURNS TABLE(role_name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT r.name::TEXT
  FROM rbac_roles r
  JOIN user_roles ur ON r.id = ur.role_id
  WHERE ur.user_id = user_uuid
    AND ur.tenant_id = tenant_uuid
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user has permission (updated for rbac_roles)
CREATE OR REPLACE FUNCTION has_permission(user_uuid UUID, tenant_uuid UUID, permission_name TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM get_user_permissions(user_uuid, tenant_uuid) gp
    WHERE gp.permission_name = permission_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user has role (updated for rbac_roles)
CREATE OR REPLACE FUNCTION has_role(user_uuid UUID, tenant_uuid UUID, role_name TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM get_user_roles(user_uuid, tenant_uuid) gr
    WHERE gr.role_name = role_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
