import { createClient } from '@supabase/supabase-js'
import { getServerSupabaseConfig } from './config.server.js'

// Get server-side configuration
const config = getServerSupabaseConfig()

// Server-side Supabase client with service role key for admin operations
export const supabaseAdmin = createClient(
  config.url || '', 
  config.serviceRoleKey || '', 
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

// Create tenant-specific client
export const createTenantClient = (tenantId: string) => {
  return createClient(
    config.url || '', 
    config.serviceRoleKey || '', 
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      },
      db: {
        schema: `tenant_${tenantId}`
      }
    }
  )
}

// Multi-tenant database operations
export class TenantDatabase {
  private tenantId: string;
  private client: ReturnType<typeof createClient>;

  constructor(tenantId: string) {
    this.tenantId = tenantId
    this.client = createTenantClient(tenantId)
  }

  // Create new tenant schema and tables
  async createTenantSchema() {
    const schemaName = `tenant_${this.tenantId}`
    
    // Create schema if it doesn't exist
    await this.client.rpc('create_schema_if_not_exists', { schema_name: schemaName })
    
    // Create tenant-specific tables
    await this.createTenantTables(schemaName)
  }

  async createTenantTables(schemaName: string) {
    // Users table for this tenant
    await this.client.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS ${schemaName}.users (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          full_name VARCHAR(255),
          role VARCHAR(50) DEFAULT 'user',
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    })

    // Organizations table for this tenant
    await this.client.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS ${schemaName}.organizations (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          slug VARCHAR(255) UNIQUE NOT NULL,
          settings JSONB DEFAULT '{}',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    })

    // Projects table for this tenant
    await this.client.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS ${schemaName}.projects (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          organization_id UUID REFERENCES ${schemaName}.organizations(id) ON DELETE CASCADE,
          status VARCHAR(50) DEFAULT 'active',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    })
  }

  // Get tenant data
  async getTenantData() {
    const { data: tenant } = await supabaseAdmin
      .from('tenants')
      .select('*')
      .eq('id', this.tenantId)
      .single()
    
    return tenant
  }

  // Update tenant status
  async updateTenantStatus(status: string) {
    const { data, error } = await supabaseAdmin
      .from('tenants')
      .update({ 
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', this.tenantId)
      .select()
      .single()

    if (error) throw error
    return data
  }
}
