-- Seed Default Roles and Role-Permission Assignments
-- This migration creates the default roles and assigns permissions to them

-- Insert role-permission assignments for System Admin
INSERT INTO role_permissions (role_id, permission_id, granted_by)
SELECT 
  r.id as role_id,
  p.id as permission_id,
  NULL as granted_by
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'system_admin'
  AND r.is_system_role = true;

-- Insert role-permission assignments for Tenant Owner
INSERT INTO role_permissions (role_id, permission_id, granted_by)
SELECT 
  r.id as role_id,
  p.id as permission_id,
  NULL as granted_by
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'tenant_owner'
  AND r.is_system_role = true
  AND p.name IN (
    -- Organization Management
    'users:read', 'users:update',
    
    -- User Management (within tenant)
    'users:invite', 'users:assign_roles', 'users:revoke_roles',
    
    -- System Settings
    'settings:read', 'settings:update',
    
    -- Feature Management
    'feature_flags:read', 'feature_flags:manage',
    
    -- All Business Owner permissions
    'dashboard:read', 'dashboard:executive', 'dashboard:financial',
    'rosters:create', 'rosters:read', 'rosters:update', 'rosters:delete',
    'rosters:publish', 'rosters:unpublish', 'rosters:approve',
    'rosters:template_create', 'rosters:template_update',
    'employees:create', 'employees:read', 'employees:update', 'employees:delete',
    'employees:assign_roles', 'employees:availability_read', 'employees:availability_update',
    'payroll:read', 'payroll:process', 'payroll:approve', 'payroll:export', 'payroll:reconcile',
    'timesheets:read', 'timesheets:approve', 'timesheets:adjust', 'timesheets:export',
    'leave:read', 'leave:request', 'leave:approve', 'leave:adjust', 'leave:accruals_manage',
    'cost_centres:create', 'cost_centres:read', 'cost_centres:update', 'cost_centres:delete', 'cost_centres:assign',
    'reports:read', 'reports:financial', 'reports:compliance', 'reports:analytics', 'reports:export', 'reports:schedule',
    'notifications:send', 'notifications:configure', 'notifications:receive',
    'integrations:read', 'integrations:configure', 'integrations:sync'
  );

-- Insert role-permission assignments for Business Owner
INSERT INTO role_permissions (role_id, permission_id, granted_by)
SELECT 
  r.id as role_id,
  p.id as permission_id,
  NULL as granted_by
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'business_owner'
  AND r.is_system_role = true
  AND p.name IN (
    -- Financial & Cost Management
    'cost_centres:read', 'cost_centres:update',
    'payroll:read', 'payroll:approve',
    
    -- Strategic Reporting
    'reports:financial', 'reports:compliance', 'reports:analytics',
    'reports:export', 'reports:schedule',
    
    -- KPI & Dashboard Access
    'dashboard:executive', 'dashboard:financial',
    
    -- Approval Workflows
    'rosters:approve', 'leave:approve', 'timesheets:approve',
    
    -- Compliance Management
    'compliance:read',
    
    -- All Roster Manager permissions
    'dashboard:read',
    'rosters:create', 'rosters:read', 'rosters:update', 'rosters:delete',
    'rosters:publish', 'rosters:unpublish',
    'rosters:template_create', 'rosters:template_update',
    'employees:read', 'employees:update', 'employees:assign_roles',
    'employees:availability_read', 'employees:availability_update',
    'timesheets:read', 'timesheets:export',
    'leave:read', 'leave:request',
    'cost_centres:read', 'cost_centres:assign',
    'reports:read',
    'notifications:send', 'notifications:configure'
  );

-- Insert role-permission assignments for Roster Manager
INSERT INTO role_permissions (role_id, permission_id, granted_by)
SELECT 
  r.id as role_id,
  p.id as permission_id,
  NULL as granted_by
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'roster_manager'
  AND r.is_system_role = true
  AND p.name IN (
    -- Roster Management
    'rosters:create', 'rosters:read', 'rosters:update', 'rosters:delete',
    'rosters:publish', 'rosters:unpublish', 'rosters:approve',
    'rosters:template_create', 'rosters:template_update',
    
    -- Employee Management
    'employees:read', 'employees:update', 'employees:assign_roles',
    'employees:availability_read', 'employees:availability_update',
    
    -- Cost Centre Management
    'cost_centres:read', 'cost_centres:assign',
    
    -- Reporting
    'reports:read',
    
    -- Notifications
    'notifications:send', 'notifications:configure',
    
    -- All Line Manager permissions
    'dashboard:read',
    'timesheets:read', 'timesheets:approve',
    'leave:read', 'leave:approve',
    'notifications:receive'
  );

-- Insert role-permission assignments for Payroll Manager
INSERT INTO role_permissions (role_id, permission_id, granted_by)
SELECT 
  r.id as role_id,
  p.id as permission_id,
  NULL as granted_by
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'payroll_manager'
  AND r.is_system_role = true
  AND p.name IN (
    -- Payroll Management
    'payroll:read', 'payroll:process', 'payroll:approve',
    'payroll:export', 'payroll:reconcile',
    
    -- Timesheet Management
    'timesheets:read', 'timesheets:approve', 'timesheets:adjust',
    'timesheets:export',
    
    -- Leave Management
    'leave:read', 'leave:approve', 'leave:adjust',
    'leave:accruals_manage',
    
    -- Financial Reports
    'reports:financial',
    
    -- Integration Management
    'integrations:read', 'integrations:configure', 'integrations:sync'
  );

-- Insert role-permission assignments for Line Manager
INSERT INTO role_permissions (role_id, permission_id, granted_by)
SELECT 
  r.id as role_id,
  p.id as permission_id,
  NULL as granted_by
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'line_manager'
  AND r.is_system_role = true
  AND p.name IN (
    -- Team Management
    'employees:read', 'employees:availability_read',
    
    -- Roster Access
    'rosters:read',
    
    -- Employee Management
    'leave:approve',
    
    -- Time Tracking
    'timesheets:read', 'timesheets:approve',
    
    -- Basic Reporting
    'reports:read',
    
    -- Notifications
    'notifications:receive'
  );

-- Insert role-permission assignments for Employee
INSERT INTO role_permissions (role_id, permission_id, granted_by)
SELECT 
  r.id as role_id,
  p.id as permission_id,
  NULL as granted_by
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'employee'
  AND r.is_system_role = true
  AND p.name IN (
    -- Self-Service
    'employees:read', 'employees:update',
    'employees:availability_read', 'employees:availability_update',
    'leave:request', 'leave:read',
    
    -- Roster Access
    'rosters:read',
    
    -- Time Tracking
    'timesheets:read',
    
    -- Notifications
    'notifications:receive'
  );

-- Create a function to initialize roles for a new tenant
CREATE OR REPLACE FUNCTION initialize_tenant_roles(new_tenant_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  role_record RECORD;
  permission_record RECORD;
BEGIN
  -- Copy system roles to the new tenant
  INSERT INTO roles (tenant_id, name, display_name, description, permissions, is_system_role)
  SELECT 
    new_tenant_id,
    name,
    display_name,
    description,
    permissions,
    is_system_role
  FROM roles 
  WHERE tenant_id IS NULL AND is_system_role = true;

  -- Copy role-permission assignments for the new tenant
  FOR role_record IN 
    SELECT id, name FROM roles WHERE tenant_id = new_tenant_id AND is_system_role = true
  LOOP
    FOR permission_record IN
      SELECT p.id 
      FROM permissions p
      JOIN role_permissions rp ON p.id = rp.permission_id
      JOIN roles r ON rp.role_id = r.id
      WHERE r.name = role_record.name AND r.tenant_id IS NULL
    LOOP
      INSERT INTO role_permissions (role_id, permission_id, granted_by)
      VALUES (role_record.id, permission_record.id, NULL);
    END LOOP;
  END LOOP;

  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Error initializing roles for tenant %: %', new_tenant_id, SQLERRM;
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a trigger to automatically initialize roles for new tenants
CREATE OR REPLACE FUNCTION trigger_initialize_tenant_roles()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.id IS NOT NULL THEN
    PERFORM initialize_tenant_roles(NEW.id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on tenants table
CREATE TRIGGER initialize_tenant_roles_trigger
  AFTER INSERT ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION trigger_initialize_tenant_roles();

