import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { supabase } from '$lib/supabase/client.js';

describe('Schedules Database', () => {
  const testTenantId = 'default-tenant';
  
  beforeEach(async () => {
    // Clean up any existing test data
    await supabase
      .from(`${testTenantId}.schedule_shifts`)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all except non-existent ID
    
    await supabase
      .from(`${testTenantId}.schedules`)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all except non-existent ID
  });

  afterEach(async () => {
    // Clean up after each test
    await supabase
      .from(`${testTenantId}.schedule_shifts`)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    
    await supabase
      .from(`${testTenantId}.schedules`)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
  });

  it('should create a new schedule', async () => {
    const scheduleData = {
      name: 'Test Schedule',
      description: 'Test description',
      schedule_type: 'weekly' as const,
      is_active: true,
      is_default: false
    };

    const { data: schedule, error } = await supabase
      .from(`${testTenantId}.schedules`)
      .insert(scheduleData)
      .select()
      .single();

    expect(error).toBeNull();
    expect(schedule).toBeDefined();
    expect(schedule.name).toBe('Test Schedule');
    expect(schedule.schedule_type).toBe('weekly');
    expect(schedule.is_active).toBe(true);
    expect(schedule.is_default).toBe(false);
  });

  it('should retrieve schedules with pagination', async () => {
    // Create test schedules
    const schedulesData = [
      { name: 'Schedule 1', schedule_type: 'weekly' as const },
      { name: 'Schedule 2', schedule_type: 'biweekly' as const },
      { name: 'Schedule 3', schedule_type: 'monthly' as const }
    ];

    for (const scheduleData of schedulesData) {
      await supabase
        .from(`${testTenantId}.schedules`)
        .insert(scheduleData);
    }

    const { data: schedules, error, count } = await supabase
      .from(`${testTenantId}.schedules`)
      .select('*', { count: 'exact' })
      .range(0, 1)
      .order('created_at', { ascending: false });

    expect(error).toBeNull();
    expect(schedules).toHaveLength(2);
    expect(count).toBe(3);
  });

  it('should create schedule with shifts', async () => {
    // Create schedule first
    const { data: schedule, error: scheduleError } = await supabase
      .from(`${testTenantId}.schedules`)
      .insert({
        name: 'Test Schedule with Shifts',
        schedule_type: 'weekly'
      })
      .select()
      .single();

    expect(scheduleError).toBeNull();
    expect(schedule).toBeDefined();

    // Create shifts for the schedule
    const shiftsData = [
      {
        schedule_id: schedule.id,
        day_of_week: 1, // Monday
        start_time: '09:00',
        end_time: '17:00',
        break_duration: 60,
        is_working_day: true
      },
      {
        schedule_id: schedule.id,
        day_of_week: 2, // Tuesday
        start_time: '09:00',
        end_time: '17:00',
        break_duration: 60,
        is_working_day: true
      }
    ];

    const { data: shifts, error: shiftsError } = await supabase
      .from(`${testTenantId}.schedule_shifts`)
      .insert(shiftsData)
      .select();

    expect(shiftsError).toBeNull();
    expect(shifts).toHaveLength(2);
    expect(shifts[0].day_of_week).toBe(1);
    expect(shifts[0].start_time).toBe('09:00');
    expect(shifts[0].end_time).toBe('17:00');
  });

  it('should validate schedule type constraints', async () => {
    const { data, error } = await supabase
      .from(`${testTenantId}.schedules`)
      .insert({
        name: 'Invalid Schedule',
        schedule_type: 'invalid_type' // This should fail
      })
      .select();

    expect(error).toBeDefined();
    expect(error?.message).toContain('check constraint');
  });

  it('should validate shift time constraints', async () => {
    // Create a schedule first
    const { data: schedule } = await supabase
      .from(`${testTenantId}.schedules`)
      .insert({
        name: 'Test Schedule',
        schedule_type: 'weekly'
      })
      .select()
      .single();

    // Try to create a shift with invalid time range
    const { data, error } = await supabase
      .from(`${testTenantId}.schedule_shifts`)
      .insert({
        schedule_id: schedule.id,
        day_of_week: 1,
        start_time: '17:00', // End time before start time
        end_time: '09:00',
        is_working_day: true
      })
      .select();

    expect(error).toBeDefined();
    expect(error?.message).toContain('check constraint');
  });

  it('should cascade delete shifts when schedule is deleted', async () => {
    // Create schedule with shifts
    const { data: schedule } = await supabase
      .from(`${testTenantId}.schedules`)
      .insert({
        name: 'Test Schedule for Cascade',
        schedule_type: 'weekly'
      })
      .select()
      .single();

    await supabase
      .from(`${testTenantId}.schedule_shifts`)
      .insert({
        schedule_id: schedule.id,
        day_of_week: 1,
        start_time: '09:00',
        end_time: '17:00',
        is_working_day: true
      });

    // Verify shift exists
    const { data: shiftsBefore } = await supabase
      .from(`${testTenantId}.schedule_shifts`)
      .select()
      .eq('schedule_id', schedule.id);

    expect(shiftsBefore).toHaveLength(1);

    // Delete the schedule
    await supabase
      .from(`${testTenantId}.schedules`)
      .delete()
      .eq('id', schedule.id);

    // Verify shifts are also deleted
    const { data: shiftsAfter } = await supabase
      .from(`${testTenantId}.schedule_shifts`)
      .select()
      .eq('schedule_id', schedule.id);

    expect(shiftsAfter).toHaveLength(0);
  });

  it('should enforce unique employee effective date constraint', async () => {
    // Create a schedule and employee first
    const { data: schedule } = await supabase
      .from(`${testTenantId}.schedules`)
      .insert({
        name: 'Test Schedule',
        schedule_type: 'weekly'
      })
      .select()
      .single();

    const { data: employee } = await supabase
      .from(`${testTenantId}.employees`)
      .insert({
        first_name: 'Test',
        last_name: 'Employee',
        email: 'test@example.com'
      })
      .select()
      .single();

    // Create first assignment
    const { data: assignment1, error: error1 } = await supabase
      .from(`${testTenantId}.employee_schedules`)
      .insert({
        employee_id: employee.id,
        schedule_id: schedule.id,
        effective_date: '2024-01-01'
      })
      .select();

    expect(error1).toBeNull();
    expect(assignment1).toBeDefined();

    // Try to create second assignment with same effective date
    const { data: assignment2, error: error2 } = await supabase
      .from(`${testTenantId}.employee_schedules`)
      .insert({
        employee_id: employee.id,
        schedule_id: schedule.id,
        effective_date: '2024-01-01' // Same date
      })
      .select();

    expect(error2).toBeDefined();
    expect(error2?.message).toContain('duplicate key');
  });
});
