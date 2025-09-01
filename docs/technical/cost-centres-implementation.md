# Cost Centres Technical Implementation Guide

## Overview

This document provides technical details for the Cost Centres feature implementation, including database schema, API design, frontend components, and integration patterns.

## Database Schema

### Core Tables

#### Locations Table (Level 1 Cost Centres)
```sql
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Constraints:**
- `code` must be uppercase letters and underscores only (regex: `^[A-Z_]+$`)
- `code` length between 2-50 characters
- Unique constraint on `code` per tenant

#### Roles Table (Level 2 Cost Centres)
```sql
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  hourly_rate DECIMAL(10,2),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Constraints:**
- `code` must be uppercase letters and underscores only
- `hourly_rate` must be positive decimal
- Unique constraint on `code` per tenant

#### Employee Assignments
```sql
-- Employee to Location assignments
CREATE TABLE employee_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_id, location_id)
);

-- Employee to Role assignments
CREATE TABLE employee_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_id, role_id)
);
```

#### Budget Management
```sql
CREATE TABLE cost_centre_budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  budget_amount DECIMAL(12,2) NOT NULL,
  budget_period VARCHAR(20) NOT NULL DEFAULT 'monthly',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(location_id, role_id, budget_period, start_date)
);
```

**Constraints:**
- `budget_amount` must be positive
- `budget_period` must be one of: weekly, monthly, quarterly, yearly
- `end_date` must be after `start_date`
- Unique constraint prevents overlapping budgets for same location+role+period

### Indexes for Performance
```sql
-- Location indexes
CREATE INDEX idx_locations_code ON locations(code);
CREATE INDEX idx_locations_active ON locations(is_active);

-- Role indexes
CREATE INDEX idx_roles_code ON roles(code);
CREATE INDEX idx_roles_active ON roles(is_active);

-- Assignment indexes
CREATE INDEX idx_employee_locations_employee ON employee_locations(employee_id);
CREATE INDEX idx_employee_locations_location ON employee_locations(location_id);
CREATE INDEX idx_employee_roles_employee ON employee_roles(employee_id);
CREATE INDEX idx_employee_roles_role ON employee_roles(role_id);

-- Budget indexes
CREATE INDEX idx_cost_centre_budgets_location_role ON cost_centre_budgets(location_id, role_id);
CREATE INDEX idx_cost_centre_budgets_period ON cost_centre_budgets(budget_period);
CREATE INDEX idx_cost_centre_budgets_date_range ON cost_centre_budgets(start_date, end_date);
```

### Triggers for Data Integrity
```sql
-- Updated timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to relevant tables
CREATE TRIGGER update_locations_updated_at 
  BEFORE UPDATE ON locations 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roles_updated_at 
  BEFORE UPDATE ON roles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cost_centre_budgets_updated_at 
  BEFORE UPDATE ON cost_centre_budgets 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## API Design

### RESTful Endpoints

#### Location Management
```typescript
// GET /api/cost-centres/[tenantId]/locations
// List all locations for a tenant
interface LocationListResponse {
  locations: Location[];
  total: number;
  page: number;
  limit: number;
}

// POST /api/cost-centres/[tenantId]/locations
// Create a new location
interface CreateLocationRequest {
  code: string;
  name: string;
  description?: string;
}

// GET /api/cost-centres/[tenantId]/locations/[id]
// Get specific location details
interface LocationResponse {
  location: Location;
}

// PUT /api/cost-centres/[tenantId]/locations/[id]
// Update location
interface UpdateLocationRequest {
  name?: string;
  description?: string;
  is_active?: boolean;
}

// DELETE /api/cost-centres/[tenantId]/locations/[id]
// Delete location (soft delete)
```

#### Role Management
```typescript
// GET /api/cost-centres/[tenantId]/roles
// List all roles for a tenant
interface RoleListResponse {
  roles: Role[];
  total: number;
  page: number;
  limit: number;
}

// POST /api/cost-centres/[tenantId]/roles
// Create a new role
interface CreateRoleRequest {
  code: string;
  name: string;
  description?: string;
  hourly_rate?: number;
}

// PUT /api/cost-centres/[tenantId]/roles/[id]
// Update role
interface UpdateRoleRequest {
  name?: string;
  description?: string;
  hourly_rate?: number;
  is_active?: boolean;
}
```

#### Employee Assignments
```typescript
// POST /api/cost-centres/[tenantId]/assignments
// Bulk update employee assignments
interface AssignmentRequest {
  employeeId: string;
  locationIds: string[];
  roleIds: string[];
}

// GET /api/cost-centres/[tenantId]/assignments/[employeeId]
// Get employee's current assignments
interface EmployeeAssignmentsResponse {
  employee: Employee;
  locations: Location[];
  roles: Role[];
}
```

#### Budget Management
```typescript
// GET /api/cost-centres/[tenantId]/budgets
// List budgets with location and role details
interface BudgetListResponse {
  budgets: CostCentreBudget[];
  total: number;
}

// POST /api/cost-centres/[tenantId]/budgets
// Create new budget
interface CreateBudgetRequest {
  locationId: string;
  roleId: string;
  budgetAmount: number;
  budgetPeriod: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: string;
  endDate: string;
}
```

#### Industry Templates
```typescript
// GET /api/cost-centres/templates
// List available industry templates
interface TemplateListResponse {
  templates: IndustryTemplate[];
}

// POST /api/cost-centres/[tenantId]/apply-template
// Apply template to tenant
interface ApplyTemplateRequest {
  templateId: string;
  overwriteExisting?: boolean;
}
```

### Error Handling

#### Standard Error Response
```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

#### Common Error Codes
- `VALIDATION_ERROR` - Input validation failed
- `DUPLICATE_CODE` - Cost centre code already exists
- `INVALID_DATE_RANGE` - Budget date range is invalid
- `ASSIGNMENT_CONFLICT` - Employee assignment conflicts
- `BUDGET_OVERLAP` - Budget periods overlap
- `NOT_FOUND` - Resource not found
- `UNAUTHORIZED` - Insufficient permissions

### Validation Rules

#### Location/Role Code Validation
```typescript
const CODE_REGEX = /^[A-Z_]+$/;
const MIN_CODE_LENGTH = 2;
const MAX_CODE_LENGTH = 50;

function validateCode(code: string): boolean {
  return (
    CODE_REGEX.test(code) &&
    code.length >= MIN_CODE_LENGTH &&
    code.length <= MAX_CODE_LENGTH
  );
}
```

#### Budget Validation
```typescript
function validateBudgetDates(startDate: string, endDate: string): boolean {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return start < end;
}

function validateBudgetAmount(amount: number): boolean {
  return amount > 0 && amount <= 999999999.99;
}
```

## Frontend Implementation

### Component Architecture

#### LocationManager Component
```typescript
// src/lib/components/layout/cost-centres/LocationManager.svelte
export let locations: Location[] = [];
export let tenantId: string = 'default';

// State management
let showCreateDialog = false;
let showEditDialog = false;
let selectedLocation: Location | null = null;
let searchTerm = '';
let loading = false;
let error: string | null = null;

// Form data
let createForm: CreateLocationData = {
  code: '',
  name: '',
  description: ''
};

// Actions
async function handleCreate() {
  try {
    loading = true;
    error = null;
    
    await costCentreService.createLocation(createForm);
    showCreateDialog = false;
    dispatch('update');
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to create location';
  } finally {
    loading = false;
  }
}
```

#### RoleManager Component
```typescript
// src/lib/components/layout/cost-centres/RoleManager.svelte
export let roles: Role[] = [];
export let tenantId: string = 'default';

// Additional state for hourly rates
let editForm: UpdateRoleData = {
  name: '',
  description: '',
  hourlyRate: 0
};

// Hourly rate validation
function validateHourlyRate(rate: number): boolean {
  return rate >= 0 && rate <= 999.99;
}
```

#### BudgetManager Component
```typescript
// src/lib/components/layout/cost-centres/BudgetManager.svelte
export let budgets: CostCentreBudget[] = [];
export let locations: Location[] = [];
export let roles: Role[] = [];

// Budget period options
const BUDGET_PERIODS = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' }
];

// Date validation
function validateDates(startDate: string, endDate: string): boolean {
  if (!startDate || !endDate) return false;
  return new Date(startDate) < new Date(endDate);
}
```

### Service Layer

#### CostCentreService
```typescript
// src/lib/api/cost-centres/CostCentreService.ts
export class CostCentreService {
  constructor(private tenantId: string) {}

  // Location methods
  async getLocations(): Promise<Location[]> {
    const response = await fetch(`/api/cost-centres/${this.tenantId}/locations`);
    if (!response.ok) throw new Error('Failed to fetch locations');
    return response.json();
  }

  async createLocation(data: CreateLocationData): Promise<Location> {
    const response = await fetch(`/api/cost-centres/${this.tenantId}/locations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to create location');
    return response.json();
  }

  // Role methods
  async getRoles(): Promise<Role[]> {
    const response = await fetch(`/api/cost-centres/${this.tenantId}/roles`);
    if (!response.ok) throw new Error('Failed to fetch roles');
    return response.json();
  }

  // Assignment methods
  async updateEmployeeAssignments(
    employeeId: string, 
    locationIds: string[], 
    roleIds: string[]
  ): Promise<void> {
    const response = await fetch(`/api/cost-centres/${this.tenantId}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId, locationIds, roleIds })
    });
    if (!response.ok) throw new Error('Failed to update assignments');
  }

  // Budget methods
  async getBudgets(): Promise<CostCentreBudget[]> {
    const response = await fetch(`/api/cost-centres/${this.tenantId}/budgets`);
    if (!response.ok) throw new Error('Failed to fetch budgets');
    return response.json();
  }

  // Template methods
  async getTemplates(): Promise<IndustryTemplate[]> {
    const response = await fetch('/api/cost-centres/templates');
    if (!response.ok) throw new Error('Failed to fetch templates');
    return response.json();
  }

  async applyTemplate(templateId: string): Promise<void> {
    const response = await fetch(`/api/cost-centres/${this.tenantId}/apply-template`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId })
    });
    if (!response.ok) throw new Error('Failed to apply template');
  }
}
```

### Type Definitions

#### Core Types
```typescript
// src/lib/types/cost-centres.ts
export interface Location {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  code: string;
  name: string;
  description?: string;
  hourlyRate?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CostCentreBudget {
  id: string;
  location: Location;
  role: Role;
  budgetAmount: number;
  budgetPeriod: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeLocationAssignment {
  id: string;
  employeeId: string;
  locationId: string;
  location: Location;
  createdAt: string;
}

export interface EmployeeRoleAssignment {
  id: string;
  employeeId: string;
  roleId: string;
  role: Role;
  createdAt: string;
}

export interface IndustryTemplate {
  id: string;
  name: string;
  description: string;
  industry: string;
  locations: Location[];
  roles: Role[];
}
```

## Integration Patterns

### Multi-Tenancy Support

#### Tenant Context
```typescript
// Database function to set tenant context
CREATE OR REPLACE FUNCTION set_tenant_context(tenant_id UUID)
RETURNS VOID AS $$
BEGIN
  PERFORM set_config('app.tenant_id', tenant_id::text, false);
END;
$$ LANGUAGE plpgsql;

// Row Level Security policies
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_centre_budgets ENABLE ROW LEVEL SECURITY;

-- Example RLS policy for locations
CREATE POLICY "Users can view locations in their tenant" ON locations
  FOR SELECT USING (
    current_setting('app.tenant_id')::UUID = tenant_id
  );
```

### Error Handling Patterns

#### API Error Handling
```typescript
// src/routes/api/cost-centres/[tenantId]/locations/+server.ts
export async function POST({ request, params }) {
  try {
    const { tenantId } = params;
    const data = await request.json();

    // Validate input
    const validation = validateCreateLocation(data);
    if (!validation.valid) {
      return json({ error: validation.errors }, { status: 400 });
    }

    // Check for duplicate code
    const existing = await supabase
      .from('locations')
      .select('id')
      .eq('code', data.code)
      .eq('tenant_id', tenantId)
      .single();

    if (existing) {
      return json({ 
        error: { 
          code: 'DUPLICATE_CODE', 
          message: 'Location code already exists' 
        } 
      }, { status: 409 });
    }

    // Create location
    const { data: location, error } = await supabase
      .from('locations')
      .insert([{ ...data, tenant_id: tenantId }])
      .select()
      .single();

    if (error) throw error;

    return json({ location });
  } catch (error) {
    console.error('Location creation error:', error);
    return json({ 
      error: { 
        code: 'INTERNAL_ERROR', 
        message: 'Failed to create location' 
      } 
    }, { status: 500 });
  }
}
```

### Performance Optimization

#### Database Query Optimization
```sql
-- Optimized query for employee assignments with location/role details
SELECT 
  e.id as employee_id,
  e.name as employee_name,
  array_agg(DISTINCT l.id) as location_ids,
  array_agg(DISTINCT l.name) as location_names,
  array_agg(DISTINCT r.id) as role_ids,
  array_agg(DISTINCT r.name) as role_names
FROM employees e
LEFT JOIN employee_locations el ON e.id = el.employee_id
LEFT JOIN locations l ON el.location_id = l.id
LEFT JOIN employee_roles er ON e.id = er.employee_id
LEFT JOIN roles r ON er.role_id = r.id
WHERE e.tenant_id = $1
GROUP BY e.id, e.name;

-- Optimized budget query with utilization
SELECT 
  cc.id,
  l.name as location_name,
  r.name as role_name,
  cc.budget_amount,
  cc.budget_period,
  cc.start_date,
  cc.end_date,
  COALESCE(SUM(s.hours * r.hourly_rate), 0) as actual_cost,
  (cc.budget_amount - COALESCE(SUM(s.hours * r.hourly_rate), 0)) as variance
FROM cost_centre_budgets cc
JOIN locations l ON cc.location_id = l.id
JOIN roles r ON cc.role_id = r.id
LEFT JOIN shifts s ON s.location_id = l.id AND s.role_id = r.id
WHERE cc.tenant_id = $1
GROUP BY cc.id, l.name, r.name, cc.budget_amount, cc.budget_period, cc.start_date, cc.end_date;
```

#### Frontend Performance
```typescript
// Debounced search for better performance
import { debounce } from 'lodash-es';

let debouncedSearch = debounce((term: string) => {
  searchLocations(term);
}, 300);

// Virtual scrolling for large lists
import { VirtualList } from 'svelte-virtual-list';

<VirtualList items={filteredLocations} let:item>
  <LocationRow {item} />
</VirtualList>

// Optimistic updates for better UX
async function updateLocation(id: string, data: UpdateLocationData) {
  // Optimistic update
  locations = locations.map(loc => 
    loc.id === id ? { ...loc, ...data } : loc
  );

  try {
    await costCentreService.updateLocation(id, data);
  } catch (error) {
    // Revert on error
    locations = await costCentreService.getLocations();
    throw error;
  }
}
```

## Testing Strategy

### Unit Tests
```typescript
// src/lib/api/cost-centres/CostCentreService.test.ts
import { describe, it, expect, vi } from 'vitest';
import { CostCentreService } from './CostCentreService';

vi.mock('$lib/supabase/client');

describe('CostCentreService', () => {
  let service: CostCentreService;

  beforeEach(() => {
    service = new CostCentreService('test-tenant');
  });

  it('should create location successfully', async () => {
    const mockLocation = { id: '1', code: 'KITCHEN', name: 'Kitchen' };
    const mockSupabase = await import('$lib/supabase/client');
    
    mockSupabase.supabase.from.mockReturnValue({
      insert: vi.fn().mockResolvedValue({ data: mockLocation, error: null })
    });

    const result = await service.createLocation({
      code: 'KITCHEN',
      name: 'Kitchen'
    });

    expect(result).toEqual(mockLocation);
  });
});
```

### Integration Tests
```typescript
// src/test/integration/cost-centres.test.ts
import { describe, it, expect } from 'vitest';
import { setupTestDatabase, cleanupTestDatabase } from '../utils/test-db';

describe('Cost Centres Integration', () => {
  beforeEach(async () => {
    await setupTestDatabase();
  });

  afterEach(async () => {
    await cleanupTestDatabase();
  });

  it('should handle complete cost centre workflow', async () => {
    // Create location
    const location = await createLocation({ code: 'KITCHEN', name: 'Kitchen' });
    expect(location.code).toBe('KITCHEN');

    // Create role
    const role = await createRole({ code: 'CHEF', name: 'Chef', hourlyRate: 25.00 });
    expect(role.hourlyRate).toBe(25.00);

    // Assign employee
    await assignEmployeeToCostCentres(employeeId, [location.id], [role.id]);
    
    // Create budget
    const budget = await createBudget({
      locationId: location.id,
      roleId: role.id,
      budgetAmount: 5000,
      budgetPeriod: 'monthly',
      startDate: '2024-01-01',
      endDate: '2024-01-31'
    });

    expect(budget.budgetAmount).toBe(5000);
  });
});
```

## Deployment Considerations

### Database Migrations
```sql
-- Migration file: 004_create_cost_centres_schema.sql
-- This migration creates all cost centre tables and indexes

-- Create tables
CREATE TABLE IF NOT EXISTS locations (...);
CREATE TABLE IF NOT EXISTS roles (...);
CREATE TABLE IF NOT EXISTS employee_locations (...);
CREATE TABLE IF NOT EXISTS employee_roles (...);
CREATE TABLE IF NOT EXISTS cost_centre_budgets (...);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_locations_code ON locations(code);
-- ... other indexes

-- Create triggers
CREATE TRIGGER update_locations_updated_at 
  BEFORE UPDATE ON locations 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- ... other triggers
```

### Environment Configuration
```typescript
// Environment variables for cost centres
export const COST_CENTRE_CONFIG = {
  MAX_CODE_LENGTH: 50,
  MIN_CODE_LENGTH: 2,
  MAX_BUDGET_AMOUNT: 999999999.99,
  DEFAULT_BUDGET_PERIOD: 'monthly',
  ALLOWED_BUDGET_PERIODS: ['weekly', 'monthly', 'quarterly', 'yearly']
} as const;
```

### Monitoring and Logging
```typescript
// Cost centre activity logging
export async function logCostCentreActivity(
  action: string,
  userId: string,
  tenantId: string,
  details: any
) {
  await supabase.from('audit_logs').insert({
    action,
    user_id: userId,
    tenant_id: tenantId,
    table_name: 'cost_centres',
    details: JSON.stringify(details),
    timestamp: new Date().toISOString()
  });
}
```

## Conclusion

This technical implementation provides a robust, scalable foundation for the Cost Centres feature. The design prioritizes:

1. **Performance**: Optimized queries and indexing
2. **Scalability**: Multi-tenant architecture with RLS
3. **Maintainability**: Clear separation of concerns and comprehensive testing
4. **User Experience**: Responsive UI with optimistic updates
5. **Data Integrity**: Comprehensive validation and error handling

The implementation follows established patterns and best practices, ensuring the feature can grow with the application's needs while maintaining high performance and reliability.
