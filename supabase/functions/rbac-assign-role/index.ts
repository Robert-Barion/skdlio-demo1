import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  try {
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get user from JWT
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Parse request body
    const { targetUserId, tenantId, roleName } = await req.json()

    // Validate required fields
    if (!targetUserId || !tenantId || !roleName) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: targetUserId, tenantId, roleName' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if user has permission to assign roles
    const { data: canAssignRoles } = await supabaseClient.rpc('has_permission_optimized', {
      user_uuid: user.id,
      tenant_uuid: tenantId,
      permission_name: 'users:assign_roles'
    })

    if (!canAssignRoles) {
      return new Response(
        JSON.stringify({ error: 'Forbidden: Cannot assign roles' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Assign role to user
    const { data: success, error: assignError } = await supabaseClient.rpc('assign_role_to_user', {
      target_user_uuid: targetUserId,
      tenant_uuid: tenantId,
      role_name: roleName,
      assigned_by_uuid: user.id
    })

    if (assignError) {
      console.error('Error assigning role:', assignError)
      return new Response(
        JSON.stringify({ error: 'Failed to assign role' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!success) {
      return new Response(
        JSON.stringify({ error: 'Role assignment failed' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Clear cache for the target user
    await supabaseClient.rpc('clear_user_cache', {
      user_uuid: targetUserId,
      tenant_uuid: tenantId
    })

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Role assigned successfully' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in RBAC assign role function:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
