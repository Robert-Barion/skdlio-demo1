import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { CostCentreStats } from '$lib/types/cost-centres.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    // Get counts for all entities
    const [
      locationsResult,
      rolesResult,
      budgetsResult,
      employeeLocationsResult,
      employeeRolesResult
    ] = await Promise.all([
      supabaseAdmin
        .from('locations')
        .select('id, is_active', { count: 'exact' }),
      supabaseAdmin
        .from('roles')
        .select('id, is_active', { count: 'exact' }),
      supabaseAdmin
        .from('cost_centre_budgets')
        .select('id', { count: 'exact' }),
      supabaseAdmin
        .from('employee_locations')
        .select('id', { count: 'exact' }),
      supabaseAdmin
        .from('employee_roles')
        .select('id', { count: 'exact' })
    ]);

    // Get active counts
    const [
      activeLocationsResult,
      activeRolesResult
    ] = await Promise.all([
      supabaseAdmin
        .from('locations')
        .select('id', { count: 'exact' })
        .eq('is_active', true),
      supabaseAdmin
        .from('roles')
        .select('id', { count: 'exact' })
        .eq('is_active', true)
    ]);

    // Calculate total cost centres (active locations × active roles)
    const totalCostCentres = (activeLocationsResult.count || 0) * (activeRolesResult.count || 0);

    // Calculate total employee assignments
    const totalEmployeeAssignments = (employeeLocationsResult.count || 0) + (employeeRolesResult.count || 0);

    const stats: CostCentreStats = {
      totalLocations: locationsResult.count || 0,
      totalRoles: rolesResult.count || 0,
      totalCostCentres,
      totalBudgets: budgetsResult.count || 0,
      activeLocations: activeLocationsResult.count || 0,
      activeRoles: activeRolesResult.count || 0,
      totalEmployeeAssignments
    };

    return json(stats);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/stats:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
