import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { CostCentreAssignmentData } from '$lib/types/cost-centres.js';

export const POST: RequestHandler = async ({ params, request }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const body: CostCentreAssignmentData = await request.json();
    
    // Validate required fields
    if (!body.employeeId) {
      return json(
        { success: false, error: 'Employee ID is required' },
        { status: 400 }
      );
    }

    // Validate that employee exists
    const { data: employee, error: employeeError } = await supabaseAdmin
      .from('employees')
      .select('id')
      .eq('id', body.employeeId)
      .single();

    if (employeeError || !employee) {
      return json(
        { success: false, error: 'Employee not found' },
        { status: 404 }
      );
    }

    // Validate location IDs if provided
    if (body.locationIds && body.locationIds.length > 0) {
      const { data: locations, error: locationError } = await supabaseAdmin
        .from('locations')
        .select('id')
        .in('id', body.locationIds);

      if (locationError) {
        console.error('Error validating locations:', locationError);
        return json(
          { success: false, error: 'Failed to validate locations' },
          { status: 500 }
        );
      }

      if (locations.length !== body.locationIds.length) {
        return json(
          { success: false, error: 'One or more locations not found' },
          { status: 400 }
        );
      }
    }

    // Validate role IDs if provided
    if (body.roleIds && body.roleIds.length > 0) {
      const { data: roles, error: roleError } = await supabaseAdmin
        .from('roles')
        .select('id')
        .in('id', body.roleIds);

      if (roleError) {
        console.error('Error validating roles:', roleError);
        return json(
          { success: false, error: 'Failed to validate roles' },
          { status: 500 }
        );
      }

      if (roles.length !== body.roleIds.length) {
        return json(
          { success: false, error: 'One or more roles not found' },
          { status: 400 }
        );
      }
    }

    // Start a transaction to update assignments
    const { error: transactionError } = await supabaseAdmin.rpc('update_employee_assignments', {
      p_tenant_schema: tenantId,
      p_employee_id: body.employeeId,
      p_location_ids: body.locationIds || [],
      p_role_ids: body.roleIds || []
    });

    if (transactionError) {
      console.error('Error updating employee assignments:', transactionError);
      return json(
        { success: false, error: 'Failed to update employee assignments' },
        { status: 500 }
      );
    }

    return json({ success: true });
  } catch (error) {
    console.error('Unexpected error in POST /api/cost-centres/[tenantId]/assignments:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
