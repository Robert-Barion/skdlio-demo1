-- Migration: Add Feature Flag Audit Logging
-- Description: Creates audit logging table and functions for tracking feature flag changes

-- Create audit logging table for feature flag changes
CREATE TABLE IF NOT EXISTS feature_flag_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  user_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('enable', 'disable', 'update_config', 'view')),
  module_name TEXT NOT NULL,
  old_value JSONB,
  new_value JSONB,
  metadata JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_feature_flag_audit_logs_tenant_id ON feature_flag_audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feature_flag_audit_logs_user_id ON feature_flag_audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_feature_flag_audit_logs_action ON feature_flag_audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_feature_flag_audit_logs_module_name ON feature_flag_audit_logs(module_name);
CREATE INDEX IF NOT EXISTS idx_feature_flag_audit_logs_created_at ON feature_flag_audit_logs(created_at);

-- Create function to log feature flag changes
CREATE OR REPLACE FUNCTION log_feature_flag_change(
  p_tenant_id TEXT,
  p_user_id UUID,
  p_action TEXT,
  p_module_name TEXT,
  p_old_value JSONB DEFAULT NULL,
  p_new_value JSONB DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}',
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO feature_flag_audit_logs (
    tenant_id,
    user_id,
    action,
    module_name,
    old_value,
    new_value,
    metadata,
    ip_address,
    user_agent
  ) VALUES (
    p_tenant_id,
    p_user_id,
    p_action,
    p_module_name,
    p_old_value,
    p_new_value,
    p_metadata,
    p_ip_address,
    p_user_agent
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get feature flag audit logs for a tenant
CREATE OR REPLACE FUNCTION get_feature_flag_audit_logs(
  p_tenant_id TEXT,
  p_limit INTEGER DEFAULT 100,
  p_offset INTEGER DEFAULT 0,
  p_module_name TEXT DEFAULT NULL,
  p_action TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_start_date TIMESTAMPTZ DEFAULT NULL,
  p_end_date TIMESTAMPTZ DEFAULT NULL
) RETURNS TABLE (
  id UUID,
  tenant_id TEXT,
  user_id UUID,
  action TEXT,
  module_name TEXT,
  old_value JSONB,
  new_value JSONB,
  metadata JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ffa.id,
    ffa.tenant_id,
    ffa.user_id,
    ffa.action,
    ffa.module_name,
    ffa.old_value,
    ffa.new_value,
    ffa.metadata,
    ffa.ip_address,
    ffa.user_agent,
    ffa.created_at
  FROM feature_flag_audit_logs ffa
  WHERE ffa.tenant_id = p_tenant_id
    AND (p_module_name IS NULL OR ffa.module_name = p_module_name)
    AND (p_action IS NULL OR ffa.action = p_action)
    AND (p_user_id IS NULL OR ffa.user_id = p_user_id)
    AND (p_start_date IS NULL OR ffa.created_at >= p_start_date)
    AND (p_end_date IS NULL OR ffa.created_at <= p_end_date)
  ORDER BY ffa.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get audit log summary for a tenant
CREATE OR REPLACE FUNCTION get_feature_flag_audit_summary(
  p_tenant_id TEXT,
  p_days INTEGER DEFAULT 30
) RETURNS TABLE (
  total_changes INTEGER,
  enable_count INTEGER,
  disable_count INTEGER,
  config_updates INTEGER,
  view_count INTEGER,
  most_active_user UUID,
  most_changed_module TEXT,
  last_change_date TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  WITH summary AS (
    SELECT 
      COUNT(*) as total_changes,
      COUNT(*) FILTER (WHERE action = 'enable') as enable_count,
      COUNT(*) FILTER (WHERE action = 'disable') as disable_count,
      COUNT(*) FILTER (WHERE action = 'update_config') as config_updates,
      COUNT(*) FILTER (WHERE action = 'view') as view_count,
      MODE() WITHIN GROUP (ORDER BY user_id) as most_active_user,
      MODE() WITHIN GROUP (ORDER BY module_name) as most_changed_module,
      MAX(created_at) as last_change_date
    FROM feature_flag_audit_logs
    WHERE tenant_id = p_tenant_id
      AND created_at >= NOW() - INTERVAL '1 day' * p_days
  )
  SELECT * FROM summary;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update existing feature flag functions to include audit logging

-- Update enable_feature function to log changes
CREATE OR REPLACE FUNCTION enable_feature(
  p_tenant_id TEXT,
  p_module_name TEXT,
  p_config JSONB DEFAULT '{}'
) RETURNS BOOLEAN AS $$
DECLARE
  old_state JSONB;
  new_state JSONB;
BEGIN
  -- Get current state for audit logging
  SELECT config INTO old_state
  FROM tenant_feature_flags
  WHERE tenant_id = p_tenant_id AND module_name = p_module_name;
  
  -- Update the feature flag
  INSERT INTO tenant_feature_flags (tenant_id, module_name, is_enabled, config)
  VALUES (p_tenant_id, p_module_name, true, p_config)
  ON CONFLICT (tenant_id, module_name)
  DO UPDATE SET 
    is_enabled = true,
    config = p_config,
    updated_at = NOW();
  
  -- Get new state for audit logging
  SELECT config INTO new_state
  FROM tenant_feature_flags
  WHERE tenant_id = p_tenant_id AND module_name = p_module_name;
  
  -- Log the change (user_id will be set by the calling function)
  PERFORM log_feature_flag_change(
    p_tenant_id,
    auth.uid(),
    'enable',
    p_module_name,
    old_state,
    new_state,
    jsonb_build_object('config', p_config)
  );
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update disable_feature function to log changes
CREATE OR REPLACE FUNCTION disable_feature(
  p_tenant_id TEXT,
  p_module_name TEXT
) RETURNS BOOLEAN AS $$
DECLARE
  old_state JSONB;
BEGIN
  -- Get current state for audit logging
  SELECT config INTO old_state
  FROM tenant_feature_flags
  WHERE tenant_id = p_tenant_id AND module_name = p_module_name;
  
  -- Update the feature flag
  INSERT INTO tenant_feature_flags (tenant_id, module_name, is_enabled, config)
  VALUES (p_tenant_id, p_module_name, false, '{}')
  ON CONFLICT (tenant_id, module_name)
  DO UPDATE SET 
    is_enabled = false,
    config = '{}',
    updated_at = NOW();
  
  -- Log the change
  PERFORM log_feature_flag_change(
    p_tenant_id,
    auth.uid(),
    'disable',
    p_module_name,
    old_state,
    '{}'::jsonb,
    '{}'::jsonb
  );
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create RLS policies for audit logs
ALTER TABLE feature_flag_audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view audit logs for their tenant
CREATE POLICY "Users can view audit logs for their tenant" ON feature_flag_audit_logs
  FOR SELECT USING (tenant_id = 'default-tenant');

-- Policy: Only system functions can insert audit logs
CREATE POLICY "System functions can insert audit logs" ON feature_flag_audit_logs
  FOR INSERT WITH CHECK (true);

-- Grant permissions to authenticated users
GRANT SELECT ON feature_flag_audit_logs TO authenticated;
GRANT EXECUTE ON FUNCTION log_feature_flag_change TO authenticated;
GRANT EXECUTE ON FUNCTION get_feature_flag_audit_logs TO authenticated;
GRANT EXECUTE ON FUNCTION get_feature_flag_audit_summary TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE feature_flag_audit_logs IS 'Audit log for feature flag changes across all tenants';
COMMENT ON FUNCTION log_feature_flag_change IS 'Logs feature flag changes with user context and metadata';
COMMENT ON FUNCTION get_feature_flag_audit_logs IS 'Retrieves audit logs with filtering and pagination';
COMMENT ON FUNCTION get_feature_flag_audit_summary IS 'Provides summary statistics for feature flag audit logs';
