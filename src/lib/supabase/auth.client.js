import { supabase } from './client.js'

// Client-side only authentication utilities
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
    console.log('🔐 AuthService: Attempting sign in for:', email);
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      console.log('❌ AuthService: Sign in error:', error);
      throw error
    }
    
    console.log('✅ AuthService: Sign in successful, user:', data.user?.email);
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
}
