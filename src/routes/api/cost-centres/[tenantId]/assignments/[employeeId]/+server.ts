import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId, employeeId } = params;
    
    if (!tenantId || !employeeId) {
      return json(
        { success: false, error: 'Tenant ID and Employee ID are required' },
        { status: 400 }
      );
    }

    // Fetch employee location assignments
    const { data: locationAssignments, error: locationError } = await supabaseAdmin
      .from(`${tenantId}.employee_locations`)
      .select(`
        id,
        employee_id,
        location_id,
        created_at,
        locations (
          id,
          code,
          name,
          description,
          is_active
        )
      `)
      .eq('employee_id', employeeId);

    if (locationError) {
      console.error('Error fetching location assignments:', locationError);
      return json(
        { success: false, error: 'Failed to fetch location assignments' },
        { status: 500 }
      );
    }

    // Fetch employee role assignments
    const { data: roleAssignments, error: roleError } = await supabaseAdmin
      .from(`${tenantId}.employee_roles`)
      .select(`
        id,
        employee_id,
        role_id,
        created_at,
        roles (
          id,
          code,
          name,
          description,
          hourly_rate,
          is_active
        )
      `)
      .eq('employee_id', employeeId);

    if (roleError) {
      console.error('Error fetching role assignments:', roleError);
      return json(
        { success: false, error: 'Failed to fetch role assignments' },
        { status: 500 }
      );
    }

    // Transform the data to match the expected interface
    const locations = locationAssignments?.map(assignment => ({
      id: assignment.id,
      employeeId: assignment.employee_id,
      locationId: assignment.location_id,
      location: assignment.locations,
      createdAt: assignment.created_at
    })) || [];

    const roles = roleAssignments?.map(assignment => ({
      id: assignment.id,
      employeeId: assignment.employee_id,
      roleId: assignment.role_id,
      role: assignment.roles,
      createdAt: assignment.created_at
    })) || [];

    return json({
      locations,
      roles
    });
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/assignments/[employeeId]:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
