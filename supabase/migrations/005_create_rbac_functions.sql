-- RBAC Database Functions
-- This migration creates database functions for RBAC operations

-- Function to get user permissions with caching
CREATE OR REPLACE FUNCTION get_user_permissions_cached(
  user_uuid UUID,
  tenant_uuid UUID,
  cache_ttl_minutes INTEGER DEFAULT 5
)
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
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
    AND r.is_system_role = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user roles with caching
CREATE OR REPLACE FUNCTION get_user_roles_cached(
  user_uuid UUID,
  tenant_uuid UUID,
  cache_ttl_minutes INTEGER DEFAULT 5
)
RETURNS TABLE(role_name TEXT, role_display_name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT r.name::TEXT, r.display_name::TEXT
  FROM roles r
  JOIN user_roles ur ON r.id = ur.role_id
  WHERE ur.user_id = user_uuid
    AND ur.tenant_id = tenant_uuid
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
    AND r.is_system_role = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has permission (optimized)
CREATE OR REPLACE FUNCTION has_permission_optimized(
  user_uuid UUID,
  tenant_uuid UUID,
  permission_name TEXT
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM get_user_permissions_cached(user_uuid, tenant_uuid) gp
    WHERE gp.permission_name = permission_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has role (optimized)
CREATE OR REPLACE FUNCTION has_role_optimized(
  user_uuid UUID,
  tenant_uuid UUID,
  role_name TEXT
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM get_user_roles_cached(user_uuid, tenant_uuid) gr
    WHERE gr.role_name = role_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user access summary
CREATE OR REPLACE FUNCTION get_user_access_summary(
  user_uuid UUID,
  tenant_uuid UUID
)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'permissions', (
      SELECT array_agg(permission_name)
      FROM get_user_permissions_cached(user_uuid, tenant_uuid)
    ),
    'roles', (
      SELECT array_agg(role_name)
      FROM get_user_roles_cached(user_uuid, tenant_uuid)
    ),
    'role_details', (
      SELECT array_agg(json_build_object('name', role_name, 'display_name', role_display_name))
      FROM get_user_roles_cached(user_uuid, tenant_uuid)
    ),
    'timestamp', NOW()
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to assign role to user
CREATE OR REPLACE FUNCTION assign_role_to_user(
  target_user_uuid UUID,
  tenant_uuid UUID,
  role_name TEXT,
  assigned_by_uuid UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  role_id UUID;
BEGIN
  -- Get the role ID
  SELECT r.id INTO role_id
  FROM roles r
  WHERE r.name = role_name
    AND r.tenant_id = tenant_uuid
    AND r.is_system_role = true;
  
  IF role_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Insert the role assignment
  INSERT INTO user_roles (user_id, tenant_id, role_id, assigned_by)
  VALUES (target_user_uuid, tenant_uuid, role_id, assigned_by_uuid)
  ON CONFLICT (user_id, tenant_id, role_id) DO NOTHING;
  
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to remove role from user
CREATE OR REPLACE FUNCTION remove_role_from_user(
  target_user_uuid UUID,
  tenant_uuid UUID,
  role_name TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  role_id UUID;
BEGIN
  -- Get the role ID
  SELECT r.id INTO role_id
  FROM roles r
  WHERE r.name = role_name
    AND r.tenant_id = tenant_uuid
    AND r.is_system_role = true;
  
  IF role_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Remove the role assignment
  DELETE FROM user_roles
  WHERE user_id = target_user_uuid
    AND tenant_id = tenant_uuid
    AND role_id = role_id;
  
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get all roles for tenant
CREATE OR REPLACE FUNCTION get_tenant_roles(tenant_uuid UUID)
RETURNS TABLE(
  id UUID,
  name TEXT,
  display_name TEXT,
  description TEXT,
  is_system_role BOOLEAN,
  permission_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.id,
    r.name::TEXT,
    r.display_name::TEXT,
    r.description::TEXT,
    r.is_system_role,
    COUNT(rp.permission_id)::BIGINT as permission_count
  FROM roles r
  LEFT JOIN role_permissions rp ON r.id = rp.role_id
  WHERE r.tenant_id = tenant_uuid
  GROUP BY r.id, r.name, r.display_name, r.description, r.is_system_role
  ORDER BY r.display_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get role permissions
CREATE OR REPLACE FUNCTION get_role_permissions(role_name TEXT, tenant_uuid UUID)
RETURNS TABLE(
  permission_name TEXT,
  display_name TEXT,
  resource TEXT,
  action TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.name::TEXT,
    p.display_name::TEXT,
    p.resource::TEXT,
    p.action::TEXT
  FROM permissions p
  JOIN role_permissions rp ON p.id = rp.permission_id
  JOIN roles r ON rp.role_id = r.id
  WHERE r.name = role_name
    AND r.tenant_id = tenant_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check route access
CREATE OR REPLACE FUNCTION can_access_route(
  user_uuid UUID,
  tenant_uuid UUID,
  required_permissions TEXT[],
  required_roles TEXT[]
)
RETURNS BOOLEAN AS $$
DECLARE
  has_permissions BOOLEAN := TRUE;
  has_roles BOOLEAN := TRUE;
  required_permission TEXT;
  required_role TEXT;
BEGIN
  -- Check permissions
  IF array_length(required_permissions, 1) > 0 THEN
    has_permissions := FALSE;
    FOREACH required_permission IN ARRAY required_permissions
    LOOP
      IF has_permission_optimized(user_uuid, tenant_uuid, required_permission) THEN
        has_permissions := TRUE;
        EXIT;
      END IF;
    END LOOP;
  END IF;
  
  -- Check roles
  IF array_length(required_roles, 1) > 0 THEN
    has_roles := FALSE;
    FOREACH required_role IN ARRAY required_roles
    LOOP
      IF has_role_optimized(user_uuid, tenant_uuid, required_role) THEN
        has_roles := TRUE;
        EXIT;
      END IF;
    END LOOP;
  END IF;
  
  RETURN has_permissions AND has_roles;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get navigation items for user
CREATE OR REPLACE FUNCTION get_user_navigation_items(
  user_uuid UUID,
  tenant_uuid UUID
)
RETURNS JSON AS $$
DECLARE
  user_permissions TEXT[];
  user_roles TEXT[];
  result JSON;
BEGIN
  -- Get user permissions and roles
  SELECT array_agg(permission_name) INTO user_permissions
  FROM get_user_permissions_cached(user_uuid, tenant_uuid);
  
  SELECT array_agg(role_name) INTO user_roles
  FROM get_user_roles_cached(user_uuid, tenant_uuid);
  
  -- Build navigation items based on permissions and roles
  -- This is a simplified version - you can expand this based on your navigation structure
  SELECT json_build_object(
    'permissions', COALESCE(user_permissions, ARRAY[]::TEXT[]),
    'roles', COALESCE(user_roles, ARRAY[]::TEXT[]),
    'navigation_items', json_build_array(
      json_build_object(
        'label', 'Dashboard',
        'href', '/app',
        'icon', 'dashboard',
        'visible', has_permission_optimized(user_uuid, tenant_uuid, 'dashboard:read')
      ),
      json_build_object(
        'label', 'Rosters',
        'href', '/app/rosters',
        'icon', 'calendar',
        'visible', has_permission_optimized(user_uuid, tenant_uuid, 'rosters:read')
      ),
      json_build_object(
        'label', 'Employees',
        'href', '/app/employees',
        'icon', 'users',
        'visible', has_permission_optimized(user_uuid, tenant_uuid, 'employees:read')
      ),
      json_build_object(
        'label', 'Payroll',
        'href', '/app/payroll',
        'icon', 'dollar-sign',
        'visible', has_permission_optimized(user_uuid, tenant_uuid, 'payroll:read')
      ),
      json_build_object(
        'label', 'Reports',
        'href', '/app/reports',
        'icon', 'bar-chart',
        'visible', has_permission_optimized(user_uuid, tenant_uuid, 'reports:read')
      ),
      json_build_object(
        'label', 'Settings',
        'href', '/app/settings',
        'icon', 'settings',
        'visible', has_permission_optimized(user_uuid, tenant_uuid, 'settings:read')
      )
    )
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clear user cache (for cache invalidation)
CREATE OR REPLACE FUNCTION clear_user_cache(user_uuid UUID, tenant_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- In a real implementation, you might want to use Redis or similar
  -- For now, we'll just return true as the functions don't actually cache
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
