-- Multi-tenant SaaS Database Schema
-- This migration creates the core tables and functions for tenant management

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create schema management functions
CREATE OR REPLACE FUNCTION create_schema_if_not_exists(schema_name TEXT)
RETURNS VOID AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = $1) THEN
    EXECUTE 'CREATE SCHEMA ' || quote_ident($1);
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Create SQL execution function for dynamic queries
CREATE OR REPLACE FUNCTION execute_sql(sql TEXT)
RETURNS VOID AS $$
BEGIN
  EXECUTE sql;
END;
$$ LANGUAGE plpgsql;

-- Tenant templates table (for industry-specific schemas)
CREATE TABLE IF NOT EXISTS tenant_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  sql_schema TEXT,
  seed_data JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tenant events log (for audit trail within tenant schemas)
CREATE TABLE IF NOT EXISTS tenant_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id TEXT NOT NULL, -- Tenant identifier (from subdomain)
  event_type VARCHAR(100) NOT NULL,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_tenant_events_tenant_id ON tenant_events(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_events_created_at ON tenant_events(created_at);
CREATE INDEX IF NOT EXISTS idx_tenant_templates_name ON tenant_templates(name);
CREATE INDEX IF NOT EXISTS idx_tenant_templates_active ON tenant_templates(is_active);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_tenant_templates_updated_at
  BEFORE UPDATE ON tenant_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default templates
INSERT INTO tenant_templates (name, description, sql_schema, seed_data) VALUES
(
  'basic',
  'Basic tenant template with standard tables',
  '
    CREATE TABLE IF NOT EXISTS {schema}.users (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      full_name VARCHAR(255),
      role VARCHAR(50) DEFAULT ''user'',
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS {schema}.projects (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      status VARCHAR(50) DEFAULT ''active'',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  ',
  '[
    {
      "table": "users",
      "data": [
        {
          "email": "admin@example.com",
          "full_name": "Admin User",
          "role": "admin",
          "is_active": true
        }
      ]
    },
    {
      "table": "projects",
      "data": [
        {
          "name": "Welcome Project",
          "description": "Your first project",
          "status": "active"
        }
      ]
    }
  ]'
),
(
  'enterprise',
  'Enterprise tenant template with advanced features',
  '
    CREATE TABLE IF NOT EXISTS {schema}.users (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      full_name VARCHAR(255),
      role VARCHAR(50) DEFAULT ''user'',
      department VARCHAR(100),
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS {schema}.projects (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      status VARCHAR(50) DEFAULT ''active'',
      priority VARCHAR(20) DEFAULT ''medium'',
      due_date DATE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS {schema}.departments (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  ',
  '[
    {
      "table": "users",
      "data": [
        {
          "email": "admin@enterprise.com",
          "full_name": "Enterprise Admin",
          "role": "admin",
          "department": "IT",
          "is_active": true
        }
      ]
    },
    {
      "table": "departments",
      "data": [
        {
          "name": "Information Technology",
          "description": "IT Department"
        },
        {
          "name": "Human Resources",
          "description": "HR Department"
        }
      ]
    }
  ]'
)
ON CONFLICT (name) DO NOTHING;

-- Create RLS policies for security
ALTER TABLE tenant_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_events ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (you can customize these based on your auth requirements)
CREATE POLICY "Allow read access to templates" ON tenant_templates
  FOR SELECT USING (true);

CREATE POLICY "Allow all operations for authenticated users" ON tenant_events
  FOR ALL USING (true);
