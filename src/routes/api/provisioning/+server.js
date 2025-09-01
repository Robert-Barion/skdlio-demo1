import { json } from '@sveltejs/kit'
import { ProvisioningService } from '$lib/supabase/provisioning.js'
import { AuthService } from '$lib/supabase/auth.js'

// POST /api/provisioning/create-tenant
export async function POST({ request }) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const { name, slug, ownerEmail, ownerPassword, ownerName, plan, settings } = body
    
    if (!name || !slug || !ownerEmail || !ownerPassword || !ownerName) {
      return json(
        { error: 'Missing required fields: name, slug, ownerEmail, ownerPassword, ownerName' },
        { status: 400 }
      )
    }

    // Validate slug format
    if (!/^[a-z0-9-]+$/.test(slug)) {
      return json(
        { error: 'Slug must contain only lowercase letters, numbers, and hyphens' },
        { status: 400 }
      )
    }

    // Check if slug is already taken
    const existingTenants = await ProvisioningService.listTenants({ slug })
    if (existingTenants.length > 0) {
      return json(
        { error: 'Tenant slug already exists' },
        { status: 409 }
      )
    }

    // Create tenant
    const result = await ProvisioningService.createTenant({
      name,
      slug,
      ownerEmail,
      ownerPassword,
      ownerName,
      plan: plan || 'starter',
      settings: settings || {}
    })

    return json({
      success: true,
      tenant: result.tenant,
      user: {
        id: result.user.id,
        email: result.user.email
      },
      organization: result.organization
    })

  } catch (error) {
    console.error('Tenant creation error:', error)
    return json(
      { error: 'Failed to create tenant', details: error.message },
      { status: 500 }
    )
  }
}

// GET /api/provisioning/tenants
export async function GET({ url, request }) {
  try {
    // Check authentication (admin only)
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return json({ error: 'Unauthorized' }, { status: 401 })
    }

    const filters = {}
    const status = url.searchParams.get('status')
    const plan = url.searchParams.get('plan')
    
    if (status) filters.status = status
    if (plan) filters.plan = plan

    const tenants = await ProvisioningService.listTenants(filters)
    
    return json({
      success: true,
      tenants,
      count: tenants.length
    })

  } catch (error) {
    console.error('List tenants error:', error)
    return json(
      { error: 'Failed to list tenants', details: error.message },
      { status: 500 }
    )
  }
}
