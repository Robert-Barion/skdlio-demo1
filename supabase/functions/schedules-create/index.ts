import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) {
      throw new Error('Unauthorized')
    }

    const { tenantId, name, description, scheduleType, shifts } = await req.json()

    // Validate required fields
    if (!tenantId || !name || !scheduleType) {
      throw new Error('Missing required fields: tenantId, name, and scheduleType are required')
    }

    if (!['weekly', 'biweekly', 'monthly', 'custom'].includes(scheduleType)) {
      throw new Error('Invalid schedule type. Must be one of: weekly, biweekly, monthly, custom')
    }

    // Start transaction by creating the schedule first
    const { data: schedule, error: scheduleError } = await supabaseClient
      .from(`${tenantId}.schedules`)
      .insert({
        name,
        description,
        schedule_type: scheduleType,
        created_by: user.id
      })
      .select()
      .single()

    if (scheduleError) {
      console.error('Error creating schedule:', scheduleError)
      throw new Error(`Failed to create schedule: ${scheduleError.message}`)
    }

    // Insert shifts if provided
    if (shifts && Array.isArray(shifts) && shifts.length > 0) {
      const shiftsData = shifts.map((shift: any) => ({
        schedule_id: schedule.id,
        day_of_week: shift.dayOfWeek,
        start_time: shift.startTime,
        end_time: shift.endTime,
        break_duration: shift.breakDuration || 0,
        is_working_day: shift.isWorkingDay !== false
      }))

      const { error: shiftsError } = await supabaseClient
        .from(`${tenantId}.schedule_shifts`)
        .insert(shiftsData)

      if (shiftsError) {
        console.error('Error creating shifts:', shiftsError)
        // Try to clean up the schedule if shifts fail
        await supabaseClient
          .from(`${tenantId}.schedules`)
          .delete()
          .eq('id', schedule.id)
        throw new Error(`Failed to create shifts: ${shiftsError.message}`)
      }
    }

    // Return the created schedule with shifts
    const { data: fullSchedule, error: fetchError } = await supabaseClient
      .from(`${tenantId}.schedules`)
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
      .eq('id', schedule.id)
      .single()

    if (fetchError) {
      console.error('Error fetching created schedule:', fetchError)
      throw new Error(`Failed to fetch created schedule: ${fetchError.message}`)
    }

    // Transform the response to match the expected interface
    const transformedSchedule = {
      id: fullSchedule.id,
      name: fullSchedule.name,
      description: fullSchedule.description,
      scheduleType: fullSchedule.schedule_type,
      isActive: fullSchedule.is_active,
      isDefault: fullSchedule.is_default,
      createdBy: fullSchedule.created_by,
      createdAt: fullSchedule.created_at,
      updatedAt: fullSchedule.updated_at,
      shifts: fullSchedule.schedule_shifts?.map(shift => ({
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
    }

    return new Response(
      JSON.stringify(transformedSchedule),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 201,
      }
    )
  } catch (error) {
    console.error('Error in schedules-create:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error',
        details: error.toString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
