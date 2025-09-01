-- Cost Centres Schema Migration
-- Implements 2-level hierarchy: Location (Level 1) and Role (Level 2)

-- Create cost centre tables for each tenant schema
CREATE OR REPLACE FUNCTION create_cost_centre_tables(schema_name TEXT)
RETURNS VOID AS $$
BEGIN
  -- Locations table (Level 1 - Primary Cost Centre)
  EXECUTE format('
    CREATE TABLE IF NOT EXISTS %I.locations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      code VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )', schema_name);

  -- Roles table (Level 2 - Secondary Cost Centre)
  EXECUTE format('
    CREATE TABLE IF NOT EXISTS %I.roles (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      code VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      hourly_rate DECIMAL(10,2),
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )', schema_name);

  -- Employee Location Assignments
  EXECUTE format('
    CREATE TABLE IF NOT EXISTS %I.employee_locations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      employee_id UUID NOT NULL REFERENCES %I.employees(id) ON DELETE CASCADE,
      location_id UUID NOT NULL REFERENCES %I.locations(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(employee_id, location_id)
    )', schema_name, schema_name, schema_name);

  -- Employee Role Assignments
  EXECUTE format('
    CREATE TABLE IF NOT EXISTS %I.employee_roles (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      employee_id UUID NOT NULL REFERENCES %I.employees(id) ON DELETE CASCADE,
      role_id UUID NOT NULL REFERENCES %I.roles(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(employee_id, role_id)
    )', schema_name, schema_name, schema_name);

  -- Cost Centre Budgets (Location + Role combinations)
  EXECUTE format('
    CREATE TABLE IF NOT EXISTS %I.cost_centre_budgets (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      location_id UUID NOT NULL REFERENCES %I.locations(id) ON DELETE CASCADE,
      role_id UUID NOT NULL REFERENCES %I.roles(id) ON DELETE CASCADE,
      budget_amount DECIMAL(12,2) NOT NULL,
      budget_period VARCHAR(20) NOT NULL DEFAULT ''monthly'',
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(location_id, role_id, budget_period, start_date)
    )', schema_name, schema_name, schema_name);

  -- Create indexes for performance
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_locations_code ON %I.locations(code)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_locations_active ON %I.locations(is_active)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_roles_code ON %I.roles(code)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_roles_active ON %I.roles(is_active)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_employee_locations_employee ON %I.employee_locations(employee_id)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_employee_locations_location ON %I.employee_locations(location_id)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_employee_roles_employee ON %I.employee_roles(employee_id)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_employee_roles_role ON %I.employee_roles(role_id)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_cost_centre_budgets_location_role ON %I.cost_centre_budgets(location_id, role_id)', schema_name, schema_name);

  -- Create updated_at triggers
  EXECUTE format('
    CREATE OR REPLACE FUNCTION %I.update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ language ''plpgsql''', schema_name);

  EXECUTE format('
    CREATE TRIGGER update_locations_updated_at 
    BEFORE UPDATE ON %I.locations 
    FOR EACH ROW EXECUTE FUNCTION %I.update_updated_at_column()', schema_name, schema_name);

  EXECUTE format('
    CREATE TRIGGER update_roles_updated_at 
    BEFORE UPDATE ON %I.roles 
    FOR EACH ROW EXECUTE FUNCTION %I.update_updated_at_column()', schema_name, schema_name);

  EXECUTE format('
    CREATE TRIGGER update_cost_centre_budgets_updated_at 
    BEFORE UPDATE ON %I.cost_centre_budgets 
    FOR EACH ROW EXECUTE FUNCTION %I.update_updated_at_column()', schema_name, schema_name);

END;
$$ LANGUAGE plpgsql;

-- Create cost centre tables for existing tenants
SELECT create_cost_centre_tables(schema_name) 
FROM information_schema.schemata 
WHERE schema_name LIKE 'tenant_%';

-- Create cost centre tables for new tenants (trigger function)
CREATE OR REPLACE FUNCTION create_tenant_cost_centre_tables()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM create_cost_centre_tables(NEW.schema_name);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically create cost centre tables for new tenants
DROP TRIGGER IF EXISTS create_tenant_cost_centre_tables_trigger ON tenants;
CREATE TRIGGER create_tenant_cost_centre_tables_trigger
  AFTER INSERT ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION create_tenant_cost_centre_tables();
