import { writable } from 'svelte/store';
import type { 
  RBACService, 
  PermissionName, 
  SystemRole, 
  RouteConfig
} from '$lib/types/rbac.js';

// Client-side stores for reactive access
export const userPermissionsStore = writable<PermissionName[]>([]);
export const userRolesStore = writable<SystemRole[]>([]);

export class ClientRBACService implements RBACService {
  private cache = new Map<string, { permissions: PermissionName[], roles: SystemRole[], timestamp: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes
  private currentUserId: string | null = null;
  private currentTenantId: string | null = null;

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
      const response = await fetch(`/api/rbac/users/${userId}/permissions?tenantId=${tenantId}`);
      
      if (!response.ok) {
        console.error('Error fetching user permissions:', response.statusText);
        return [];
      }

      const result = await response.json();
      const permissions = result.data || [];
      
      // Update cache
      const existing = this.cache.get(cacheKey) || { permissions: [], roles: [], timestamp: 0 };
      this.cache.set(cacheKey, {
        ...existing,
        permissions,
        timestamp: Date.now()
      });

      // Update store if this is for the current user
      if (userId === this.currentUserId && tenantId === this.currentTenantId) {
        userPermissionsStore.set(permissions);
      }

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
      const response = await fetch(`/api/rbac/users/${userId}/roles?tenantId=${tenantId}`);
      
      if (!response.ok) {
        console.error('Error fetching user roles:', response.statusText);
        return [];
      }

      const result = await response.json();
      const roles = result.data || [];
      
      // Update cache
      const existing = this.cache.get(cacheKey) || { permissions: [], roles: [], timestamp: 0 };
      this.cache.set(cacheKey, {
        ...existing,
        roles,
        timestamp: Date.now()
      });

      // Update store if this is for the current user
      if (userId === this.currentUserId && tenantId === this.currentTenantId) {
        userRolesStore.set(roles);
      }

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
    const permissions = await this.getUserPermissions(userId, tenantId);
    return permissions.includes(permission);
  }

  /**
   * Check if a user has a specific role
   */
  async hasRole(userId: string, tenantId: string, role: SystemRole): Promise<boolean> {
    const roles = await this.getUserRoles(userId, tenantId);
    return roles.includes(role);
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
    const [hasPermissions, hasRoles] = await Promise.all([
      this.hasAnyPermission(userId, tenantId, route.permissions || []),
      this.hasAnyRole(userId, tenantId, route.roles || [])
    ]);

    return hasPermissions && hasRoles;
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
   * Initialize user access for reactive stores
   */
  async initializeUserAccess(userId: string, tenantId: string): Promise<void> {
    this.currentUserId = userId;
    this.currentTenantId = tenantId;
    
    // Load and populate stores
    const [permissions, roles] = await Promise.all([
      this.getUserPermissions(userId, tenantId),
      this.getUserRoles(userId, tenantId)
    ]);

    userPermissionsStore.set(permissions);
    userRolesStore.set(roles);
  }

  // Note: These methods are not available in the client-side service
  // as they require server-side database access
  async getUserAccessSummary(): Promise<any> {
    throw new Error('getUserAccessSummary is not available in client-side RBAC service');
  }

  async createRole(): Promise<any> {
    throw new Error('createRole is not available in client-side RBAC service');
  }

  async assignRoleToUser(): Promise<boolean> {
    throw new Error('assignRoleToUser is not available in client-side RBAC service');
  }

  async removeRoleFromUser(): Promise<boolean> {
    throw new Error('removeRoleFromUser is not available in client-side RBAC service');
  }

  async getTenantRoles(): Promise<any[]> {
    throw new Error('getTenantRoles is not available in client-side RBAC service');
  }

  async getAllPermissions(): Promise<any[]> {
    throw new Error('getAllPermissions is not available in client-side RBAC service');
  }

  async getRolePermissions(): Promise<any[]> {
    throw new Error('getRolePermissions is not available in client-side RBAC service');
  }

  async getUserNavigationItems(): Promise<any> {
    throw new Error('getUserNavigationItems is not available in client-side RBAC service');
  }

  async initializeTenantRoles(): Promise<boolean> {
    throw new Error('initializeTenantRoles is not available in client-side RBAC service');
  }

  async getUserRoleAssignments(): Promise<any[]> {
    throw new Error('getUserRoleAssignments is not available in client-side RBAC service');
  }

  async hasDataScopeAccess(): Promise<boolean> {
    throw new Error('hasDataScopeAccess is not available in client-side RBAC service');
  }
}

// Export singleton instance for client-side use
export const clientRbacService = new ClientRBACService();

// Convenient helper functions for components
let currentPermissions: PermissionName[] = [];
let currentRoles: SystemRole[] = [];

// Subscribe to stores to keep current values
userPermissionsStore.subscribe(permissions => {
  currentPermissions = permissions;
});

userRolesStore.subscribe(roles => {
  currentRoles = roles;
});

export function checkPermission(permission: PermissionName): boolean {
  return currentPermissions.includes(permission);
}

export function checkRole(role: SystemRole): boolean {
  return currentRoles.includes(role);
}

export function checkAnyPermission(permissions: PermissionName[]): boolean {
  return permissions.some(permission => currentPermissions.includes(permission));
}

export function checkAnyRole(roles: SystemRole[]): boolean {
  return roles.some(role => currentRoles.includes(role));
}

// Export convenience functions for components
export async function getUserPermissions(userId: string, tenantId: string): Promise<PermissionName[]> {
  return clientRbacService.getUserPermissions(userId, tenantId);
}

export async function getUserRoles(userId: string, tenantId: string): Promise<SystemRole[]> {
  return clientRbacService.getUserRoles(userId, tenantId);
}

// Export loading store
export const rbacLoadingStore = writable<boolean>(false);

// Alias for demo page compatibility
export const clientRBACService = clientRbacService;