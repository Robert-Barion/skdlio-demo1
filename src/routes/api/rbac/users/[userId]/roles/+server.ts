import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase/server.js';
import { error } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ params, url, locals }) => {
  try {
    const { userId } = params;
    const tenantId = url.searchParams.get('tenantId');

    if (!userId) {
      throw error(400, 'User ID is required');
    }

    if (!tenantId) {
      throw error(400, 'Tenant ID is required');
    }

    // Get user from locals (set by auth middleware)
    const user = locals.user;
    if (!user) {
      throw error(401, 'Unauthorized');
    }

    // Check if the requesting user can view roles for the target user
    // Users can view their own roles, or if they have user management permissions
    if (user.id !== userId) {
      const { data: canViewUsers } = await supabaseAdmin.rpc('has_permission_simple', {
        user_uuid: user.id,
        permission_name: 'users:read'
      });

      if (!canViewUsers) {
        throw error(403, 'Forbidden: Cannot view other users\' roles');
      }
    }

    // Use the simplified database function to get roles
    const { data, error: dbError } = await supabaseAdmin.rpc('get_user_roles_simple', {
      user_uuid: userId
    });

    if (dbError) {
      console.error('Error fetching user roles:', dbError);
      throw error(500, 'Failed to fetch user roles');
    }

    const roles = data?.map(row => row.role_name) || [];

    return json({
      success: true,
      data: roles
    });
  } catch (err) {
    console.error('Error fetching user roles:', err);
    
    if (err.status) {
      throw err;
    }
    
    throw error(500, 'Internal server error');
  }
};

