import { getServerSupabaseConfig, isDevelopment } from '$lib/supabase/config.server.js'
import { supabaseAdmin } from '$lib/supabase/server.js'

export async function load() {
  try {
    // Get server-side configuration
    const config = getServerSupabaseConfig()
    
    console.log('🔍 Server Config Debug:', {
      url: config.url,
      hasAnonKey: !!config.anonKey,
      hasServiceRoleKey: !!config.serviceRoleKey,
      anonKeyLength: config.anonKey?.length,
      serviceRoleKeyLength: config.serviceRoleKey?.length,
      anonKeyStart: config.anonKey?.substring(0, 20),
      serviceRoleKeyStart: config.serviceRoleKey?.substring(0, 20),
      isDevelopment
    })
    
    // Test server-side Supabase connection
    console.log('🔍 Testing server-side connection...')
    const { data, error } = await supabaseAdmin.from('tenant_templates').select('count').limit(1)
    
    console.log('🔍 Server connection result:', {
      success: !error,
      error: error?.message,
      errorCode: error?.code,
      data: data
    })
    
    return {
      serverConfig: {
        url: config.url,
        hasAnonKey: !!config.anonKey,
        hasServiceRoleKey: !!config.serviceRoleKey,
        anonKeyLength: config.anonKey?.length,
        serviceRoleKeyLength: config.serviceRoleKey?.length,
        anonKeyStart: config.anonKey?.substring(0, 20),
        serviceRoleKeyStart: config.serviceRoleKey?.substring(0, 20),
        isDevelopment
      },
      serverConnection: {
        success: !error,
        error: error?.message || null,
        errorCode: error?.code || null,
        data: data || null
      }
    }
  } catch (err) {
    console.error('🔍 Server load error:', err)
    return {
      serverConfig: {
        url: 'Error getting config',
        hasAnonKey: false,
        hasServiceRoleKey: false,
        isDevelopment
      },
      serverConnection: {
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
        data: null
      }
    }
  }
}
