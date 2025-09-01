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

    // Get request parameters
    const url = new URL(req.url)
    const targetUserId = url.searchParams.get('userId') || user.id
    const tenantId = url.searchParams.get('tenantId')
    const permissionName = url.searchParams.get('permission')
    const roleName = url.searchParams.get('role')

    if (!tenantId) {
      return new Response(
        JSON.stringify({ error: 'Tenant ID is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if user can view target user's permissions
    if (targetUserId !== user.id) {
      const { data: canViewUsers } = await supabaseClient.rpc('has_permission_optimized', {
        user_uuid: user.id,
        tenant_uuid: tenantId,
        permission_name: 'users:read'
      })

      if (!canViewUsers) {
        return new Response(
          JSON.stringify({ error: 'Forbidden: Cannot view other users\' permissions' }),
          { 
            status: 403, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }
    }

    const result: any = {}

    // Check specific permission if provided
    if (permissionName) {
      const { data: hasPermission } = await supabaseClient.rpc('has_permission_optimized', {
        user_uuid: targetUserId,
        tenant_uuid: tenantId,
        permission_name: permissionName
      })
      result.hasPermission = hasPermission
    }

    // Check specific role if provided
    if (roleName) {
      const { data: hasRole } = await supabaseClient.rpc('has_role_optimized', {
        user_uuid: targetUserId,
        tenant_uuid: tenantId,
        role_name: roleName
      })
      result.hasRole = hasRole
    }

    // If no specific permission or role requested, return all permissions and roles
    if (!permissionName && !roleName) {
      const { data: accessSummary } = await supabaseClient.rpc('get_user_access_summary', {
        user_uuid: targetUserId,
        tenant_uuid: tenantId
      })
      result.accessSummary = accessSummary
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: result 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in RBAC check permission function:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
