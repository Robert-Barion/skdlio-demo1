-- RBAC System Migration
-- This migration creates the Role-Based Access Control system

-- Create roles table
CREATE TABLE roles (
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

-- Create user_roles table
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES auth.users(id),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, tenant_id, role_id)
);

-- Create permissions table
CREATE TABLE permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) UNIQUE NOT NULL,
  display_name VARCHAR(150) NOT NULL,
  description TEXT,
  resource VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  conditions JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create role_permissions table
CREATE TABLE role_permissions (
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
  granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  granted_by UUID REFERENCES auth.users(id),
  PRIMARY KEY (role_id, permission_id)
);

-- Create indexes for performance
CREATE INDEX idx_roles_tenant_id ON roles(tenant_id);
CREATE INDEX idx_roles_name ON roles(name);
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_tenant_id ON user_roles(tenant_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(role_id);
CREATE INDEX idx_permissions_resource ON permissions(resource);
CREATE INDEX idx_permissions_action ON permissions(action);
CREATE INDEX idx_role_permissions_role_id ON role_permissions(role_id);

-- Enable RLS on all tables
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for roles table
CREATE POLICY "Users can view roles in their tenant" ON roles
  FOR SELECT USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "System admins can manage all roles" ON roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name = 'system_admin'
    )
  );

CREATE POLICY "Tenant owners can manage roles in their tenant" ON roles
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name = 'tenant_owner'
    )
  );

-- RLS Policies for user_roles table
CREATE POLICY "Users can view their own role assignments" ON user_roles
  FOR SELECT USING (
    user_id = auth.uid() OR
    tenant_id IN (
      SELECT tenant_id FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name IN ('tenant_owner', 'business_owner')
    )
  );

CREATE POLICY "System admins can manage all user roles" ON user_roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name = 'system_admin'
    )
  );

CREATE POLICY "Tenant owners can manage user roles in their tenant" ON user_roles
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name = 'tenant_owner'
    )
  );

-- RLS Policies for permissions table (read-only for most users)
CREATE POLICY "All authenticated users can view permissions" ON permissions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "System admins can manage permissions" ON permissions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name = 'system_admin'
    )
  );

-- RLS Policies for role_permissions table
CREATE POLICY "Users can view role permissions in their tenant" ON role_permissions
  FOR SELECT USING (
    role_id IN (
      SELECT r.id FROM roles r
      JOIN user_roles ur ON r.id = ur.role_id
      WHERE ur.user_id = auth.uid()
    )
  );

CREATE POLICY "System admins can manage role permissions" ON role_permissions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() 
      AND r.name = 'system_admin'
    )
  );

-- Insert default permissions
INSERT INTO permissions (name, display_name, description, resource, action) VALUES
-- Dashboard permissions
('dashboard:read', 'View Dashboard', 'Access to dashboard and overview pages', 'dashboard', 'read'),
('dashboard:executive', 'Executive Dashboard', 'Access to executive-level dashboards', 'dashboard', 'executive'),
('dashboard:financial', 'Financial Dashboard', 'Access to financial dashboards', 'dashboard', 'financial'),

-- Roster permissions
('rosters:create', 'Create Rosters', 'Create new roster schedules', 'rosters', 'create'),
('rosters:read', 'View Rosters', 'View roster schedules', 'rosters', 'read'),
('rosters:update', 'Update Rosters', 'Modify existing roster schedules', 'rosters', 'update'),
('rosters:delete', 'Delete Rosters', 'Delete roster schedules', 'rosters', 'delete'),
('rosters:publish', 'Publish Rosters', 'Publish roster schedules', 'rosters', 'publish'),
('rosters:unpublish', 'Unpublish Rosters', 'Unpublish roster schedules', 'rosters', 'unpublish'),
('rosters:approve', 'Approve Rosters', 'Approve roster schedules', 'rosters', 'approve'),
('rosters:template:create', 'Create Roster Templates', 'Create roster templates', 'rosters', 'template_create'),
('rosters:template:update', 'Update Roster Templates', 'Update roster templates', 'rosters', 'template_update'),

-- Employee permissions
('employees:read', 'View Employees', 'View employee information', 'employees', 'read'),
('employees:create', 'Create Employees', 'Create new employee records', 'employees', 'create'),
('employees:update', 'Update Employees', 'Update employee information', 'employees', 'update'),
('employees:delete', 'Delete Employees', 'Delete employee records', 'employees', 'delete'),
('employees:assign_roles', 'Assign Employee Roles', 'Assign roles to employees', 'employees', 'assign_roles'),
('employees:availability:read', 'View Employee Availability', 'View employee availability', 'employees', 'availability_read'),
('employees:availability:update', 'Update Employee Availability', 'Update employee availability', 'employees', 'availability_update'),

-- Payroll permissions
('payroll:read', 'View Payroll', 'View payroll information', 'payroll', 'read'),
('payroll:process', 'Process Payroll', 'Process payroll runs', 'payroll', 'process'),
('payroll:approve', 'Approve Payroll', 'Approve payroll runs', 'payroll', 'approve'),
('payroll:export', 'Export Payroll', 'Export payroll data', 'payroll', 'export'),
('payroll:reconcile', 'Reconcile Payroll', 'Reconcile payroll data', 'payroll', 'reconcile'),

-- Timesheet permissions
('timesheets:read', 'View Timesheets', 'View timesheet data', 'timesheets', 'read'),
('timesheets:approve', 'Approve Timesheets', 'Approve timesheet submissions', 'timesheets', 'approve'),
('timesheets:adjust', 'Adjust Timesheets', 'Adjust timesheet data', 'timesheets', 'adjust'),
('timesheets:export', 'Export Timesheets', 'Export timesheet data', 'timesheets', 'export'),

-- Leave permissions
('leave:read', 'View Leave', 'View leave requests and balances', 'leave', 'read'),
('leave:request', 'Request Leave', 'Submit leave requests', 'leave', 'request'),
('leave:approve', 'Approve Leave', 'Approve leave requests', 'leave', 'approve'),
('leave:adjust', 'Adjust Leave', 'Adjust leave balances', 'leave', 'adjust'),
('leave:accruals:manage', 'Manage Leave Accruals', 'Manage leave accrual rules', 'leave', 'accruals_manage'),

-- Cost centre permissions
('cost_centres:read', 'View Cost Centres', 'View cost centre information', 'cost_centres', 'read'),
('cost_centres:create', 'Create Cost Centres', 'Create new cost centres', 'cost_centres', 'create'),
('cost_centres:update', 'Update Cost Centres', 'Update cost centre information', 'cost_centres', 'update'),
('cost_centres:delete', 'Delete Cost Centres', 'Delete cost centres', 'cost_centres', 'delete'),
('cost_centres:assign', 'Assign Cost Centres', 'Assign employees to cost centres', 'cost_centres', 'assign'),

-- Report permissions
('reports:read', 'View Reports', 'Access to reports', 'reports', 'read'),
('reports:financial', 'Financial Reports', 'Access to financial reports', 'reports', 'financial'),
('reports:compliance', 'Compliance Reports', 'Access to compliance reports', 'reports', 'compliance'),
('reports:analytics', 'Analytics Reports', 'Access to analytics reports', 'reports', 'analytics'),
('reports:export', 'Export Reports', 'Export report data', 'reports', 'export'),
('reports:schedule', 'Schedule Reports', 'Schedule automated reports', 'reports', 'schedule'),

-- Settings permissions
('settings:read', 'View Settings', 'View system settings', 'settings', 'read'),
('settings:update', 'Update Settings', 'Update system settings', 'settings', 'update'),

-- User management permissions
('users:read', 'View Users', 'View user information', 'users', 'read'),
('users:create', 'Create Users', 'Create new users', 'users', 'create'),
('users:update', 'Update Users', 'Update user information', 'users', 'update'),
('users:delete', 'Delete Users', 'Delete users', 'users', 'delete'),
('users:invite', 'Invite Users', 'Invite new users', 'users', 'invite'),
('users:assign_roles', 'Assign User Roles', 'Assign roles to users', 'users', 'assign_roles'),
('users:revoke_roles', 'Revoke User Roles', 'Revoke roles from users', 'users', 'revoke_roles'),

-- Role management permissions
('roles:read', 'View Roles', 'View role information', 'roles', 'read'),
('roles:create', 'Create Roles', 'Create new roles', 'roles', 'create'),
('roles:update', 'Update Roles', 'Update role information', 'roles', 'update'),
('roles:delete', 'Delete Roles', 'Delete roles', 'roles', 'delete'),

-- Feature flag permissions
('feature_flags:read', 'View Feature Flags', 'View feature flag status', 'feature_flags', 'read'),
('feature_flags:manage', 'Manage Feature Flags', 'Manage feature flags', 'feature_flags', 'manage'),
('feature_flags:deploy', 'Deploy Feature Flags', 'Deploy feature flag changes', 'feature_flags', 'deploy'),

-- Audit permissions
('audit:read', 'View Audit Logs', 'View audit trail', 'audit', 'read'),
('audit:export', 'Export Audit Logs', 'Export audit data', 'audit', 'export'),

-- Notification permissions
('notifications:send', 'Send Notifications', 'Send notifications to users', 'notifications', 'send'),
('notifications:configure', 'Configure Notifications', 'Configure notification settings', 'notifications', 'configure'),
('notifications:receive', 'Receive Notifications', 'Receive notifications', 'notifications', 'receive'),

-- Integration permissions
('integrations:read', 'View Integrations', 'View integration settings', 'integrations', 'read'),
('integrations:configure', 'Configure Integrations', 'Configure integrations', 'integrations', 'configure'),
('integrations:sync', 'Sync Integrations', 'Sync data with integrations', 'integrations', 'sync');

-- Create function to get user permissions
CREATE OR REPLACE FUNCTION get_user_permissions(user_uuid UUID, tenant_uuid UUID)
RETURNS TABLE(permission_name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT p.name::TEXT
  FROM permissions p
  JOIN role_permissions rp ON p.id = rp.permission_id
  JOIN roles r ON rp.role_id = r.id
  JOIN user_roles ur ON r.id = ur.role_id
  WHERE ur.user_id = user_uuid
    AND ur.tenant_id = tenant_uuid
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get user roles
CREATE OR REPLACE FUNCTION get_user_roles(user_uuid UUID, tenant_uuid UUID)
RETURNS TABLE(role_name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT r.name::TEXT
  FROM roles r
  JOIN user_roles ur ON r.id = ur.role_id
  WHERE ur.user_id = user_uuid
    AND ur.tenant_id = tenant_uuid
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user has permission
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

-- Create function to check if user has role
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

