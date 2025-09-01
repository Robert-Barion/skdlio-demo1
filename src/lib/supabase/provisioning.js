import { supabaseAdmin } from './server.js'
import { TenantDatabase } from './server.js'
import { AuthService } from './auth.js'

// Multi-tenant SaaS provisioning service
export class ProvisioningService {
  // Create a new tenant
  static async createTenant(tenantData) {
    const {
      name,
      slug,
      ownerEmail,
      ownerPassword,
      ownerName,
      plan = 'starter',
      settings = {}
    } = tenantData

    // Generate unique tenant ID
    const tenantId = crypto.randomUUID()

    try {
      // 1. Create tenant record in main database
      const { data: tenant, error: tenantError } = await supabaseAdmin
        .from('tenants')
        .insert({
          id: tenantId,
          name,
          slug,
          plan,
          status: 'provisioning',
          settings,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (tenantError) throw tenantError

      // 2. Create tenant-specific database schema
      const tenantDb = new TenantDatabase(tenantId)
      await tenantDb.createTenantSchema()

      // 3. Create owner user account
      const { data: user, error: userError } = await supabaseAdmin.auth.admin.createUser({
        email: ownerEmail,
        password: ownerPassword,
        email_confirm: true,
        user_metadata: {
          full_name: ownerName,
          role: 'owner',
          tenant_id: tenantId
        }
      })

      if (userError) throw userError

      // 4. Add owner to tenant_users table
      await AuthService.addUserToTenant(user.user.id, tenantId, 'owner')

      // 5. Create default organization for the tenant
      const { data: org, error: orgError } = await supabaseAdmin
        .from('organizations')
        .insert({
          id: crypto.randomUUID(),
          tenant_id: tenantId,
          name: `${name} Organization`,
          slug: `${slug}-org`,
          settings: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (orgError) throw orgError

      // 6. Update tenant status to active
      await tenantDb.updateTenantStatus('active')

      return {
        tenant,
        user: user.user,
        organization: org
      }

    } catch (error) {
      // Rollback: Update tenant status to failed
      try {
        const tenantDb = new TenantDatabase(tenantId)
        await tenantDb.updateTenantStatus('failed')
      } catch (rollbackError) {
        console.error('Failed to rollback tenant creation:', rollbackError)
      }
      
      throw error
    }
  }

  // Provision tenant with template data
  static async provisionTenantWithTemplate(tenantId, templateName) {
    const tenantDb = new TenantDatabase(tenantId)
    
    // Load template configuration
    const template = await this.loadTemplate(templateName)
    
    if (!template) {
      throw new Error(`Template ${templateName} not found`)
    }

    // Apply template to tenant
    await this.applyTemplate(tenantDb, template)
    
    return { success: true, template: templateName }
  }

  // Load template configuration
  static async loadTemplate(templateName) {
    const { data, error } = await supabaseAdmin
      .from('tenant_templates')
      .select('*')
      .eq('name', templateName)
      .single()

    if (error) return null
    return data
  }

  // Apply template to tenant
  static async applyTemplate(tenantDb, template) {
    const schemaName = `tenant_${tenantDb.tenantId}`
    
    // Execute template SQL
    if (template.sql_schema) {
      await tenantDb.client.rpc('execute_sql', {
        sql: template.sql_schema.replace(/\{schema\}/g, schemaName)
      })
    }

    // Insert template data
    if (template.seed_data) {
      const seedData = JSON.parse(template.seed_data)
      for (const tableData of seedData) {
        await tenantDb.client
          .from(`${schemaName}.${tableData.table}`)
          .insert(tableData.data)
      }
    }
  }

  // Suspend tenant
  static async suspendTenant(tenantId, reason = '') {
    const tenantDb = new TenantDatabase(tenantId)
    
    await tenantDb.updateTenantStatus('suspended')
    
    // Log suspension
    await supabaseAdmin
      .from('tenant_events')
      .insert({
        tenant_id: tenantId,
        event_type: 'suspended',
        details: { reason },
        created_at: new Date().toISOString()
      })

    return { success: true }
  }

  // Reactivate tenant
  static async reactivateTenant(tenantId) {
    const tenantDb = new TenantDatabase(tenantId)
    
    await tenantDb.updateTenantStatus('active')
    
    // Log reactivation
    await supabaseAdmin
      .from('tenant_events')
      .insert({
        tenant_id: tenantId,
        event_type: 'reactivated',
        details: {},
        created_at: new Date().toISOString()
      })

    return { success: true }
  }

  // Delete tenant (soft delete)
  static async deleteTenant(tenantId) {
    const tenantDb = new TenantDatabase(tenantId)
    
    await tenantDb.updateTenantStatus('deleted')
    
    // Log deletion
    await supabaseAdmin
      .from('tenant_events')
      .insert({
        tenant_id: tenantId,
        event_type: 'deleted',
        details: {},
        created_at: new Date().toISOString()
      })

    return { success: true }
  }

  // Get tenant provisioning status
  static async getTenantStatus(tenantId) {
    const { data, error } = await supabaseAdmin
      .from('tenants')
      .select('id, name, status, created_at, updated_at')
      .eq('id', tenantId)
      .single()

    if (error) throw error
    return data
  }

  // Get tenant usage statistics
  static async getTenantUsage(tenantId) {
    const tenantDb = new TenantDatabase(tenantId)
    const schemaName = `tenant_${tenantId}`
    
    // Get user count
    const { count: userCount } = await tenantDb.client
      .from(`${schemaName}.users`)
      .select('*', { count: 'exact', head: true })

    // Get project count
    const { count: projectCount } = await tenantDb.client
      .from(`${schemaName}.projects`)
      .select('*', { count: 'exact', head: true })

    return {
      tenantId,
      userCount: userCount || 0,
      projectCount: projectCount || 0,
      lastUpdated: new Date().toISOString()
    }
  }

  // List all tenants (admin only)
  static async listTenants(filters = {}) {
    let query = supabaseAdmin
      .from('tenants')
      .select('*')
      .order('created_at', { ascending: false })

    if (filters.status) {
      query = query.eq('status', filters.status)
    }

    if (filters.plan) {
      query = query.eq('plan', filters.plan)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  }
}
