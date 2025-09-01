import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { CreateLocationData } from '$lib/types/cost-centres.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const { data: locations, error } = await supabaseAdmin
      .from('locations')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching locations:', error);
      return json(
        { success: false, error: 'Failed to fetch locations' },
        { status: 500 }
      );
    }

    // Transform the data to match the expected interface
    const transformedLocations = locations?.map(location => ({
      id: location.id,
      code: location.code,
      name: location.name,
      description: location.description,
      isActive: location.is_active,
      createdAt: location.created_at,
      updatedAt: location.updated_at
    })) || [];

    return json(transformedLocations);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/locations:', error);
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

    const body: CreateLocationData = await request.json();
    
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

    const { data: location, error } = await supabaseAdmin
      .from('locations')
      .insert({
        code: body.code,
        name: body.name,
        description: body.description || null
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        return json(
          { success: false, error: 'Location code already exists' },
          { status: 409 }
        );
      }
      console.error('Error creating location:', error);
      return json(
        { success: false, error: 'Failed to create location' },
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

    return json(transformedLocation, { status: 201 });
  } catch (error) {
    console.error('Unexpected error in POST /api/cost-centres/[tenantId]/locations:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
