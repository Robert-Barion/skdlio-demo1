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
    const body = await req.json()
    const { tenantId, moduleName, isEnabled, config = {} } = body

    // Validate required parameters
    if (!tenantId) {
      return new Response(
        JSON.stringify({ error: 'Tenant ID is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!moduleName) {
      return new Response(
        JSON.stringify({ error: 'Module name is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (typeof isEnabled !== 'boolean') {
      return new Response(
        JSON.stringify({ error: 'isEnabled must be a boolean' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if user has permission to update feature flags
    const { data: canUpdateFeatureFlags } = await supabaseClient.rpc('has_permission_simple', {
      user_uuid: user.id,
      permission_name: 'feature_flags:update'
    })

    if (!canUpdateFeatureFlags) {
      return new Response(
        JSON.stringify({ error: 'Forbidden: Cannot update feature flags' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    let result: boolean
    let error: any

    // Call appropriate database function based on action
    if (isEnabled) {
      // Enable feature
      const { data: enableResult, error: enableError } = await supabaseClient.rpc('enable_feature', {
        p_tenant_id: tenantId,
        p_module_name: moduleName,
        p_config: config,
        p_user_id: user.id
      })
      result = enableResult
      error = enableError
    } else {
      // Disable feature
      const { data: disableResult, error: disableError } = await supabaseClient.rpc('disable_feature', {
        p_tenant_id: tenantId,
        p_module_name: moduleName,
        p_user_id: user.id
      })
      result = disableResult
      error = disableError
    }

    if (error) {
      console.error('Error updating feature flag:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to update feature flag' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: {
          moduleName,
          isEnabled,
          updated: result,
          timestamp: new Date().toISOString()
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in feature flags update function:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
