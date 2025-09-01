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
    const employeeId = searchParams.get('employeeId')
    const scheduleId = searchParams.get('scheduleId')
    const effectiveDate = searchParams.get('effectiveDate')
    const activeOnly = searchParams.get('activeOnly') !== 'false'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    // Build the query
    let query = supabaseClient
      .from(`${tenantId}.employee_schedules`)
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
      `, { count: 'exact' })

    // Apply filters
    if (employeeId) {
      query = query.eq('employee_id', employeeId)
    }
    if (scheduleId) {
      query = query.eq('schedule_id', scheduleId)
    }
    if (effectiveDate) {
      query = query.eq('effective_date', effectiveDate)
    }
    if (activeOnly) {
      query = query.is('end_date', null)
    }

    // Apply pagination
    const offset = (page - 1) * limit
    const { data: assignments, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('effective_date', { ascending: false })

    if (error) throw error

    // Transform the data to match the expected interface
    const transformedAssignments = assignments?.map(assignment => ({
      id: assignment.id,
      employeeId: assignment.employee_id,
      scheduleId: assignment.schedule_id,
      effectiveDate: assignment.effective_date,
      endDate: assignment.end_date,
      createdAt: assignment.created_at,
      updatedAt: assignment.updated_at,
      employee: assignment.employees ? {
        id: assignment.employees.id,
        firstName: assignment.employees.first_name,
        lastName: assignment.employees.last_name,
        email: assignment.employees.email,
        status: assignment.employees.status
      } : null,
      schedule: assignment.schedules ? {
        id: assignment.schedules.id,
        name: assignment.schedules.name,
        description: assignment.schedules.description,
        scheduleType: assignment.schedules.schedule_type,
        isActive: assignment.schedules.is_active,
        isDefault: assignment.schedules.is_default
      } : null
    })) || []

    return new Response(
      JSON.stringify({
        assignments: transformedAssignments,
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
    console.error('Error in employee-schedules-get:', error)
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
