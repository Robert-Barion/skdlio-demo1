// Schedule types
export interface Schedule {
  id: string;
  name: string;
  description?: string;
  scheduleType: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  isActive: boolean;
  isDefault: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  shifts?: ScheduleShift[];
  employeeCount?: number;
}

export interface ScheduleShift {
  id: string;
  scheduleId: string;
  dayOfWeek: number; // 0=Sunday, 1=Monday, etc.
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  breakDuration: number; // minutes
  isWorkingDay: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeSchedule {
  id: string;
  employeeId: string;
  scheduleId: string;
  effectiveDate: string;
  endDate?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  employee?: Employee;
  schedule?: Schedule;
}

export interface CreateScheduleData {
  name: string;
  description?: string;
  scheduleType: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  isActive?: boolean;
  isDefault?: boolean;
  shifts?: Omit<ScheduleShift, 'id' | 'scheduleId' | 'createdAt' | 'updatedAt'>[];
}

export interface UpdateScheduleData {
  name?: string;
  description?: string;
  scheduleType?: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  isActive?: boolean;
  isDefault?: boolean;
  shifts?: Omit<ScheduleShift, 'id' | 'scheduleId' | 'createdAt' | 'updatedAt'>[];
}

export interface ScheduleListResponse {
  schedules: Schedule[];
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

// Schedule filter options
export interface ScheduleFilters {
  search?: string;
  scheduleType?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

// Schedule validation
export interface ScheduleValidationError {
  field: string;
  message: string;
}

export interface ScheduleValidationResult {
  isValid: boolean;
  errors: ScheduleValidationError[];
}

// Schedule statistics
export interface ScheduleStats {
  totalSchedules: number;
  activeSchedules: number;
  defaultSchedules: number;
  schedulesByType: {
    weekly: number;
    biweekly: number;
    monthly: number;
    custom: number;
  };
  averageShiftsPerSchedule: number;
  totalEmployeeAssignments: number;
}

// Import types from employee module
import type { Employee } from './employee.js';

// Employee Schedule Assignment types
export interface EmployeeScheduleAssignment {
  employeeId: string;
  scheduleId: string;
  effectiveDate: string;
  endDate?: string;
}

export interface EmployeeScheduleAssignmentResult {
  type: 'created' | 'updated';
  assignment: EmployeeSchedule;
}

export interface EmployeeScheduleAssignmentResponse {
  success: boolean;
  results: EmployeeScheduleAssignmentResult[];
  errors: Array<{
    employeeId: string;
    scheduleId?: string;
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
  scheduleType: 'weekly' | 'biweekly' | 'monthly' | 'custom';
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
