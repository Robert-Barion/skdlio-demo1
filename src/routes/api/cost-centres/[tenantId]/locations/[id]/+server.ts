import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { UpdateLocationData } from '$lib/types/cost-centres.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId, id } = params;
    
    if (!tenantId || !id) {
      return json(
        { success: false, error: 'Tenant ID and Location ID are required' },
        { status: 400 }
      );
    }

    const { data: location, error } = await supabaseAdmin
      .from('locations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Location not found' },
          { status: 404 }
        );
      }
      console.error('Error fetching location:', error);
      return json(
        { success: false, error: 'Failed to fetch location' },
        { status: 500 }
      );
    }

    // Transform the response to match the expected interface
    const transformedLocation = {
      id: location.id,
      code: location.code,
      name: location.name,
      description: location.description,
      isActive: location.is_active,
      createdAt: location.created_at,
      updatedAt: location.updated_at
    };

    return json(transformedLocation);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/locations/[id]:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};

export const PUT: RequestHandler = async ({ params, request }) => {
  try {
    const { tenantId, id } = params;
    
    if (!tenantId || !id) {
      return json(
        { success: false, error: 'Tenant ID and Location ID are required' },
        { status: 400 }
      );
    }

    const body: UpdateLocationData = await request.json();
    
    // Validate code format if provided
    if (body.code) {
      const codeRegex = /^[A-Z_]+$/;
      if (!codeRegex.test(body.code)) {
        return json(
          { success: false, error: 'Code must contain only uppercase letters and underscores' },
          { status: 400 }
        );
      }
    }

    const { data: location, error } = await supabaseAdmin
      .from('locations')
      .update({
        ...(body.code && { code: body.code }),
        ...(body.name && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.isActive !== undefined && { is_active: body.isActive })
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Location not found' },
          { status: 404 }
        );
      }
      if (error.code === '23505') { // Unique constraint violation
        return json(
          { success: false, error: 'Location code already exists' },
          { status: 409 }
        );
      }
      console.error('Error updating location:', error);
      return json(
        { success: false, error: 'Failed to update location' },
        { status: 500 }
      );
    }

    // Transform the response to match the expected interface
    const transformedLocation = {
      id: location.id,
      code: location.code,
      name: location.name,
      description: location.description,
      isActive: location.is_active,
      createdAt: location.created_at,
      updatedAt: location.updated_at
    };

    return json(transformedLocation);
  } catch (error) {
    console.error('Unexpected error in PUT /api/cost-centres/[tenantId]/locations/[id]:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};

export const DELETE: RequestHandler = async ({ params }) => {
  try {
    const { tenantId, id } = params;
    
    if (!tenantId || !id) {
      return json(
        { success: false, error: 'Tenant ID and Location ID are required' },
        { status: 400 }
      );
    }

    // Check if location is assigned to any employees
    const { data: assignments, error: assignmentError } = await supabaseAdmin
      .from('employee_locations')
      .select('id')
      .eq('location_id', id)
      .limit(1);

    if (assignmentError) {
      console.error('Error checking location assignments:', assignmentError);
      return json(
        { success: false, error: 'Failed to check location assignments' },
        { status: 500 }
      );
    }

    if (assignments && assignments.length > 0) {
      return json(
        { success: false, error: 'Cannot delete location that is assigned to employees' },
        { status: 409 }
      );
    }

    // Check if location is used in any budgets
    const { data: budgets, error: budgetError } = await supabaseAdmin
      .from('cost_centre_budgets')
      .select('id')
      .eq('location_id', id)
      .limit(1);

    if (budgetError) {
      console.error('Error checking location budgets:', budgetError);
      return json(
        { success: false, error: 'Failed to check location budgets' },
        { status: 500 }
      );
    }

    if (budgets && budgets.length > 0) {
      return json(
        { success: false, error: 'Cannot delete location that is used in budgets' },
        { status: 409 }
      );
    }

    const { error } = await supabaseAdmin
      .from('locations')
      .delete()
      .eq('id', id);

    if (error) {
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Location not found' },
          { status: 404 }
        );
      }
      console.error('Error deleting location:', error);
      return json(
        { success: false, error: 'Failed to delete location' },
        { status: 500 }
      );
    }

    return json({ success: true });
  } catch (error) {
    console.error('Unexpected error in DELETE /api/cost-centres/[tenantId]/locations/[id]:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
