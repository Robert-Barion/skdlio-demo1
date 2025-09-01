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
    const tenantId = searchParams.get('tenantId') || 'default-tenant'
    const search = searchParams.get('search')
    const scheduleType = searchParams.get('scheduleType')
    const isActive = searchParams.get('isActive')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    // Build the query
    let query = supabaseClient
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
      `, { count: 'exact' })

    // Apply filters
    if (search) {
      query = query.ilike('name', `%${search}%`)
    }
    if (scheduleType) {
      query = query.eq('schedule_type', scheduleType)
    }
    if (isActive !== null) {
      query = query.eq('is_active', isActive === 'true')
    }

    // Apply pagination
    const offset = (page - 1) * limit
    const { data: schedules, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false })

    if (error) throw error

    // Transform the data to match the expected interface
    const transformedSchedules = schedules?.map(schedule => ({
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
      })) || []
    })) || []

    // Get employee counts for each schedule
    const scheduleIds = transformedSchedules.map(s => s.id)
    let employeeCounts: { [key: string]: number } = {}
    
    if (scheduleIds.length > 0) {
      const { data: counts, error: countError } = await supabaseClient
        .from(`${tenantId}.employee_schedules`)
        .select('schedule_id, count')
        .in('schedule_id', scheduleIds)
        .is('end_date', null)
        .select('schedule_id')
      
      if (!countError && counts) {
        employeeCounts = counts.reduce((acc: any, curr: any) => {
          acc[curr.schedule_id] = (acc[curr.schedule_id] || 0) + 1
          return acc
        }, {})
      }
    }

    // Add employee counts to schedules
    const schedulesWithCounts = transformedSchedules.map(schedule => ({
      ...schedule,
      employeeCount: employeeCounts[schedule.id] || 0
    }))

    return new Response(
      JSON.stringify({
        schedules: schedulesWithCounts,
        pagination: {
          page,
          limit,
          total: count || 0,
          pages: Math.ceil((count || 0) / limit)
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Error in schedules-get-all:', error)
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
