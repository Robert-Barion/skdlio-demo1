import { supabaseAdmin } from '$lib/supabase/server.js';
import type { 
  RBACService, 
  PermissionName, 
  SystemRole, 
  RouteConfig,
  Role,
  UserRole,
  Permission
} from '$lib/types/rbac.js';
import { ROLE_DEFINITIONS } from '$lib/types/rbac.js';

export class RBACServiceImpl implements RBACService {
  private cache = new Map<string, { permissions: PermissionName[], roles: SystemRole[], timestamp: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Get all permissions for a user in a specific tenant
   */
  async getUserPermissions(userId: string, tenantId: string): Promise<PermissionName[]> {
    const cacheKey = `permissions:${userId}:${tenantId}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.permissions;
    }

    try {
      // Use the new database function
      const { data, error } = await supabaseAdmin
        .rpc('get_user_permissions_cached', {
          user_uuid: userId,
          tenant_uuid: tenantId
        });

      if (error) {
        console.error('Error fetching user permissions:', error);
        return [];
      }

      const permissions = data?.map((row: any) => row.permission_name as PermissionName) || [];
      
      // Update cache
      const existing = this.cache.get(cacheKey) || { permissions: [], roles: [], timestamp: 0 };
      this.cache.set(cacheKey, {
        ...existing,
        permissions,
        timestamp: Date.now()
      });

      return permissions;
    } catch (error) {
      console.error('Error in getUserPermissions:', error);
      return [];
    }
  }

  /**
   * Get all roles for a user in a specific tenant
   */
  async getUserRoles(userId: string, tenantId: string): Promise<SystemRole[]> {
    const cacheKey = `roles:${userId}:${tenantId}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.roles;
    }

    try {
      // Use the new database function
      const { data, error } = await supabaseAdmin
        .rpc('get_user_roles_cached', {
          user_uuid: userId,
          tenant_uuid: tenantId
        });

      if (error) {
        console.error('Error fetching user roles:', error);
        return [];
      }

      const roles = data?.map((row: any) => row.role_name as SystemRole) || [];
      
      // Update cache
      const existing = this.cache.get(cacheKey) || { permissions: [], roles: [], timestamp: 0 };
      this.cache.set(cacheKey, {
        ...existing,
        roles,
        timestamp: Date.now()
      });

      return roles;
    } catch (error) {
      console.error('Error in getUserRoles:', error);
      return [];
    }
  }

  /**
   * Check if a user has a specific permission
   */
  async hasPermission(userId: string, tenantId: string, permission: PermissionName): Promise<boolean> {
    try {
      // Use the new optimized database function
      const { data, error } = await supabaseAdmin
        .rpc('has_permission_optimized', {
          user_uuid: userId,
          tenant_uuid: tenantId,
          permission_name: permission
        });

      if (error) {
        console.error('Error checking permission:', error);
        return false;
      }

      return data || false;
    } catch (error) {
      console.error('Error in hasPermission:', error);
      return false;
    }
  }

  /**
   * Check if a user has a specific role
   */
  async hasRole(userId: string, tenantId: string, role: SystemRole): Promise<boolean> {
    try {
      // Use the new optimized database function
      const { data, error } = await supabaseAdmin
        .rpc('has_role_optimized', {
          user_uuid: userId,
          tenant_uuid: tenantId,
          role_name: role
        });

      if (error) {
        console.error('Error checking role:', error);
        return false;
      }

      return data || false;
    } catch (error) {
      console.error('Error in hasRole:', error);
      return false;
    }
  }

  /**
   * Check if a user has any of the specified permissions
   */
  async hasAnyPermission(userId: string, tenantId: string, permissions: PermissionName[]): Promise<boolean> {
    if (permissions.length === 0) return true;
    
    const userPermissions = await this.getUserPermissions(userId, tenantId);
    return permissions.some(permission => userPermissions.includes(permission));
  }

  /**
   * Check if a user has any of the specified roles
   */
  async hasAnyRole(userId: string, tenantId: string, roles: SystemRole[]): Promise<boolean> {
    if (roles.length === 0) return true;
    
    const userRoles = await this.getUserRoles(userId, tenantId);
    return roles.some(role => userRoles.includes(role));
  }

  /**
   * Check if a user can access a specific route
   */
  async canAccessRoute(userId: string, tenantId: string, route: RouteConfig): Promise<boolean> {
    try {
      // Use the new database function for route access checking
      const { data, error } = await supabaseAdmin
        .rpc('can_access_route', {
          user_uuid: userId,
          tenant_uuid: tenantId,
          required_permissions: route.permissions,
          required_roles: route.roles
        });

      if (error) {
        console.error('Error checking route access:', error);
        return false;
      }

      return data || false;
    } catch (error) {
      console.error('Error in canAccessRoute:', error);
      return false;
    }
  }

  /**
   * Get user access summary (permissions, roles, and metadata)
   */
  async getUserAccessSummary(userId: string, tenantId: string): Promise<any> {
    try {
      const { data, error } = await supabaseAdmin
        .rpc('get_user_access_summary', {
          user_uuid: userId,
          tenant_uuid: tenantId
        });

      if (error) {
        console.error('Error getting user access summary:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserAccessSummary:', error);
      return null;
    }
  }

  /**
   * Clear cache for a specific user and tenant
   */
  clearCache(userId: string, tenantId: string): void {
    this.cache.delete(`permissions:${userId}:${tenantId}`);
    this.cache.delete(`roles:${userId}:${tenantId}`);
  }

  /**
   * Clear all cache
   */
  clearAllCache(): void {
    this.cache.clear();
  }

  /**
   * Create a role for a tenant
   */
  async createRole(tenantId: string, roleData: Omit<Role, 'id' | 'tenant_id' | 'created_at' | 'updated_at'>): Promise<Role | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('roles')
        .insert({
          tenant_id: tenantId,
          ...roleData
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating role:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in createRole:', error);
      return null;
    }
  }

  /**
   * Assign a role to a user using the new database function
   */
  async assignRoleToUser(userId: string, tenantId: string, roleName: string, assignedBy?: string): Promise<boolean> {
    try {
      const { data, error } = await supabaseAdmin
        .rpc('assign_role_to_user', {
          target_user_uuid: userId,
          tenant_uuid: tenantId,
          role_name: roleName,
          assigned_by_uuid: assignedBy
        });

      if (error) {
        console.error('Error assigning role:', error);
        return false;
      }

      // Clear cache for this user
      this.clearCache(userId, tenantId);
      return data || false;
    } catch (error) {
      console.error('Error in assignRoleToUser:', error);
      return false;
    }
  }

  /**
   * Remove a role from a user using the new database function
   */
  async removeRoleFromUser(userId: string, tenantId: string, roleName: string): Promise<boolean> {
    try {
      const { data, error } = await supabaseAdmin
        .rpc('remove_role_from_user', {
          target_user_uuid: userId,
          tenant_uuid: tenantId,
          role_name: roleName
        });

      if (error) {
        console.error('Error removing role:', error);
        return false;
      }

      // Clear cache for this user
      this.clearCache(userId, tenantId);
      return data || false;
    } catch (error) {
      console.error('Error in removeRoleFromUser:', error);
      return false;
    }
  }

  /**
   * Get all roles for a tenant using the new database function
   */
  async getTenantRoles(tenantId: string): Promise<Role[]> {
    try {
      const { data, error } = await supabaseAdmin
        .rpc('get_tenant_roles', {
          tenant_uuid: tenantId
        });

      if (error) {
        console.error('Error fetching tenant roles:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getTenantRoles:', error);
      return [];
    }
  }

  /**
   * Get all permissions
   */
  async getAllPermissions(): Promise<Permission[]> {
    try {
      const { data, error } = await supabaseAdmin
        .from('permissions')
        .select('*')
        .order('display_name');

      if (error) {
        console.error('Error fetching permissions:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getAllPermissions:', error);
      return [];
    }
  }

  /**
   * Get role permissions using the new database function
   */
  async getRolePermissions(roleName: string, tenantId: string): Promise<any[]> {
    try {
      const { data, error } = await supabaseAdmin
        .rpc('get_role_permissions', {
          role_name: roleName,
          tenant_uuid: tenantId
        });

      if (error) {
        console.error('Error fetching role permissions:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getRolePermissions:', error);
      return [];
    }
  }

  /**
   * Get navigation items for user using the new database function
   */
  async getUserNavigationItems(userId: string, tenantId: string): Promise<any> {
    try {
      const { data, error } = await supabaseAdmin
        .rpc('get_user_navigation_items', {
          user_uuid: userId,
          tenant_uuid: tenantId
        });

      if (error) {
        console.error('Error fetching navigation items:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserNavigationItems:', error);
      return null;
    }
  }

  /**
   * Initialize default roles for a new tenant
   */
  async initializeTenantRoles(tenantId: string): Promise<boolean> {
    try {
      const roles = Object.entries(ROLE_DEFINITIONS).map(([name, definition]) => ({
        tenant_id: tenantId,
        name,
        display_name: definition.displayName,
        description: definition.description,
        permissions: definition.permissions,
        is_system_role: true
      }));

      const { error } = await supabaseAdmin
        .from('roles')
        .insert(roles);

      if (error) {
        console.error('Error initializing tenant roles:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in initializeTenantRoles:', error);
      return false;
    }
  }

  /**
   * Get user role assignments
   */
  async getUserRoleAssignments(userId: string, tenantId: string): Promise<UserRole[]> {
    try {
      const { data, error } = await supabaseAdmin
        .from('user_roles')
        .select(`
          *,
          roles (
            id,
            name,
            display_name,
            description
          )
        `)
        .eq('user_id', userId)
        .eq('tenant_id', tenantId);

      if (error) {
        console.error('Error fetching user role assignments:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserRoleAssignments:', error);
      return [];
    }
  }

  /**
   * Check if user has data scope access
   */
  async hasDataScopeAccess(userId: string, tenantId: string, resourceId: string, scope: 'own' | 'team' | 'department' | 'all'): Promise<boolean> {
    if (scope === 'all') return true;
    
    const userRoles = await this.getUserRoles(userId, tenantId);
    
    // System admin and tenant owner have access to all data
    if (userRoles.includes('system_admin') || userRoles.includes('tenant_owner')) {
      return true;
    }

    // For 'own' scope, check if the resource belongs to the user
    if (scope === 'own') {
      return resourceId === userId;
    }

    // For 'team' and 'department' scope, implement based on your data model
    // This is a placeholder - you'll need to implement based on your specific requirements
    return true;
  }
}

// Export singleton instance
export const rbacService = new RBACServiceImpl();

