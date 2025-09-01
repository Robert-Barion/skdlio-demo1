// Cost Centre types for 2-level hierarchy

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

export interface CostCentre {
  id: string;
  code: string;
  name: string;
  description?: string;
  type: 'location' | 'role';
  hourlyRate?: number; // Only for role type cost centres
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CostCentreBudget {
  id: string;
  locationId: string;
  roleId: string;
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

export interface CostCentreAssignmentData {
  employeeId: string;
  locationIds: string[];
  roleIds: string[];
}

export interface CreateLocationData {
  code: string;
  name: string;
  description?: string;
}

export interface UpdateLocationData {
  code?: string;
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateRoleData {
  code: string;
  name: string;
  description?: string;
  hourlyRate?: number;
}

export interface UpdateRoleData {
  code?: string;
  name?: string;
  description?: string;
  hourlyRate?: number;
  isActive?: boolean;
}

export interface CreateBudgetData {
  locationId: string;
  roleId: string;
  budgetAmount: number;
  budgetPeriod: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: string;
  endDate: string;
}

export interface UpdateBudgetData {
  budgetAmount?: number;
  budgetPeriod?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate?: string;
  endDate?: string;
}

export interface IndustryTemplate {
  id: string;
  name: string;
  industry: string;
  description: string;
  locations: CreateLocationData[];
  roles: CreateRoleData[];
}

export interface CostCentreStats {
  totalLocations: number;
  totalRoles: number;
  totalCostCentres: number;
  totalBudgets: number;
  activeLocations: number;
  activeRoles: number;
  totalEmployeeAssignments: number;
}
