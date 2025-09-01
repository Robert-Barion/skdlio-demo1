// Server-side Supabase configuration
// This file is only used on the server side and can safely access process.env

// Determine if we're in development mode (server-side)
export const isDevelopment = process.env.NODE_ENV === 'development'

// Get server-side configuration
export function getServerSupabaseConfig() {
  // Check for environment variables first (from .env.local or production)
  const envUrl = process.env.PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const envAnonKey = process.env.PUBLIC_SUPABASE_ANON_KEY
  const envServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const envJwtSecret = process.env.SUPABASE_JWT_SECRET
  
  console.log('🔍 Environment variables check:', {
    envUrl: !!envUrl,
    envAnonKey: !!envAnonKey,
    envServiceRoleKey: !!envServiceRoleKey,
    envServiceRoleKeyLength: envServiceRoleKey?.length,
    envServiceRoleKeyStart: envServiceRoleKey?.substring(0, 20),
    NODE_ENV: process.env.NODE_ENV,
    allEnvKeys: Object.keys(process.env).filter(key => key.includes('SUPABASE'))
  })
  
  // If environment variables are set, use them (allows .env.local override)
  if (envUrl && envAnonKey && envServiceRoleKey) {
    console.log('🔍 Using environment variables for server config')
    return {
      url: envUrl,
      anonKey: envAnonKey,
      serviceRoleKey: envServiceRoleKey,
      jwtSecret: envJwtSecret
    }
  }
  
  // Fall back to hardcoded local config for development
  if (isDevelopment) {
    console.log('🔍 Using hardcoded local config for development')
    return {
      url: 'http://127.0.0.1:54321',
      anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0',
      serviceRoleKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU',
      jwtSecret: 'super-secret-jwt-token-with-at-least-32-characters-long'
    }
  }
  
  // In production, require environment variables
  return {
    url: envUrl,
    anonKey: envAnonKey,
    serviceRoleKey: envServiceRoleKey,
    jwtSecret: envJwtSecret
  }
}

// Get server-side database URL
export function getServerDatabaseUrl() {
  if (isDevelopment) {
    return 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
  }
  
  return process.env.POSTGRES_URL
}
