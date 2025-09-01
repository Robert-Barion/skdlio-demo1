import { json } from '@sveltejs/kit'
import { ProvisioningService } from '$lib/supabase/provisioning.js'

// GET /api/provisioning/[tenantId] - Get tenant status
export async function GET({ params }) {
  try {
    const { tenantId } = params
    
    const status = await ProvisioningService.getTenantStatus(tenantId)
    const usage = await ProvisioningService.getTenantUsage(tenantId)
    
    return json({
      success: true,
      tenant: status,
      usage
    })

  } catch (error) {
    console.error('Get tenant error:', error)
    return json(
      { error: 'Failed to get tenant', details: error.message },
      { status: 500 }
    )
  }
}

// PATCH /api/provisioning/[tenantId] - Update tenant
export async function PATCH({ params, request }) {
  try {
    const { tenantId } = params
    const body = await request.json()
    
    const { action, ...data } = body
    
    switch (action) {
      case 'suspend':
        const result = await ProvisioningService.suspendTenant(tenantId, data.reason)
        return json({ success: true, action: 'suspended' })
        
      case 'reactivate':
        await ProvisioningService.reactivateTenant(tenantId)
        return json({ success: true, action: 'reactivated' })
        
      case 'delete':
        await ProvisioningService.deleteTenant(tenantId)
        return json({ success: true, action: 'deleted' })
        
      case 'provision-template':
        await ProvisioningService.provisionTenantWithTemplate(tenantId, data.templateName)
        return json({ success: true, action: 'template-provisioned' })
        
      default:
        return json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }

  } catch (error) {
    console.error('Update tenant error:', error)
    return json(
      { error: 'Failed to update tenant', details: error.message },
      { status: 500 }
    )
  }
}
