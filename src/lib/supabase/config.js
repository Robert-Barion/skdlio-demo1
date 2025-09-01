// Supabase configuration for both local development and production
export const supabaseConfig = {
  // Local development configuration
  local: {
    url: 'http://127.0.0.1:54321',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0',
    serviceRoleKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nk0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU',
    jwtSecret: 'super-secret-jwt-token-with-at-least-32-characters-long'
  },
  
  // Production configuration (will be set via environment variables)
  production: {
    url: null, // Will be set from PUBLIC_SUPABASE_URL
    anonKey: null, // Will be set from PUBLIC_SUPABASE_ANON_KEY
    serviceRoleKey: null, // Will be set from SUPABASE_SERVICE_ROLE_KEY
    jwtSecret: null // Will be set from SUPABASE_JWT_SECRET
  }
}

// Determine if we're in development mode
export const isDevelopment = (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') || 
                           import.meta.env?.DEV === true ||
                           typeof window !== 'undefined' && window.location.hostname === 'localhost'

// Get the appropriate configuration
export function getSupabaseConfig() {
  // Check for environment variables first (from .env.local or production)
  const envUrl = (typeof process !== 'undefined' ? process.env.PUBLIC_SUPABASE_URL : null) || import.meta.env?.PUBLIC_SUPABASE_URL
  const envAnonKey = (typeof process !== 'undefined' ? process.env.PUBLIC_SUPABASE_ANON_KEY : null) || import.meta.env?.PUBLIC_SUPABASE_ANON_KEY
  const envServiceRoleKey = (typeof process !== 'undefined' ? process.env.SUPABASE_SERVICE_ROLE_KEY : null) || import.meta.env?.SUPABASE_SERVICE_ROLE_KEY
  const envJwtSecret = (typeof process !== 'undefined' ? process.env.SUPABASE_JWT_SECRET : null) || import.meta.env?.SUPABASE_JWT_SECRET
  
  // If environment variables are set, use them (allows .env.local override)
  if (envUrl && envAnonKey && envServiceRoleKey) {
    return {
      url: envUrl,
      anonKey: envAnonKey,
      serviceRoleKey: envServiceRoleKey,
      jwtSecret: envJwtSecret
    }
  }
  
  // Fall back to hardcoded local config for development
  if (isDevelopment) {
    return supabaseConfig.local
  }
  
  // In production, require environment variables
  return {
    url: envUrl,
    anonKey: envAnonKey,
    serviceRoleKey: envServiceRoleKey,
    jwtSecret: envJwtSecret
  }
}

// Get database URL for direct PostgreSQL connections
export function getDatabaseUrl() {
  // Check for environment variable first (from .env.local or production)
  const envPostgresUrl = (typeof process !== 'undefined' ? process.env.POSTGRES_URL : null) || import.meta.env?.POSTGRES_URL
  
  if (envPostgresUrl) {
    return envPostgresUrl
  }
  
  // Fall back to local development URL
  if (isDevelopment) {
    return 'postgresql://postgres:postgres@127.0.0.1:5432/skdlio'
  }
  
  return null
}
