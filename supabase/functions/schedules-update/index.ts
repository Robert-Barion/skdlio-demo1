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

    const { searchParams } = new URL(req.url)
    const scheduleId = searchParams.get('id')
    
    if (!scheduleId) {
      throw new Error('Schedule ID is required')
    }

    const { tenantId, name, description, scheduleType, isActive, isDefault, shifts } = await req.json()

    // Validate required fields
    if (!tenantId) {
      throw new Error('Tenant ID is required')
    }

    if (scheduleType && !['weekly', 'biweekly', 'monthly', 'custom'].includes(scheduleType)) {
      throw new Error('Invalid schedule type. Must be one of: weekly, biweekly, monthly, custom')
    }

    // Check if schedule exists and user has permission to update it
    const { data: existingSchedule, error: fetchError } = await supabaseClient
      .from(`${tenantId}.schedules`)
      .select('*')
      .eq('id', scheduleId)
      .single()

    if (fetchError || !existingSchedule) {
      throw new Error('Schedule not found')
    }

    // Update schedule details
    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description
    if (scheduleType !== undefined) updateData.schedule_type = scheduleType
    if (isActive !== undefined) updateData.is_active = isActive
    if (isDefault !== undefined) updateData.is_default = isDefault
    updateData.updated_at = new Date().toISOString()

    const { data: updatedSchedule, error: updateError } = await supabaseClient
      .from(`${tenantId}.schedules`)
      .update(updateData)
      .eq('id', scheduleId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating schedule:', updateError)
      throw new Error(`Failed to update schedule: ${updateError.message}`)
    }

    // Update shifts if provided
    if (shifts !== undefined) {
      // Delete existing shifts
      const { error: deleteError } = await supabaseClient
        .from(`${tenantId}.schedule_shifts`)
        .delete()
        .eq('schedule_id', scheduleId)

      if (deleteError) {
        console.error('Error deleting existing shifts:', deleteError)
        throw new Error(`Failed to delete existing shifts: ${deleteError.message}`)
      }

      // Insert new shifts if provided
      if (Array.isArray(shifts) && shifts.length > 0) {
        const shiftsData = shifts.map((shift: any) => ({
          schedule_id: scheduleId,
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
          console.error('Error creating new shifts:', shiftsError)
          throw new Error(`Failed to create new shifts: ${shiftsError.message}`)
        }
      }
    }

    // Return the updated schedule with shifts
    const { data: fullSchedule, error: fetchUpdatedError } = await supabaseClient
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
      .eq('id', scheduleId)
      .single()

    if (fetchUpdatedError) {
      console.error('Error fetching updated schedule:', fetchUpdatedError)
      throw new Error(`Failed to fetch updated schedule: ${fetchUpdatedError.message}`)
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
        status: 200,
      }
    )
  } catch (error) {
    console.error('Error in schedules-update:', error)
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
