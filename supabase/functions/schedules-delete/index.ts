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
    const tenantId = searchParams.get('tenantId')
    
    if (!scheduleId) {
      throw new Error('Schedule ID is required')
    }

    if (!tenantId) {
      throw new Error('Tenant ID is required')
    }

    // Check if schedule exists and user has permission to delete it
    const { data: existingSchedule, error: fetchError } = await supabaseClient
      .from(`${tenantId}.schedules`)
      .select('*')
      .eq('id', scheduleId)
      .single()

    if (fetchError || !existingSchedule) {
      throw new Error('Schedule not found')
    }

    // Check if schedule has active employee assignments
    const { data: employeeAssignments, error: assignmentError } = await supabaseClient
      .from(`${tenantId}.employee_schedules`)
      .select('id, employee_id')
      .eq('schedule_id', scheduleId)
      .is('end_date', null)

    if (assignmentError) {
      console.error('Error checking employee assignments:', assignmentError)
      throw new Error(`Failed to check employee assignments: ${assignmentError.message}`)
    }

    if (employeeAssignments && employeeAssignments.length > 0) {
      throw new Error(`Cannot delete schedule. It has ${employeeAssignments.length} active employee assignment(s). Please reassign employees before deleting.`)
    }

    // Check if schedule is marked as default
    if (existingSchedule.is_default) {
      throw new Error('Cannot delete default schedule. Please set another schedule as default first.')
    }

    // Delete the schedule (shifts will be cascade deleted)
    const { error: deleteError } = await supabaseClient
      .from(`${tenantId}.schedules`)
      .delete()
      .eq('id', scheduleId)

    if (deleteError) {
      console.error('Error deleting schedule:', deleteError)
      throw new Error(`Failed to delete schedule: ${deleteError.message}`)
    }

    return new Response(
      JSON.stringify({ 
        message: 'Schedule deleted successfully',
        deletedSchedule: {
          id: scheduleId,
          name: existingSchedule.name
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Error in schedules-delete:', error)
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
