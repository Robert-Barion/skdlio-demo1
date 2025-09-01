import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { UpdateRoleData } from '$lib/types/cost-centres.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId, id } = params;
    
    if (!tenantId || !id) {
      return json(
        { success: false, error: 'Tenant ID and Role ID are required' },
        { status: 400 }
      );
    }

    const { data: role, error } = await supabaseAdmin
      .from('roles')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Role not found' },
          { status: 404 }
        );
      }
      console.error('Error fetching role:', error);
      return json(
        { success: false, error: 'Failed to fetch role' },
        { status: 500 }
      );
    }

    // Transform the response to match the expected interface
    const transformedRole = {
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      hourlyRate: role.hourly_rate,
      isActive: role.is_active,
      createdAt: role.created_at,
      updatedAt: role.updated_at
    };

    return json(transformedRole);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/roles/[id]:', error);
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
        { success: false, error: 'Tenant ID and Role ID are required' },
        { status: 400 }
      );
    }

    const body: UpdateRoleData = await request.json();
    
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

    // Validate hourly rate if provided
    if (body.hourlyRate !== undefined && body.hourlyRate < 0) {
      return json(
        { success: false, error: 'Hourly rate must be non-negative' },
        { status: 400 }
      );
    }

    const { data: role, error } = await supabaseAdmin
      .from('roles')
      .update({
        ...(body.code && { code: body.code }),
        ...(body.name && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.hourlyRate !== undefined && { hourly_rate: body.hourlyRate }),
        ...(body.isActive !== undefined && { is_active: body.isActive })
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Role not found' },
          { status: 404 }
        );
      }
      if (error.code === '23505') { // Unique constraint violation
        return json(
          { success: false, error: 'Role code already exists' },
          { status: 409 }
        );
      }
      console.error('Error updating role:', error);
      return json(
        { success: false, error: 'Failed to update role' },
        { status: 500 }
      );
    }

    // Transform the response to match the expected interface
    const transformedRole = {
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      hourlyRate: role.hourly_rate,
      isActive: role.is_active,
      createdAt: role.created_at,
      updatedAt: role.updated_at
    };

    return json(transformedRole);
  } catch (error) {
    console.error('Unexpected error in PUT /api/cost-centres/[tenantId]/roles/[id]:', error);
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
        { success: false, error: 'Tenant ID and Role ID are required' },
        { status: 400 }
      );
    }

    // Check if role is assigned to any employees
    const { data: assignments, error: assignmentError } = await supabaseAdmin
      .from('employee_roles')
      .select('id')
      .eq('role_id', id)
      .limit(1);

    if (assignmentError) {
      console.error('Error checking role assignments:', assignmentError);
      return json(
        { success: false, error: 'Failed to check role assignments' },
        { status: 500 }
      );
    }

    if (assignments && assignments.length > 0) {
      return json(
        { success: false, error: 'Cannot delete role that is assigned to employees' },
        { status: 409 }
      );
    }

    // Check if role is used in any budgets
    const { data: budgets, error: budgetError } = await supabaseAdmin
      .from('cost_centre_budgets')
      .select('id')
      .eq('role_id', id)
      .limit(1);

    if (budgetError) {
      console.error('Error checking role budgets:', budgetError);
      return json(
        { success: false, error: 'Failed to check role budgets' },
        { status: 500 }
      );
    }

    if (budgets && budgets.length > 0) {
      return json(
        { success: false, error: 'Cannot delete role that is used in budgets' },
        { status: 409 }
      );
    }

    const { error } = await supabaseAdmin
      .from('roles')
      .delete()
      .eq('id', id);

    if (error) {
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Role not found' },
          { status: 404 }
        );
      }
      console.error('Error deleting role:', error);
      return json(
        { success: false, error: 'Failed to delete role' },
        { status: 500 }
      );
    }

    return json({ success: true });
  } catch (error) {
    console.error('Unexpected error in DELETE /api/cost-centres/[tenantId]/roles/[id]:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
