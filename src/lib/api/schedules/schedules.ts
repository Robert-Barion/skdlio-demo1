import type { 
  Schedule, 
  CreateScheduleData, 
  UpdateScheduleData, 
  ScheduleListResponse,
  ScheduleFilters,
  EmployeeSchedule,
  EmployeeScheduleAssignment,
  EmployeeScheduleAssignmentResponse,
  IndustryTemplate,
  IndustryTemplateListResponse,
  CreateFromTemplateData
} from '$lib/types/schedules.js';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create a custom Supabase client for the default-tenant schema
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper function to get auth token
async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabaseClient.auth.getSession();
  return session?.access_token || null;
}





// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Network error" }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

// Get all schedules with pagination and filtering
export async function getSchedules(params: ScheduleFilters = {}): Promise<ScheduleListResponse> {
  try {
    const authToken = await getAuthToken();
    if (!authToken) {
      throw new Error('User not authenticated');
    }



    // Build query
    let query = supabaseClient
      .from('schedules')
      .select(`
        *,
        schedule_shifts (
          id,
          day_of_week,
          start_time,
          end_time,
          break_duration,
          is_working_day,
          created_at,
          updated_at
        )
      `, { count: 'exact' });

    // Apply filters
    if (params.search) {
      query = query.ilike('name', `%${params.search}%`);
    }
    if (params.scheduleType) {
      query = query.eq('schedule_type', params.scheduleType);
    }
    if (params.isActive !== undefined) {
      query = query.eq('is_active', params.isActive);
    }

    // Apply pagination
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const { data: schedules, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Get employee counts for each schedule
    const schedulesWithCounts = await Promise.all(
      schedules?.map(async (schedule) => {
        const { count: employeeCount } = await supabaseClient
          .from('employee_schedules')
          .select('*', { count: 'exact', head: true })
          .eq('schedule_id', schedule.id)
          .is('end_date', null);

        return {
          id: schedule.id,
          name: schedule.name,
          description: schedule.description,
          scheduleType: schedule.schedule_type,
          isActive: schedule.is_active,
          isDefault: schedule.is_default,
          createdBy: schedule.created_by,
          createdAt: schedule.created_at,
          updatedAt: schedule.updated_at,
          shifts: schedule.schedule_shifts?.map(shift => ({
            id: shift.id,
            scheduleId: shift.schedule_id,
            dayOfWeek: shift.day_of_week,
            startTime: shift.start_time,
            endTime: shift.end_time,
            breakDuration: shift.break_duration,
            isWorkingDay: shift.is_working_day,
            createdAt: shift.created_at,
            updatedAt: shift.updated_at
          })) || [],
          employeeCount: employeeCount || 0
        };
      }) || []
    );

    return {
      schedules: schedulesWithCounts,
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit)
      }
    };
  } catch (error) {
    console.error('Error fetching schedules:', error);
    throw error;
  }
}

// Get a single schedule by ID
export async function getSchedule(id: string): Promise<Schedule> {
  try {
    const authToken = await getAuthToken();
    if (!authToken) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabaseClient
      .from('schedules')
      .select(`
        *,
        schedule_shifts (
          id,
          day_of_week,
          start_time,
          end_time,
          break_duration,
          is_working_day,
          created_at,
          updated_at
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    // Transform the data to match the expected interface
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      scheduleType: data.schedule_type,
      isActive: data.is_active,
      isDefault: data.is_default,
      createdBy: data.created_by,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      shifts: data.schedule_shifts?.map(shift => ({
        id: shift.id,
        scheduleId: shift.schedule_id,
        dayOfWeek: shift.day_of_week,
        startTime: shift.start_time,
        endTime: shift.end_time,
        breakDuration: shift.break_duration,
        isWorkingDay: shift.is_working_day,
        createdAt: shift.created_at,
        updatedAt: shift.updated_at
      })) || []
    };
  } catch (error) {
    console.error('Error fetching schedule:', error);
    throw error;
  }
}

// Create a new schedule
export async function createSchedule(data: CreateScheduleData): Promise<Schedule> {
  try {
    const authToken = await getAuthToken();
    if (!authToken) {
      throw new Error('User not authenticated');
    }

    // Create schedule
    const { data: schedule, error: scheduleError } = await supabaseClient
      .from('schedules')
      .insert({
        name: data.name,
        description: data.description,
        schedule_type: data.scheduleType,
        is_active: data.isActive,
        is_default: data.isDefault
      })
      .select()
      .single();

    if (scheduleError) throw scheduleError;

    // Create shifts if provided
    if (data.shifts && data.shifts.length > 0) {
      const shiftsData = data.shifts.map(shift => ({
        schedule_id: schedule.id,
        day_of_week: shift.dayOfWeek,
        start_time: shift.startTime,
        end_time: shift.endTime,
        break_duration: shift.breakDuration || 0,
        is_working_day: shift.isWorkingDay !== false
      }));

      const { error: shiftsError } = await supabaseClient
        .from('schedule_shifts')
        .insert(shiftsData);

      if (shiftsError) {
        // Clean up schedule if shifts fail
        await supabaseClient
          .from('schedules')
          .delete()
          .eq('id', schedule.id);
        throw shiftsError;
      }
    }

    // Return the created schedule with shifts
    return await getSchedule(schedule.id);
  } catch (error) {
    console.error('Error creating schedule:', error);
    throw error;
  }
}

// Update an existing schedule
export async function updateSchedule(id: string, data: UpdateScheduleData): Promise<Schedule> {
  try {
    const authToken = await getAuthToken();
    if (!authToken) {
      throw new Error('User not authenticated');
    }

    // Update schedule details
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.scheduleType !== undefined) updateData.schedule_type = data.scheduleType;
    if (data.isActive !== undefined) updateData.is_active = data.isActive;
    if (data.isDefault !== undefined) updateData.is_default = data.isDefault;
    updateData.updated_at = new Date().toISOString();

    const { error: updateError } = await supabaseClient
      .from('schedules')
      .update(updateData)
      .eq('id', id);

    if (updateError) throw updateError;

    // Update shifts if provided
    if (data.shifts !== undefined) {
      // Delete existing shifts
      await supabaseClient
        .from('schedule_shifts')
        .delete()
        .eq('schedule_id', id);

      // Insert new shifts if provided
      if (data.shifts.length > 0) {
        const shiftsData = data.shifts.map(shift => ({
          schedule_id: id,
          day_of_week: shift.dayOfWeek,
          start_time: shift.startTime,
          end_time: shift.endTime,
          break_duration: shift.breakDuration || 0,
          is_working_day: shift.isWorkingDay !== false
        }));

        const { error: shiftsError } = await supabaseClient
          .from('schedule_shifts')
          .insert(shiftsData);

        if (shiftsError) throw shiftsError;
      }
    }

    return await getSchedule(id);
  } catch (error) {
    console.error('Error updating schedule:', error);
    throw error;
  }
}

// Delete a schedule
export async function deleteSchedule(id: string): Promise<{ message: string }> {
  try {
    const authToken = await getAuthToken();
    if (!authToken) {
      throw new Error('User not authenticated');
    }

    // Check if schedule has active employee assignments
    const { data: employeeAssignments, error: assignmentError } = await supabaseClient
      .from('employee_schedules')
      .select('id, employee_id')
      .eq('schedule_id', id)
      .is('end_date', null);

    if (assignmentError) throw assignmentError;

    if (employeeAssignments && employeeAssignments.length > 0) {
      throw new Error(`Cannot delete schedule. It has ${employeeAssignments.length} active employee assignment(s). Please reassign employees before deleting.`);
    }

    // Check if schedule is marked as default
    const { data: schedule, error: scheduleError } = await supabaseClient
      .from('schedules')
      .select('is_default')
      .eq('id', id)
      .single();

    if (scheduleError) throw scheduleError;

    if (schedule.is_default) {
      throw new Error('Cannot delete default schedule. Please set another schedule as default first.');
    }

    // Delete the schedule (shifts will be cascade deleted)
    const { error: deleteError } = await supabaseClient
      .from('schedules')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    return { message: 'Schedule deleted successfully' };
  } catch (error) {
    console.error('Error deleting schedule:', error);
    throw error;
  }
}

// Get schedule statistics
export async function getScheduleStats(): Promise<{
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
}> {
  try {
    const authToken = await getAuthToken();
    if (!authToken) {
      throw new Error('User not authenticated');
    }

    // Get basic counts
    const { count: totalSchedules } = await supabaseClient
      .from('schedules')
      .select('*', { count: 'exact', head: true });

    const { count: activeSchedules } = await supabaseClient
      .from('schedules')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    const { count: defaultSchedules } = await supabaseClient
      .from('schedules')
      .select('*', { count: 'exact', head: true })
      .eq('is_default', true);

    // Get schedules by type
    const { data: typeCounts } = await supabaseClient
      .from('schedules')
      .select('schedule_type');

    const schedulesByType = {
      weekly: 0,
      biweekly: 0,
      monthly: 0,
      custom: 0
    };

    typeCounts?.forEach(schedule => {
      schedulesByType[schedule.schedule_type as keyof typeof schedulesByType]++;
    });

    // Get average shifts per schedule
    const { count: totalShifts } = await supabaseClient
      .from('schedule_shifts')
      .select('*', { count: 'exact', head: true });

    const averageShiftsPerSchedule = totalSchedules ? Math.round((totalShifts || 0) / totalSchedules) : 0;

    // Get total employee assignments
    const { count: totalEmployeeAssignments } = await supabaseClient
      .from('employee_schedules')
      .select('*', { count: 'exact', head: true })
      .is('end_date', null);

    return {
      totalSchedules: totalSchedules || 0,
      activeSchedules: activeSchedules || 0,
      defaultSchedules: defaultSchedules || 0,
      schedulesByType,
      averageShiftsPerSchedule,
      totalEmployeeAssignments: totalEmployeeAssignments || 0
    };
  } catch (error) {
    console.error('Error fetching schedule stats:', error);
    throw error;
  }
}

  // Employee Schedule Assignment functions
  export async function getEmployeeSchedules(params: {
    employeeId?: string;
    scheduleId?: string;
    effectiveDate?: string;
    activeOnly?: boolean;
    page?: number;
    limit?: number;
  } = {}): Promise<{ assignments: EmployeeSchedule[]; pagination: any }> {
    try {
      const authToken = await getAuthToken();
      if (!authToken) {
        throw new Error('User not authenticated');
      }

      // Build query
      let query = supabaseClient
        .from('employee_schedules')
        .select(`
          id,
          employee_id,
          schedule_id,
          effective_date,
          end_date,
          created_at,
          updated_at,
          employees (
            id,
            first_name,
            last_name,
            email,
            status
          ),
          schedules (
            id,
            name,
            description,
            schedule_type,
            is_active,
            is_default
          )
        `, { count: 'exact' });

      // Apply filters
      if (params.employeeId) {
        query = query.eq('employee_id', params.employeeId);
      }
      if (params.scheduleId) {
        query = query.eq('schedule_id', params.scheduleId);
      }
      if (params.effectiveDate) {
        query = query.eq('effective_date', params.effectiveDate);
      }
      if (params.activeOnly !== false) {
        query = query.is('end_date', null);
      }

      // Apply pagination
      const page = params.page || 1;
      const limit = params.limit || 10;
      const offset = (page - 1) * limit;

      const { data: assignments, error, count } = await query
        .range(offset, offset + limit - 1)
        .order('effective_date', { ascending: false });

      if (error) throw error;

      // Transform the data
      const transformedAssignments = assignments?.map(assignment => ({
        id: assignment.id,
        employeeId: assignment.employee_id,
        scheduleId: assignment.schedule_id,
        effectiveDate: assignment.effective_date,
        endDate: assignment.end_date,
        createdAt: assignment.created_at,
        updatedAt: assignment.updated_at,
        employee: assignment.employees && Array.isArray(assignment.employees) && assignment.employees.length > 0 ? {
          id: assignment.employees[0].id,
          firstName: assignment.employees[0].first_name,
          lastName: assignment.employees[0].last_name,
          email: assignment.employees[0].email,
          status: assignment.employees[0].status,
          role: 'USER' as const, // Default role since not in query
          createdAt: assignment.created_at, // Use assignment date as fallback
          updatedAt: assignment.updated_at
        } : null,
        schedule: assignment.schedules && Array.isArray(assignment.schedules) && assignment.schedules.length > 0 ? {
          id: assignment.schedules[0].id,
          name: assignment.schedules[0].name,
          description: assignment.schedules[0].description,
          scheduleType: assignment.schedules[0].schedule_type,
          isActive: assignment.schedules[0].is_active,
          isDefault: assignment.schedules[0].is_default,
          createdAt: assignment.created_at, // Use assignment date as fallback
          updatedAt: assignment.updated_at
        } : null
      })) || [];

      return {
        assignments: transformedAssignments,
        pagination: {
          page,
          limit,
          total: count || 0,
          pages: Math.ceil((count || 0) / limit)
        }
      };
    } catch (error) {
      console.error('Error fetching employee schedules:', error);
      throw error;
    }
  }

  export async function assignEmployeeSchedules(assignments: EmployeeScheduleAssignment[]): Promise<EmployeeScheduleAssignmentResponse> {
    try {
      const authToken = await getAuthToken();
      if (!authToken) {
        throw new Error('User not authenticated');
      }

      const results = [];
      const errors = [];

      // Process each assignment
      for (const assignment of assignments) {
        try {
          // Check if employee exists
          const { data: employee, error: employeeError } = await supabaseClient
            .from('employees')
            .select('id, first_name, last_name')
            .eq('id', assignment.employeeId)
            .single();

          if (employeeError || !employee) {
            errors.push({
              employeeId: assignment.employeeId,
              error: 'Employee not found'
            });
            continue;
          }

          // Check if schedule exists and is active
          const { data: schedule, error: scheduleError } = await supabaseClient
            .from('schedules')
            .select('id, name, is_active')
            .eq('id', assignment.scheduleId)
            .single();

          if (scheduleError || !schedule) {
            errors.push({
              employeeId: assignment.employeeId,
              scheduleId: assignment.scheduleId,
              error: 'Schedule not found'
            });
            continue;
          }

          if (!schedule.is_active) {
            errors.push({
              employeeId: assignment.employeeId,
              scheduleId: assignment.scheduleId,
              error: 'Schedule is not active'
            });
            continue;
          }

          // Check for existing active assignment on the same date
          const { data: existingAssignment, error: existingError } = await supabaseClient
            .from('employee_schedules')
            .select('id, schedule_id, effective_date')
            .eq('employee_id', assignment.employeeId)
            .eq('effective_date', assignment.effectiveDate)
            .is('end_date', null)
            .single();

          if (existingAssignment) {
            // Update existing assignment
            const { data: updatedAssignment, error: updateError } = await supabaseClient
              .from('employee_schedules')
              .update({
                schedule_id: assignment.scheduleId,
                updated_at: new Date().toISOString()
              })
              .eq('id', existingAssignment.id)
              .select(`
                id,
                employee_id,
                schedule_id,
                effective_date,
                end_date,
                created_at,
                updated_at,
                employees (first_name, last_name),
                schedules (name, schedule_type)
              `)
              .single();

            if (updateError) {
              errors.push({
                employeeId: assignment.employeeId,
                scheduleId: assignment.scheduleId,
                error: `Failed to update assignment: ${updateError.message}`
              });
              continue;
            }

            results.push({
              type: 'updated',
              assignment: {
                id: updatedAssignment.id,
                employeeId: updatedAssignment.employee_id,
                scheduleId: updatedAssignment.schedule_id,
                effectiveDate: updatedAssignment.effective_date,
                endDate: updatedAssignment.end_date,
                createdAt: updatedAssignment.created_at,
                updatedAt: updatedAssignment.updated_at,
                employee: updatedAssignment.employees,
                schedule: updatedAssignment.schedules
              }
            });
          } else {
            // Create new assignment
            const { data: newAssignment, error: createError } = await supabaseClient
              .from('employee_schedules')
              .insert({
                employee_id: assignment.employeeId,
                schedule_id: assignment.scheduleId,
                effective_date: assignment.effectiveDate,
                end_date: assignment.endDate || null
              })
              .select(`
                id,
                employee_id,
                schedule_id,
                effective_date,
                end_date,
                created_at,
                updated_at,
                employees (first_name, last_name),
                schedules (name, schedule_type)
              `)
              .single();

            if (createError) {
              errors.push({
                employeeId: assignment.employeeId,
                scheduleId: assignment.scheduleId,
                error: `Failed to create assignment: ${createError.message}`
              });
              continue;
            }

            results.push({
              type: 'created',
              assignment: {
                id: newAssignment.id,
                employeeId: newAssignment.employee_id,
                scheduleId: newAssignment.schedule_id,
                effectiveDate: newAssignment.effective_date,
                endDate: newAssignment.end_date,
                createdAt: newAssignment.created_at,
                updatedAt: newAssignment.updated_at,
                employee: newAssignment.employees,
                schedule: newAssignment.schedules
              }
            });
          }
        } catch (assignmentError) {
          errors.push({
            employeeId: assignment.employeeId,
            scheduleId: assignment.scheduleId,
            error: assignmentError.message
          });
        }
      }

      return {
        success: errors.length === 0,
        results,
        errors,
        summary: {
          total: assignments.length,
          successful: results.length,
          failed: errors.length
        }
      };
    } catch (error) {
      console.error('Error assigning employee schedules:', error);
      throw error;
    }
  }

  // Industry Template functions
  export async function getIndustryTemplates(): Promise<IndustryTemplateListResponse> {
    try {
      const authToken = await getAuthToken();
      if (!authToken) {
        throw new Error('User not authenticated');
      }

      // Return hardcoded templates for now
      const templates = [
        {
          id: 'retail',
          name: 'Retail Standard',
          description: 'Standard retail schedule with weekend coverage',
          scheduleType: 'weekly' as const,
          shiftCount: 7,
          workingDays: 7
        },
        {
          id: 'hospitality',
          name: 'Hospitality Shift',
          description: 'Hospitality schedule with split shifts and weekend work',
          scheduleType: 'weekly' as const,
          shiftCount: 12,
          workingDays: 7
        },
        {
          id: 'healthcare',
          name: 'Healthcare 12-Hour',
          description: 'Healthcare schedule with 12-hour shifts and rotating weekends',
          scheduleType: 'biweekly' as const,
          shiftCount: 7,
          workingDays: 7
        },
        {
          id: 'manufacturing',
          name: 'Manufacturing 8-Hour',
          description: 'Manufacturing schedule with 8-hour shifts Monday to Friday',
          scheduleType: 'weekly' as const,
          shiftCount: 7,
          workingDays: 5
        },
        {
          id: 'office',
          name: 'Office 9-5',
          description: 'Standard office hours Monday to Friday',
          scheduleType: 'weekly' as const,
          shiftCount: 7,
          workingDays: 5
        }
      ];

      return { templates };
    } catch (error) {
      console.error('Error fetching industry templates:', error);
      throw error;
    }
  }

  export async function createScheduleFromTemplate(data: CreateFromTemplateData): Promise<Schedule> {
    try {
      const authToken = await getAuthToken();
      if (!authToken) {
        throw new Error('User not authenticated');
      }

      // Define template shifts
      const templateShifts = {
        retail: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 5, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 6, startTime: '10:00', endTime: '18:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 0, startTime: '11:00', endTime: '17:00', breakDuration: 30, isWorkingDay: true }
        ],
        office: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 5, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true },
          { dayOfWeek: 6, startTime: '00:00', endTime: '00:00', breakDuration: 0, isWorkingDay: false },
          { dayOfWeek: 0, startTime: '00:00', endTime: '00:00', breakDuration: 0, isWorkingDay: false }
        ]
      };

      const shifts = templateShifts[data.templateId as keyof typeof templateShifts] || templateShifts.office;

      // Create schedule using the existing createSchedule function
      return await createSchedule({
        name: data.customName || `Schedule from ${data.templateId} template`,
        description: data.customDescription || `Created from ${data.templateId} template`,
        scheduleType: 'weekly',
        isActive: true,
        isDefault: false,
        shifts
      });
    } catch (error) {
      console.error('Error creating schedule from template:', error);
      throw error;
    }
  }
