import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { CreateBudgetData } from '$lib/types/cost-centres.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId } = params;
    
    if (!tenantId) {
      return json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const { data: budgets, error } = await supabaseAdmin
      .from('cost_centre_budgets')
      .select(`
        id,
        location_id,
        role_id,
        budget_amount,
        budget_period,
        start_date,
        end_date,
        created_at,
        updated_at,
        locations (
          id,
          code,
          name,
          description,
          is_active
        ),
        roles (
          id,
          code,
          name,
          description,
          hourly_rate,
          is_active
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching budgets:', error);
      return json(
        { success: false, error: 'Failed to fetch budgets' },
        { status: 500 }
      );
    }

    // Transform the data to match the expected interface
    const transformedBudgets = budgets?.map(budget => ({
      id: budget.id,
      locationId: budget.location_id,
      roleId: budget.role_id,
      location: budget.locations,
      role: budget.roles,
      budgetAmount: budget.budget_amount,
      budgetPeriod: budget.budget_period,
      startDate: budget.start_date,
      endDate: budget.end_date,
      createdAt: budget.created_at,
      updatedAt: budget.updated_at
    })) || [];

    return json(transformedBudgets);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/budgets:', error);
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

    const body: CreateBudgetData = await request.json();
    
    // Validate required fields
    if (!body.locationId || !body.roleId || !body.budgetAmount || !body.startDate || !body.endDate) {
      return json(
        { success: false, error: 'Location ID, Role ID, budget amount, start date, and end date are required' },
        { status: 400 }
      );
    }

    // Validate budget amount
    if (body.budgetAmount <= 0) {
      return json(
        { success: false, error: 'Budget amount must be greater than zero' },
        { status: 400 }
      );
    }

    // Validate budget period
    const validPeriods = ['weekly', 'monthly', 'quarterly', 'yearly'];
    if (!validPeriods.includes(body.budgetPeriod)) {
      return json(
        { success: false, error: 'Invalid budget period' },
        { status: 400 }
      );
    }

    // Validate dates
    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return json(
        { success: false, error: 'Invalid date format' },
        { status: 400 }
      );
    }

    if (startDate >= endDate) {
      return json(
        { success: false, error: 'Start date must be before end date' },
        { status: 400 }
      );
    }

    // Validate that location and role exist
    const [locationResult, roleResult] = await Promise.all([
      supabaseAdmin
        .from('locations')
        .select('id')
        .eq('id', body.locationId)
        .single(),
      supabaseAdmin
        .from('roles')
        .select('id')
        .eq('id', body.roleId)
        .single()
    ]);

    if (locationResult.error || !locationResult.data) {
      return json(
        { success: false, error: 'Location not found' },
        { status: 404 }
      );
    }

    if (roleResult.error || !roleResult.data) {
      return json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    const { data: budget, error } = await supabaseAdmin
      .from('cost_centre_budgets')
      .insert({
        location_id: body.locationId,
        role_id: body.roleId,
        budget_amount: body.budgetAmount,
        budget_period: body.budgetPeriod,
        start_date: body.startDate,
        end_date: body.endDate
      })
      .select(`
        id,
        location_id,
        role_id,
        budget_amount,
        budget_period,
        start_date,
        end_date,
        created_at,
        updated_at,
        locations (
          id,
          code,
          name,
          description,
          is_active
        ),
        roles (
          id,
          code,
          name,
          description,
          hourly_rate,
          is_active
        )
      `)
      .single();

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        return json(
          { success: false, error: 'Budget already exists for this location, role, period, and start date' },
          { status: 409 }
        );
      }
      console.error('Error creating budget:', error);
      return json(
        { success: false, error: 'Failed to create budget' },
        { status: 500 }
      );
    }

    // Transform the response
    const transformedBudget = {
      id: budget.id,
      locationId: budget.location_id,
      roleId: budget.role_id,
      location: budget.locations,
      role: budget.roles,
      budgetAmount: budget.budget_amount,
      budgetPeriod: budget.budget_period,
      startDate: budget.start_date,
      endDate: budget.end_date,
      createdAt: budget.created_at,
      updatedAt: budget.updated_at
    };

    return json(transformedBudget, { status: 201 });
  } catch (error) {
    console.error('Unexpected error in POST /api/cost-centres/[tenantId]/budgets:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
