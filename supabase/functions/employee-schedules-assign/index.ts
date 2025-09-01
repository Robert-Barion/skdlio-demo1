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

    const { tenantId, assignments } = await req.json()

    // Validate required fields
    if (!tenantId) {
      throw new Error('Tenant ID is required')
    }

    if (!assignments || !Array.isArray(assignments) || assignments.length === 0) {
      throw new Error('At least one assignment is required')
    }

    // Validate assignment data
    for (const assignment of assignments) {
      if (!assignment.employeeId || !assignment.scheduleId || !assignment.effectiveDate) {
        throw new Error('Each assignment must have employeeId, scheduleId, and effectiveDate')
      }
    }

    const results = []
    const errors = []

    // Process each assignment
    for (const assignment of assignments) {
      try {
        // Check if employee exists
        const { data: employee, error: employeeError } = await supabaseClient
          .from(`${tenantId}.employees`)
          .select('id, first_name, last_name')
          .eq('id', assignment.employeeId)
          .single()

        if (employeeError || !employee) {
          errors.push({
            employeeId: assignment.employeeId,
            error: 'Employee not found'
          })
          continue
        }

        // Check if schedule exists and is active
        const { data: schedule, error: scheduleError } = await supabaseClient
          .from(`${tenantId}.schedules`)
          .select('id, name, is_active')
          .eq('id', assignment.scheduleId)
          .single()

        if (scheduleError || !schedule) {
          errors.push({
            employeeId: assignment.employeeId,
            scheduleId: assignment.scheduleId,
            error: 'Schedule not found'
          })
          continue
        }

        if (!schedule.is_active) {
          errors.push({
            employeeId: assignment.employeeId,
            scheduleId: assignment.scheduleId,
            error: 'Schedule is not active'
          })
          continue
        }

        // Check for existing active assignment on the same date
        const { data: existingAssignment, error: existingError } = await supabaseClient
          .from(`${tenantId}.employee_schedules`)
          .select('id, schedule_id, effective_date')
          .eq('employee_id', assignment.employeeId)
          .eq('effective_date', assignment.effectiveDate)
          .is('end_date', null)
          .single()

        if (existingAssignment) {
          // Update existing assignment
          const { data: updatedAssignment, error: updateError } = await supabaseClient
            .from(`${tenantId}.employee_schedules`)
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
            .single()

          if (updateError) {
            errors.push({
              employeeId: assignment.employeeId,
              scheduleId: assignment.scheduleId,
              error: `Failed to update assignment: ${updateError.message}`
            })
            continue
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
          })
        } else {
          // Create new assignment
          const { data: newAssignment, error: createError } = await supabaseClient
            .from(`${tenantId}.employee_schedules`)
            .insert({
              employee_id: assignment.employeeId,
              schedule_id: assignment.scheduleId,
              effective_date: assignment.effectiveDate,
              end_date: assignment.endDate || null,
              created_by: user.id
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
            .single()

          if (createError) {
            errors.push({
              employeeId: assignment.employeeId,
              scheduleId: assignment.scheduleId,
              error: `Failed to create assignment: ${createError.message}`
            })
            continue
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
          })
        }
      } catch (assignmentError) {
        errors.push({
          employeeId: assignment.employeeId,
          scheduleId: assignment.scheduleId,
          error: assignmentError.message
        })
      }
    }

    return new Response(
      JSON.stringify({
        success: errors.length === 0,
        results,
        errors,
        summary: {
          total: assignments.length,
          successful: results.length,
          failed: errors.length
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: errors.length === 0 ? 200 : 207, // 207 Multi-Status for partial success
      }
    )
  } catch (error) {
    console.error('Error in employee-schedules-assign:', error)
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
