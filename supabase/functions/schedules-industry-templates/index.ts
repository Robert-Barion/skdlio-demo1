import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Pre-defined industry templates
const INDUSTRY_TEMPLATES = {
  'retail': {
    name: 'Retail Standard',
    description: 'Standard retail schedule with weekend coverage',
    scheduleType: 'weekly' as const,
    shifts: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Monday
      { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Tuesday
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Wednesday
      { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Thursday
      { dayOfWeek: 5, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Friday
      { dayOfWeek: 6, startTime: '10:00', endTime: '18:00', breakDuration: 60, isWorkingDay: true }, // Saturday
      { dayOfWeek: 0, startTime: '11:00', endTime: '17:00', breakDuration: 30, isWorkingDay: true }, // Sunday
    ]
  },
  'hospitality': {
    name: 'Hospitality Shift',
    description: 'Hospitality schedule with split shifts and weekend work',
    scheduleType: 'weekly' as const,
    shifts: [
      { dayOfWeek: 1, startTime: '06:00', endTime: '14:00', breakDuration: 30, isWorkingDay: true }, // Monday AM
      { dayOfWeek: 1, startTime: '14:00', endTime: '22:00', breakDuration: 30, isWorkingDay: true }, // Monday PM
      { dayOfWeek: 2, startTime: '06:00', endTime: '14:00', breakDuration: 30, isWorkingDay: true }, // Tuesday AM
      { dayOfWeek: 2, startTime: '14:00', endTime: '22:00', breakDuration: 30, isWorkingDay: true }, // Tuesday PM
      { dayOfWeek: 3, startTime: '06:00', endTime: '14:00', breakDuration: 30, isWorkingDay: true }, // Wednesday AM
      { dayOfWeek: 3, startTime: '14:00', endTime: '22:00', breakDuration: 30, isWorkingDay: true }, // Wednesday PM
      { dayOfWeek: 4, startTime: '06:00', endTime: '14:00', breakDuration: 30, isWorkingDay: true }, // Thursday AM
      { dayOfWeek: 4, startTime: '14:00', endTime: '22:00', breakDuration: 30, isWorkingDay: true }, // Thursday PM
      { dayOfWeek: 5, startTime: '06:00', endTime: '14:00', breakDuration: 30, isWorkingDay: true }, // Friday AM
      { dayOfWeek: 5, startTime: '14:00', endTime: '22:00', breakDuration: 30, isWorkingDay: true }, // Friday PM
      { dayOfWeek: 6, startTime: '08:00', endTime: '16:00', breakDuration: 30, isWorkingDay: true }, // Saturday
      { dayOfWeek: 0, startTime: '08:00', endTime: '16:00', breakDuration: 30, isWorkingDay: true }, // Sunday
    ]
  },
  'healthcare': {
    name: 'Healthcare 12-Hour',
    description: 'Healthcare schedule with 12-hour shifts and rotating weekends',
    scheduleType: 'biweekly' as const,
    shifts: [
      { dayOfWeek: 1, startTime: '07:00', endTime: '19:00', breakDuration: 60, isWorkingDay: true }, // Monday
      { dayOfWeek: 2, startTime: '07:00', endTime: '19:00', breakDuration: 60, isWorkingDay: true }, // Tuesday
      { dayOfWeek: 3, startTime: '07:00', endTime: '19:00', breakDuration: 60, isWorkingDay: true }, // Wednesday
      { dayOfWeek: 4, startTime: '07:00', endTime: '19:00', breakDuration: 60, isWorkingDay: true }, // Thursday
      { dayOfWeek: 5, startTime: '07:00', endTime: '19:00', breakDuration: 60, isWorkingDay: true }, // Friday
      { dayOfWeek: 6, startTime: '07:00', endTime: '19:00', breakDuration: 60, isWorkingDay: true }, // Saturday
      { dayOfWeek: 0, startTime: '07:00', endTime: '19:00', breakDuration: 60, isWorkingDay: true }, // Sunday
    ]
  },
  'manufacturing': {
    name: 'Manufacturing 8-Hour',
    description: 'Manufacturing schedule with 8-hour shifts Monday to Friday',
    scheduleType: 'weekly' as const,
    shifts: [
      { dayOfWeek: 1, startTime: '08:00', endTime: '16:00', breakDuration: 45, isWorkingDay: true }, // Monday
      { dayOfWeek: 2, startTime: '08:00', endTime: '16:00', breakDuration: 45, isWorkingDay: true }, // Tuesday
      { dayOfWeek: 3, startTime: '08:00', endTime: '16:00', breakDuration: 45, isWorkingDay: true }, // Wednesday
      { dayOfWeek: 4, startTime: '08:00', endTime: '16:00', breakDuration: 45, isWorkingDay: true }, // Thursday
      { dayOfWeek: 5, startTime: '08:00', endTime: '16:00', breakDuration: 45, isWorkingDay: true }, // Friday
      { dayOfWeek: 6, startTime: '00:00', endTime: '00:00', breakDuration: 0, isWorkingDay: false }, // Saturday
      { dayOfWeek: 0, startTime: '00:00', endTime: '00:00', breakDuration: 0, isWorkingDay: false }, // Sunday
    ]
  },
  'office': {
    name: 'Office 9-5',
    description: 'Standard office hours Monday to Friday',
    scheduleType: 'weekly' as const,
    shifts: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Monday
      { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Tuesday
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Wednesday
      { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Thursday
      { dayOfWeek: 5, startTime: '09:00', endTime: '17:00', breakDuration: 60, isWorkingDay: true }, // Friday
      { dayOfWeek: 6, startTime: '00:00', endTime: '00:00', breakDuration: 0, isWorkingDay: false }, // Saturday
      { dayOfWeek: 0, startTime: '00:00', endTime: '00:00', breakDuration: 0, isWorkingDay: false }, // Sunday
    ]
  }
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
    const action = searchParams.get('action') || 'list'

    if (action === 'list') {
      // Return list of available templates
      const templates = Object.entries(INDUSTRY_TEMPLATES).map(([key, template]) => ({
        id: key,
        name: template.name,
        description: template.description,
        scheduleType: template.scheduleType,
        shiftCount: template.shifts.length,
        workingDays: template.shifts.filter(shift => shift.isWorkingDay).length
      }))

      return new Response(
        JSON.stringify({ templates }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    if (action === 'create') {
      const { tenantId, templateId, customName, customDescription } = await req.json()

      if (!tenantId || !templateId) {
        throw new Error('Tenant ID and template ID are required')
      }

      const template = INDUSTRY_TEMPLATES[templateId as keyof typeof INDUSTRY_TEMPLATES]
      if (!template) {
        throw new Error('Invalid template ID')
      }

      // Create schedule from template
      const { data: schedule, error: scheduleError } = await supabaseClient
        .from(`${tenantId}.schedules`)
        .insert({
          name: customName || template.name,
          description: customDescription || template.description,
          schedule_type: template.scheduleType,
          created_by: user.id
        })
        .select()
        .single()

      if (scheduleError) {
        console.error('Error creating schedule from template:', scheduleError)
        throw new Error(`Failed to create schedule: ${scheduleError.message}`)
      }

      // Create shifts from template
      const shiftsData = template.shifts.map(shift => ({
        schedule_id: schedule.id,
        day_of_week: shift.dayOfWeek,
        start_time: shift.startTime,
        end_time: shift.endTime,
        break_duration: shift.breakDuration,
        is_working_day: shift.isWorkingDay
      }))

      const { error: shiftsError } = await supabaseClient
        .from(`${tenantId}.schedule_shifts`)
        .insert(shiftsData)

      if (shiftsError) {
        console.error('Error creating shifts from template:', shiftsError)
        // Clean up the schedule if shifts fail
        await supabaseClient
          .from(`${tenantId}.schedules`)
          .delete()
          .eq('id', schedule.id)
        throw new Error(`Failed to create shifts: ${shiftsError.message}`)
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

      // Transform the response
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
    }

    throw new Error('Invalid action. Use "list" or "create"')
  } catch (error) {
    console.error('Error in schedules-industry-templates:', error)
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
