import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import type { UpdateBudgetData } from '$lib/types/cost-centres.js';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const { tenantId, id } = params;
    
    if (!tenantId || !id) {
      return json(
        { success: false, error: 'Tenant ID and Budget ID are required' },
        { status: 400 }
      );
    }

    const { data: budget, error } = await supabaseAdmin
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
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Budget not found' },
          { status: 404 }
        );
      }
      console.error('Error fetching budget:', error);
      return json(
        { success: false, error: 'Failed to fetch budget' },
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

    return json(transformedBudget);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/[tenantId]/budgets/[id]:', error);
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
        { success: false, error: 'Tenant ID and Budget ID are required' },
        { status: 400 }
      );
    }

    const body: UpdateBudgetData = await request.json();
    
    // Validate budget amount if provided
    if (body.budgetAmount !== undefined && body.budgetAmount <= 0) {
      return json(
        { success: false, error: 'Budget amount must be greater than zero' },
        { status: 400 }
      );
    }

    // Validate budget period if provided
    if (body.budgetPeriod) {
      const validPeriods = ['weekly', 'monthly', 'quarterly', 'yearly'];
      if (!validPeriods.includes(body.budgetPeriod)) {
        return json(
          { success: false, error: 'Invalid budget period' },
          { status: 400 }
        );
      }
    }

    // Validate dates if provided
    if (body.startDate && body.endDate) {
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
    }

    const { data: budget, error } = await supabaseAdmin
      .from('cost_centre_budgets')
      .update({
        ...(body.budgetAmount !== undefined && { budget_amount: body.budgetAmount }),
        ...(body.budgetPeriod && { budget_period: body.budgetPeriod }),
        ...(body.startDate && { start_date: body.startDate }),
        ...(body.endDate && { end_date: body.endDate })
      })
      .eq('id', id)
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
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Budget not found' },
          { status: 404 }
        );
      }
      console.error('Error updating budget:', error);
      return json(
        { success: false, error: 'Failed to update budget' },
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

    return json(transformedBudget);
  } catch (error) {
    console.error('Unexpected error in PUT /api/cost-centres/[tenantId]/budgets/[id]:', error);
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
        { success: false, error: 'Tenant ID and Budget ID are required' },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from('cost_centre_budgets')
      .delete()
      .eq('id', id);

    if (error) {
      if (error.code === 'PGRST116') { // No rows returned
        return json(
          { success: false, error: 'Budget not found' },
          { status: 404 }
        );
      }
      console.error('Error deleting budget:', error);
      return json(
        { success: false, error: 'Failed to delete budget' },
        { status: 500 }
      );
    }

    return json({ success: true });
  } catch (error) {
    console.error('Unexpected error in DELETE /api/cost-centres/[tenantId]/budgets/[id]:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
