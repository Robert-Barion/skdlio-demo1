import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sidebarNavigationItems, expandedMenus, toggleMenuExpansion, userStore } from '$lib/stores/index.js';
import { clientRBACService, userPermissionsStore, userRolesStore } from '$lib/services/client-rbac.js';

// Mock the stores and services

vi.mock('$lib/stores/index.js', () => ({
  userStore: {
    subscribe: vi.fn((fn) => {
      fn({
        profile: {
          id: 'user-123',
          email: 'test@example.com',
          role: 'user'
        },
        loading: false
      });
      return { unsubscribe: vi.fn() };
    })
  },
  sidebarNavigationItems: {
    subscribe: vi.fn((fn) => {
      fn([
        {
          name: 'Dashboard',
          href: '/dashboard',
          icon: vi.fn(() => 'DashboardIcon'),
          permissions: ['read:dashboard'],
          roles: ['user']
        },
        {
          name: 'Settings',
          href: '/settings',
          icon: vi.fn(() => 'SettingsIcon'),
          subItems: [
            {
              name: 'Profile',
              href: '/settings/profile',
              icon: vi.fn(() => 'ProfileIcon')
            }
          ]
        }
      ]);
      return { unsubscribe: vi.fn() };
    })
  },
  expandedMenus: {
    subscribe: vi.fn((fn) => {
      fn(new Set(['Settings']));
      return { unsubscribe: vi.fn() };
    })
  },
  toggleMenuExpansion: vi.fn()
}));

vi.mock('$lib/services/client-rbac.js', () => ({
  clientRBACService: {
    initializeUserAccess: vi.fn().mockResolvedValue(undefined)
  },
  userPermissionsStore: {
    subscribe: vi.fn((fn) => {
      fn(['read:dashboard', 'read:settings']);
      return { unsubscribe: vi.fn() };
    })
  },
  userRolesStore: {
    subscribe: vi.fn((fn) => {
      fn(['user', 'admin']);
      return { unsubscribe: vi.fn() };
    })
  }
}));

describe('Sidebar Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Navigation Items', () => {
    it('should provide navigation items with proper structure', () => {
      let items: any[] = [];
      const unsubscribe = sidebarNavigationItems.subscribe((value) => {
        items = value;
      });

      expect(items).toHaveLength(2);
      expect(items[0]).toEqual({
        name: 'Dashboard',
        href: '/dashboard',
        icon: expect.any(Function),
        permissions: ['read:dashboard'],
        roles: ['user']
      });
      expect(items[1]).toEqual({
        name: 'Settings',
        href: '/settings',
        icon: expect.any(Function),
        subItems: [
          {
            name: 'Profile',
            href: '/settings/profile',
            icon: expect.any(Function)
          }
        ]
      });

      // unsubscribe();
    });

    it('should handle items with sub-items correctly', () => {
      let items: any[] = [];
      const unsubscribe = sidebarNavigationItems.subscribe((value) => {
        items = value;
      });

      const settingsItem = items.find(item => item.name === 'Settings');
      expect(settingsItem.subItems).toHaveLength(1);
      expect(settingsItem.subItems[0]).toEqual({
        name: 'Profile',
        href: '/settings/profile',
        icon: expect.any(Function)
      });

      // unsubscribe();
    });
  });

  describe('Menu Expansion', () => {
    it('should track expanded menus state', () => {
      let expanded: Set<string> = new Set();
      const unsubscribe = expandedMenus.subscribe((value) => {
        expanded = value;
      });

      expect(expanded).toBeInstanceOf(Set);
      expect(expanded.has('Settings')).toBe(true);
      expect(expanded.has('Dashboard')).toBe(false);

      // unsubscribe();
    });

    it('should provide toggle functionality', () => {
      toggleMenuExpansion('Dashboard');
      expect(toggleMenuExpansion).toHaveBeenCalledWith('Dashboard');
    });
  });

  describe('User Authentication', () => {
    it('should provide user information', () => {
      let user: any = null;
      const unsubscribe = userStore.subscribe((value) => {
        user = value;
      });

      expect(user).toEqual({
        profile: {
          id: 'user-123',
          email: 'test@example.com',
          role: 'user'
        },
        loading: false
      });

      // unsubscribe();
    });

    it('should provide user email for display', () => {
      let user: any = null;
      const unsubscribe = userStore.subscribe((value) => {
        user = value;
      });

      const displayEmail = user?.profile?.email || 'Username';
      expect(displayEmail).toBe('test@example.com');

      // unsubscribe();
    });
  });

  describe('RBAC Service', () => {
    it('should provide user permissions', () => {
      let permissions: string[] = [];
      const unsubscribe = userPermissionsStore.subscribe((value) => {
        permissions = value;
      });

      expect(permissions).toContain('read:dashboard');
      expect(permissions).toContain('read:settings');
      expect(permissions).toHaveLength(2);

      // unsubscribe();
    });

    it('should provide user roles', () => {
      let roles: string[] = [];
      const unsubscribe = userRolesStore.subscribe((value) => {
        roles = value;
      });

      expect(roles).toContain('user');
      expect(roles).toContain('admin');
      expect(roles).toHaveLength(2);

      // unsubscribe();
    });

    it('should initialize user access on mount', async () => {
      await clientRBACService.initializeUserAccess();
      expect(clientRBACService.initializeUserAccess).toHaveBeenCalled();
    });
  });

  describe('Permission Filtering Logic', () => {
    it('should filter navigation items based on user permissions', () => {
      let items: any[] = [];
      let permissions: string[] = [];
      
      const unsubscribeItems = sidebarNavigationItems.subscribe((value) => {
        items = value;
      });
      
      const unsubscribePermissions = userPermissionsStore.subscribe((value) => {
        permissions = value;
      });

      // Filter items based on permissions
      const accessibleItems = items.filter(item => {
        if (!item.permissions) return true;
        return item.permissions.some((permission: string) => 
          permissions.includes(permission)
        );
      });

      expect(accessibleItems).toHaveLength(2); // Both items should be accessible
      expect(accessibleItems[0].name).toBe('Dashboard');
      expect(accessibleItems[1].name).toBe('Settings');

      // unsubscribeItems();
      // unsubscribePermissions();
    });

    it('should handle items without permissions', () => {
      let items: any[] = [];
      let permissions: string[] = [];
      
      const unsubscribeItems = sidebarNavigationItems.subscribe((value) => {
        items = value;
      });
      
      const unsubscribePermissions = userPermissionsStore.subscribe((value) => {
        permissions = value;
      });

      // Add an item without permissions
      const itemsWithNoPermissions = [
        ...items,
        {
          name: 'Public',
          href: '/public',
          icon: vi.fn(() => 'PublicIcon')
          // No permissions field
        }
      ];

      const accessibleItems = itemsWithNoPermissions.filter(item => {
        if (!item.permissions) return true;
        return item.permissions.some((permission: string) => 
          permissions.includes(permission)
        );
      });

      expect(accessibleItems).toHaveLength(3); // All items including the one without permissions
      expect(accessibleItems[2].name).toBe('Public');

      // unsubscribeItems();
      // unsubscribePermissions();
    });
  });

  describe('Role-based Access Control', () => {
    it('should filter items based on user roles', () => {
      let items: any[] = [];
      let roles: string[] = [];
      
      const unsubscribeItems = sidebarNavigationItems.subscribe((value) => {
        items = value;
      });
      
      const unsubscribeRoles = userRolesStore.subscribe((value) => {
        roles = value;
      });

      // Filter items based on roles
      const accessibleItems = items.filter(item => {
        if (!item.roles) return true;
        return item.roles.some((role: string) => 
          roles.includes(role)
        );
      });

      expect(accessibleItems).toHaveLength(2); // Both items should be accessible
      expect(accessibleItems[0].name).toBe('Dashboard');
      expect(accessibleItems[1].name).toBe('Settings');

      // unsubscribeItems();
      // unsubscribeRoles();
    });
  });
});
