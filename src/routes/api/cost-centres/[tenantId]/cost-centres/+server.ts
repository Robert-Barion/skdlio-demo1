import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { CostCentre } from '$lib/types/cost-centres.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    // Fetch locations and roles
    const [locationsResult, rolesResult] = await Promise.all([
      supabaseAdmin
        .from('locations')
        .select('*')
        .eq('is_active', true)
        .order('name'),
      supabaseAdmin
        .from('roles')
        .select('*')
        .eq('is_active', true)
        .order('name')
    ]);

    if (locationsResult.error) {
      console.error('Error fetching locations:', locationsResult.error);
      return json(
        { success: false, error: 'Failed to fetch locations' },
        { status: 500 }
      );
    }

    if (rolesResult.error) {
      console.error('Error fetching roles:', rolesResult.error);
      return json(
        { success: false, error: 'Failed to fetch roles' },
        { status: 500 }
      );
    }

    // Transform the data to match the expected interface
    const transformedLocations = locationsResult.data?.map(location => ({
      id: location.id,
      code: location.code,
      name: location.name,
      description: location.description,
      isActive: location.is_active,
      createdAt: location.created_at,
      updatedAt: location.updated_at
    })) || [];

    const transformedRoles = rolesResult.data?.map(role => ({
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      hourlyRate: role.hourly_rate,
      isActive: role.is_active,
      createdAt: role.created_at,
      updatedAt: role.updated_at
    })) || [];

    // Create individual cost centres from locations and roles
    const costCentres: CostCentre[] = [];
    
    // Add locations as cost centres
    for (const location of transformedLocations) {
      costCentres.push({
        id: location.id,
        code: location.code,
        name: location.name,
        description: location.description,
        type: 'location',
        isActive: location.isActive,
        createdAt: location.createdAt,
        updatedAt: location.updatedAt
      });
    }
    
    // Add roles as cost centres
    for (const role of transformedRoles) {
      costCentres.push({
        id: role.id,
        code: role.code,
        name: role.name,
        description: role.description,
        type: 'role',
        hourlyRate: role.hourlyRate,
        isActive: role.isActive,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt
      });
    }

    return json(costCentres);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/cost-centres:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
