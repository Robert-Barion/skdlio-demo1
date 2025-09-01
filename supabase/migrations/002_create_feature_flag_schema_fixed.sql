-- Feature Flag System Database Schema
-- This migration creates the core tables for feature flag management

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Module definitions table (defines available modules)
CREATE TABLE IF NOT EXISTS module_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) UNIQUE NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL DEFAULT 'additional', -- 'core' or 'additional'
  icon VARCHAR(100),
  color VARCHAR(7), -- hex color code
  dependencies JSONB DEFAULT '[]', -- array of module names this depends on
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Feature flags table (tenant-specific feature states)
CREATE TABLE IF NOT EXISTS feature_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL, -- Tenant identifier (from subdomain)
  module_name VARCHAR(100) NOT NULL,
  is_enabled BOOLEAN DEFAULT false,
  config JSONB DEFAULT '{}', -- Additional configuration for the module
  enabled_at TIMESTAMP WITH TIME ZONE,
  disabled_at TIMESTAMP WITH TIME ZONE,
  enabled_by UUID, -- User ID who enabled the feature
  disabled_by UUID, -- User ID who disabled the feature
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, module_name)
);

-- Feature flag audit log
CREATE TABLE IF NOT EXISTS feature_flag_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  module_name VARCHAR(100) NOT NULL,
  action VARCHAR(50) NOT NULL, -- 'enabled', 'disabled', 'configured'
  previous_state JSONB,
  new_state JSONB,
  user_id UUID,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_feature_flags_tenant_id ON feature_flags(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feature_flags_module_name ON feature_flags(module_name);
CREATE INDEX IF NOT EXISTS idx_feature_flags_enabled ON feature_flags(is_enabled);
CREATE INDEX IF NOT EXISTS idx_feature_flags_tenant_module ON feature_flags(tenant_id, module_name);
CREATE INDEX IF NOT EXISTS idx_module_definitions_category ON module_definitions(category);
CREATE INDEX IF NOT EXISTS idx_module_definitions_active ON module_definitions(is_active);
CREATE INDEX IF NOT EXISTS idx_feature_flag_audit_tenant_id ON feature_flag_audit(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feature_flag_audit_created_at ON feature_flag_audit(created_at);

-- Add updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_module_definitions_updated_at
  BEFORE UPDATE ON module_definitions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feature_flags_updated_at
  BEFORE UPDATE ON feature_flags
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert core module definitions
INSERT INTO module_definitions (name, display_name, description, category, icon, color, dependencies) VALUES
-- Core modules (always available)
('people', 'People Management', 'Core employee and user management functionality', 'core', 'users', '#3B82F6', '[]'),
('rostering', 'Rostering & Scheduling', 'Basic shift scheduling and roster management', 'core', 'calendar', '#10B981', '["people"]'),
('reports', 'Reports & Analytics', 'Basic reporting and data analytics', 'core', 'bar-chart', '#8B5CF6', '["people", "rostering"]'),
('settings', 'Settings & Configuration', 'System settings and configuration management', 'core', 'settings', '#6B7280', '[]'),

-- Additional modules (optional)
('ai_scheduling', 'AI Auto-Scheduling', 'Advanced AI-powered scheduling optimization', 'additional', 'zap', '#F59E0B', '["rostering"]'),
('mobile_app', 'Mobile Application', 'Mobile app access for employees', 'additional', 'smartphone', '#EC4899', '["people"]'),
('compliance', 'Compliance & Awards', 'Award interpretation and compliance management', 'additional', 'shield-check', '#EF4444', '["rostering"]'),
('payroll', 'Payroll Integration', 'Payroll system integration and processing', 'additional', 'credit-card', '#059669', '["people", "rostering"]'),
('time_tracking', 'Time & Attendance', 'Time tracking and attendance management', 'additional', 'clock', '#7C3AED', '["people"]'),
('leave_management', 'Leave Management', 'Leave requests and approval workflow', 'additional', 'calendar-days', '#06B6D4', '["people"]'),
('cost_centres', 'Cost Centre Management', 'Cost centre and budget management', 'additional', 'building', '#84CC16', '["people"]'),
('notifications', 'Advanced Notifications', 'Enhanced notification and communication system', 'additional', 'bell', '#F97316', '[]'),
('api_access', 'API Access', 'REST API access for integrations', 'additional', 'code', '#6366F1', '[]'),
('audit_logs', 'Audit Logs', 'Comprehensive audit logging and compliance', 'additional', 'document-text', '#64748B', '[]')
ON CONFLICT (name) DO NOTHING;

-- Create RLS policies for security
ALTER TABLE module_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_flag_audit ENABLE ROW LEVEL SECURITY;

-- RLS policies for module_definitions (read-only for all authenticated users)
CREATE POLICY "Allow read access to module definitions" ON module_definitions
  FOR SELECT USING (true);

-- RLS policies for feature_flags (tenant isolation)
CREATE POLICY "Allow tenant access to feature flags" ON feature_flags
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true));

-- RLS policies for feature_flag_audit (tenant isolation)
CREATE POLICY "Allow tenant access to feature flag audit" ON feature_flag_audit
  FOR ALL USING (tenant_id = current_setting('app.tenant_id', true));

-- Function to get tenant feature state
CREATE OR REPLACE FUNCTION get_tenant_feature_state(p_tenant_id TEXT)
RETURNS TABLE (
  module_name VARCHAR(100),
  is_enabled BOOLEAN,
  config JSONB,
  module_display_name VARCHAR(255),
  module_category VARCHAR(50),
  module_icon VARCHAR(100),
  module_color VARCHAR(7)
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    md.name as module_name,
    COALESCE(ff.is_enabled, false) as is_enabled,
    COALESCE(ff.config, '{}'::jsonb) as config,
    md.display_name as module_display_name,
    md.category as module_category,
    md.icon as module_icon,
    md.color as module_color
  FROM module_definitions md
  LEFT JOIN feature_flags ff ON md.name = ff.module_name AND ff.tenant_id = p_tenant_id
  WHERE md.is_active = true
  ORDER BY md.category DESC, md.display_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if a feature is enabled for a tenant
CREATE OR REPLACE FUNCTION is_feature_enabled(p_tenant_id TEXT, p_module_name VARCHAR(100))
RETURNS BOOLEAN AS $$
DECLARE
  v_enabled BOOLEAN;
BEGIN
  SELECT is_enabled INTO v_enabled
  FROM feature_flags
  WHERE tenant_id = p_tenant_id AND module_name = p_module_name;
  
  RETURN COALESCE(v_enabled, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to enable a feature for a tenant
CREATE OR REPLACE FUNCTION enable_feature(
  p_tenant_id TEXT,
  p_module_name VARCHAR(100),
  p_config JSONB DEFAULT '{}'::jsonb,
  p_user_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if module exists and is active
  IF NOT EXISTS (SELECT 1 FROM module_definitions WHERE name = p_module_name AND is_active = true) THEN
    RAISE EXCEPTION 'Module % does not exist or is not active', p_module_name;
  END IF;
  
  -- Insert or update feature flag
  INSERT INTO feature_flags (tenant_id, module_name, is_enabled, config, enabled_at, enabled_by)
  VALUES (p_tenant_id, p_module_name, true, p_config, NOW(), p_user_id)
  ON CONFLICT (tenant_id, module_name)
  DO UPDATE SET
    is_enabled = true,
    config = p_config,
    enabled_at = NOW(),
    enabled_by = p_user_id,
    disabled_at = NULL,
    disabled_by = NULL,
    updated_at = NOW();
  
  -- Log the action
  INSERT INTO feature_flag_audit (tenant_id, module_name, action, new_state, user_id)
  VALUES (p_tenant_id, p_module_name, 'enabled', jsonb_build_object('enabled', true, 'config', p_config), p_user_id);
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to disable a feature for a tenant
CREATE OR REPLACE FUNCTION disable_feature(
  p_tenant_id TEXT,
  p_module_name VARCHAR(100),
  p_user_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  v_previous_state JSONB;
BEGIN
  -- Get previous state for audit
  SELECT jsonb_build_object('enabled', is_enabled, 'config', config) INTO v_previous_state
  FROM feature_flags
  WHERE tenant_id = p_tenant_id AND module_name = p_module_name;
  
  -- Update feature flag
  UPDATE feature_flags
  SET 
    is_enabled = false,
    disabled_at = NOW(),
    disabled_by = p_user_id,
    updated_at = NOW()
  WHERE tenant_id = p_tenant_id AND module_name = p_module_name;
  
  -- Log the action
  INSERT INTO feature_flag_audit (tenant_id, module_name, action, previous_state, new_state, user_id)
  VALUES (p_tenant_id, p_module_name, 'disabled', v_previous_state, jsonb_build_object('enabled', false), p_user_id);
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
