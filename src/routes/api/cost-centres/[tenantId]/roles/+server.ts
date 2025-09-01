import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { CreateRoleData } from '$lib/types/cost-centres.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const { data: roles, error } = await supabaseAdmin
      .from('roles')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching roles:', error);
      return json(
        { success: false, error: 'Failed to fetch roles' },
        { status: 500 }
      );
    }

    // Transform the data to match the expected interface
    const transformedRoles = roles?.map(role => ({
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      hourlyRate: role.hourly_rate,
      isActive: role.is_active,
      createdAt: role.created_at,
      updatedAt: role.updated_at
    })) || [];

    return json(transformedRoles);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/roles:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};

export const POST: RequestHandler = async ({ params, request }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const body: CreateRoleData = await request.json();
    
    // Validate required fields
    if (!body.code || !body.name) {
      return json(
        { success: false, error: 'Code and name are required' },
        { status: 400 }
      );
    }

    // Validate code format (uppercase letters and underscores only)
    const codeRegex = /^[A-Z_]+$/;
    if (!codeRegex.test(body.code)) {
      return json(
        { success: false, error: 'Code must contain only uppercase letters and underscores' },
        { status: 400 }
      );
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
      .insert({
        code: body.code,
        name: body.name,
        description: body.description || null,
        hourly_rate: body.hourlyRate || null
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        return json(
          { success: false, error: 'Role code already exists' },
          { status: 409 }
        );
      }
      console.error('Error creating role:', error);
      return json(
        { success: false, error: 'Failed to create role' },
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

    return json(transformedRole, { status: 201 });
  } catch (error) {
    console.error('Unexpected error in POST /api/cost-centres/[tenantId]/roles:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
