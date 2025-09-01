import { supabase } from './client.js'
import { supabaseAdmin } from './server.js'

// Authentication utilities for multi-tenant SaaS
export class AuthService {
  // Sign up new user
  static async signUp(email, password, userData = {}) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: userData.fullName,
          role: userData.role || 'user',
          tenant_id: userData.tenantId
        }
      }
    })

    if (error) throw error
    return data
  }

  // Sign in user
  static async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) throw error
    return data
  }

  // Sign out user
  static async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  // Get current user
  static async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return user
  }

  // Get current session
  static async getCurrentSession() {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) throw error
    return session
  }

  // Reset password
  static async resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`
    })
    if (error) throw error
  }

  // Update password
  static async updatePassword(newPassword) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })
    if (error) throw error
  }

  // Update user profile
  static async updateProfile(updates) {
    const { data, error } = await supabase.auth.updateUser({
      data: updates
    })
    if (error) throw error
    return data
  }

  // Check if user has access to tenant
  static async checkTenantAccess(userId, tenantId) {
    const { data, error } = await supabaseAdmin
      .from('tenant_users')
      .select('*')
      .eq('user_id', userId)
      .eq('tenant_id', tenantId)
      .single()

    if (error) return false
    return !!data
  }

  // Add user to tenant
  static async addUserToTenant(userId, tenantId, role = 'user') {
    const { data, error } = await supabaseAdmin
      .from('tenant_users')
      .insert({
        user_id: userId,
        tenant_id: tenantId,
        role,
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Remove user from tenant
  static async removeUserFromTenant(userId, tenantId) {
    const { error } = await supabaseAdmin
      .from('tenant_users')
      .delete()
      .eq('user_id', userId)
      .eq('tenant_id', tenantId)

    if (error) throw error
  }

  // Get user's tenants
  static async getUserTenants(userId) {
    const { data, error } = await supabaseAdmin
      .from('tenant_users')
      .select(`
        tenant_id,
        role,
        tenants (
          id,
          name,
          slug,
          status,
          created_at
        )
      `)
      .eq('user_id', userId)

    if (error) throw error
    return data
  }
}

// Middleware for protecting routes
export const requireAuth = async (event) => {
  const session = await AuthService.getCurrentSession()
  
  if (!session) {
    throw redirect(303, '/auth/login')
  }
  
  return session
}

// Middleware for requiring specific tenant access
export const requireTenantAccess = async (event, tenantId) => {
  const session = await requireAuth(event)
  const hasAccess = await AuthService.checkTenantAccess(session.user.id, tenantId)
  
  if (!hasAccess) {
    throw redirect(303, '/unauthorized')
  }
  
  return session
}
