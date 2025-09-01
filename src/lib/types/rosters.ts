// Roster types
export interface Roster {
  id: string;
  name: string;
  description?: string;
  RosterType: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  isActive: boolean;
  isDefault: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  shifts?: RosterShift[];
  employeeCount?: number;
}

export interface RosterShift {
  id: string;
  RosterId: string;
  dayOfWeek: number; // 0=Sunday, 1=Monday, etc.
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  breakDuration: number; // minutes
  isWorkingDay: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeRoster {
  id: string;
  employeeId: string;
  RosterId: string;
  effectiveDate: string;
  endDate?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  employee?: Employee;
  Roster?: Roster;
}

export interface CreateRosterData {
  name: string;
  description?: string;
  RosterType: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  isActive?: boolean;
  isDefault?: boolean;
  shifts?: Omit<RosterShift, 'id' | 'RosterId' | 'createdAt' | 'updatedAt'>[];
}

export interface UpdateRosterData {
  name?: string;
  description?: string;
  RosterType?: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  isActive?: boolean;
  isDefault?: boolean;
  shifts?: Omit<RosterShift, 'id' | 'RosterId' | 'createdAt' | 'updatedAt'>[];
}

export interface RosterListResponse {
  Rosters: Roster[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface CreateShiftData {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  breakDuration?: number;
  isWorkingDay?: boolean;
}

export interface UpdateShiftData {
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
  breakDuration?: number;
  isWorkingDay?: boolean;
}

// Roster filter options
export interface RosterFilters {
  search?: string;
  RosterType?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

// Roster validation
export interface RosterValidationError {
  field: string;
  message: string;
}

export interface RosterValidationResult {
  isValid: boolean;
  errors: RosterValidationError[];
}

// Roster statistics
export interface RosterStats {
  totalRosters: number;
  activeRosters: number;
  defaultRosters: number;
  RostersByType: {
    weekly: number;
    biweekly: number;
    monthly: number;
    custom: number;
  };
  averageShiftsPerRoster: number;
  totalEmployeeAssignments: number;
}

// Import types from employee module
import type { Employee } from './employee.js';

// Employee Roster Assignment types
export interface EmployeeRosterAssignment {
  employeeId: string;
  RosterId: string;
  effectiveDate: string;
  endDate?: string;
}

export interface EmployeeRosterAssignmentResult {
  type: 'created' | 'updated';
  assignment: EmployeeRoster;
}

export interface EmployeeRosterAssignmentResponse {
  success: boolean;
  results: EmployeeRosterAssignmentResult[];
  errors: Array<{
    employeeId: string;
    RosterId?: string;
    error: string;
  }>;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

// Industry Template types
export interface IndustryTemplate {
  id: string;
  name: string;
  description: string;
  RosterType: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  shiftCount: number;
  workingDays: number;
}

export interface IndustryTemplateListResponse {
  templates: IndustryTemplate[];
}

export interface CreateFromTemplateData {
  templateId: string;
  customName?: string;
  customDescription?: string;
}
