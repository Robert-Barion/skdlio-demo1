-- Schedules Schema Migration
-- Implements work schedule templates with Supabase best practices

-- Create schedule tables for each tenant schema
CREATE OR REPLACE FUNCTION create_schedule_tables(schema_name TEXT)
RETURNS VOID AS $$
BEGIN
  -- Schedules table (work schedule templates)
  EXECUTE format('
    CREATE TABLE IF NOT EXISTS %I.schedules (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      description TEXT,
      schedule_type VARCHAR(50) NOT NULL DEFAULT ''weekly'' CHECK (schedule_type IN (''weekly'', ''biweekly'', ''monthly'', ''custom'')),
      is_active BOOLEAN DEFAULT true,
      is_default BOOLEAN DEFAULT false,
      created_by UUID REFERENCES auth.users(id),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )', schema_name);

  -- Schedule shifts table (individual shifts within a schedule)
  EXECUTE format('
    CREATE TABLE IF NOT EXISTS %I.schedule_shifts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      schedule_id UUID NOT NULL REFERENCES %I.schedules(id) ON DELETE CASCADE,
      day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      break_duration INTEGER DEFAULT 0 CHECK (break_duration >= 0),
      is_working_day BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      CONSTRAINT valid_time_range CHECK (end_time > start_time)
    )', schema_name, schema_name);

  -- Employee schedule assignments
  EXECUTE format('
    CREATE TABLE IF NOT EXISTS %I.employee_schedules (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      employee_id UUID NOT NULL REFERENCES %I.employees(id) ON DELETE CASCADE,
      schedule_id UUID NOT NULL REFERENCES %I.schedules(id) ON DELETE CASCADE,
      effective_date DATE NOT NULL,
      end_date DATE,
      created_by UUID REFERENCES auth.users(id),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(employee_id, effective_date)
    )', schema_name, schema_name, schema_name);

  -- Create indexes for performance
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_schedules_active ON %I.schedules(is_active)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_schedules_type ON %I.schedules(schedule_type)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_schedules_default ON %I.schedules(is_default)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_schedule_shifts_schedule ON %I.schedule_shifts(schedule_id)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_schedule_shifts_day ON %I.schedule_shifts(day_of_week)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_employee_schedules_employee ON %I.employee_schedules(employee_id)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_employee_schedules_schedule ON %I.employee_schedules(schedule_id)', schema_name, schema_name);
  EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_employee_schedules_date_range ON %I.employee_schedules(effective_date, end_date)', schema_name, schema_name);

  -- Add updated_at triggers
  EXECUTE format('
    CREATE TRIGGER update_%I_schedules_updated_at
      BEFORE UPDATE ON %I.schedules
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column()
  ', schema_name, schema_name);

  EXECUTE format('
    CREATE TRIGGER update_%I_schedule_shifts_updated_at
      BEFORE UPDATE ON %I.schedule_shifts
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column()
  ', schema_name, schema_name);

  EXECUTE format('
    CREATE TRIGGER update_%I_employee_schedules_updated_at
      BEFORE UPDATE ON %I.employee_schedules
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column()
  ', schema_name, schema_name);

  -- Create RLS policies for schedules
  EXECUTE format('
    ALTER TABLE %I.schedules ENABLE ROW LEVEL SECURITY
  ', schema_name);

  EXECUTE format('
    CREATE POLICY "Users can view schedules in their tenant" ON %I.schedules
      FOR SELECT USING (true)
  ', schema_name);

  EXECUTE format('
    CREATE POLICY "Users can create schedules in their tenant" ON %I.schedules
      FOR INSERT WITH CHECK (auth.uid() = created_by)
  ', schema_name);

  EXECUTE format('
    CREATE POLICY "Users can update schedules in their tenant" ON %I.schedules
      FOR UPDATE USING (auth.uid() = created_by)
  ', schema_name);

  EXECUTE format('
    CREATE POLICY "Users can delete schedules in their tenant" ON %I.schedules
      FOR DELETE USING (auth.uid() = created_by)
  ', schema_name);

  -- Create RLS policies for schedule_shifts
  EXECUTE format('
    ALTER TABLE %I.schedule_shifts ENABLE ROW LEVEL SECURITY
  ', schema_name);

  EXECUTE format('
    CREATE POLICY "Users can view schedule shifts in their tenant" ON %I.schedule_shifts
      FOR SELECT USING (true)
  ', schema_name);

  EXECUTE format('
    CREATE POLICY "Users can manage schedule shifts in their tenant" ON %I.schedule_shifts
      FOR ALL USING (true)
  ', schema_name);

  -- Create RLS policies for employee_schedules
  EXECUTE format('
    ALTER TABLE %I.employee_schedules ENABLE ROW LEVEL SECURITY
  ', schema_name);

  EXECUTE format('
    CREATE POLICY "Users can view employee schedules in their tenant" ON %I.employee_schedules
      FOR SELECT USING (true)
  ', schema_name);

  EXECUTE format('
    CREATE POLICY "Users can manage employee schedules in their tenant" ON %I.employee_schedules
      FOR ALL USING (auth.uid() = created_by)
  ', schema_name);
END;
$$ LANGUAGE plpgsql;

-- Create helper functions for schedule management
CREATE OR REPLACE FUNCTION get_schedule_with_shifts(schedule_id UUID, tenant_schema TEXT)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  EXECUTE format('
    SELECT json_build_object(
      ''schedule'', s,
      ''shifts'', COALESCE(shifts.shift_data, ''[]''::json)
    )
    FROM %I.schedules s
    LEFT JOIN (
      SELECT 
        ss.schedule_id,
        json_agg(
          json_build_object(
            ''id'', ss.id,
            ''dayOfWeek'', ss.day_of_week,
            ''startTime'', ss.start_time,
            ''endTime'', ss.end_time,
            ''breakDuration'', ss.break_duration,
            ''isWorkingDay'', ss.is_working_day,
            ''createdAt'', ss.created_at,
            ''updatedAt'', ss.updated_at
          )
        ) as shift_data
      FROM %I.schedule_shifts ss
      GROUP BY ss.schedule_id
    ) shifts ON s.id = shifts.schedule_id
    WHERE s.id = $1
  ', tenant_schema, tenant_schema)
  INTO result
  USING schedule_id;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get schedules with employee count
CREATE OR REPLACE FUNCTION get_schedules_with_employee_count(tenant_schema TEXT, search_term TEXT DEFAULT NULL, schedule_type_filter TEXT DEFAULT NULL, active_only BOOLEAN DEFAULT true)
RETURNS TABLE (
  id UUID,
  name VARCHAR(255),
  description TEXT,
  schedule_type VARCHAR(50),
  is_active BOOLEAN,
  is_default BOOLEAN,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE,
  employee_count BIGINT
) AS $$
BEGIN
  RETURN QUERY EXECUTE format('
    SELECT 
      s.id,
      s.name,
      s.description,
      s.schedule_type,
      s.is_active,
      s.is_default,
      s.created_by,
      s.created_at,
      s.updated_at,
      COALESCE(emp_counts.count, 0) as employee_count
    FROM %I.schedules s
    LEFT JOIN (
      SELECT 
        es.schedule_id,
        COUNT(*) as count
      FROM %I.employee_schedules es
      WHERE (es.end_date IS NULL OR es.end_date >= CURRENT_DATE)
      GROUP BY es.schedule_id
    ) emp_counts ON s.id = emp_counts.schedule_id
    WHERE (%L IS NULL OR s.name ILIKE ''%%'' || %L || ''%%'')
      AND (%L IS NULL OR s.schedule_type = %L)
      AND (%L IS NULL OR s.is_active = %L)
    ORDER BY s.created_at DESC
  ', tenant_schema, tenant_schema, search_term, search_term, schedule_type_filter, schedule_type_filter, active_only, active_only);
END;
$$ LANGUAGE plpgsql;
