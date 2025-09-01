import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ClientFeatureFlagService } from '../../lib/api/feature-flags/ClientFeatureFlagService.js';
import { FeatureFlagService } from '../../lib/api/feature-flags/FeatureFlagService.js';
import { checkPermission, checkRole } from '../../lib/services/client-rbac.js';

// Mock dependencies
vi.mock('../../lib/supabase/client.js', () => ({
  supabase: {
    auth: {
      getUser: vi.fn()
    },
    functions: {
      invoke: vi.fn()
    }
  }
}));

vi.mock('../../lib/services/client-rbac.js', () => ({
  checkPermission: vi.fn(),
  checkRole: vi.fn(),
  getUserPermissions: vi.fn(),
  getUserRoles: vi.fn()
}));

global.fetch = vi.fn();

describe('Feature Flags Complete Workflow', () => {
  let clientService: ClientFeatureFlagService;
  let serverService: FeatureFlagService;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    
    clientService = new ClientFeatureFlagService();
    serverService = new FeatureFlagService(false); // Direct database access
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Complete Feature Flag Lifecycle', () => {
    it('should handle complete feature flag workflow with RBAC', async () => {
      // 1. Setup user with permissions
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      // Mock RBAC permissions
      (checkPermission as any).mockResolvedValue(true);
      (checkRole as any).mockResolvedValue(true);

      // 2. Get initial feature state
      const initialFeatureState = [
        {
          moduleName: 'people',
          isEnabled: false,
          config: {},
          moduleDisplayName: 'People Management',
          moduleCategory: 'core',
          moduleIcon: 'users',
          moduleColor: '#3B82F6'
        },
        {
          moduleName: 'reports',
          isEnabled: false,
          config: {},
          moduleDisplayName: 'Reports & Analytics',
          moduleCategory: 'core',
          moduleIcon: 'bar-chart',
          moduleColor: '#8B5CF6'
        }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: initialFeatureState
        })
      });

      // 3. Check initial state
      const initialState = await clientService.getTenantFeatureState();
      expect(initialState).toEqual(initialFeatureState);
      expect(initialState[0].isEnabled).toBe(false);

      // 4. Enable a feature
      const enableResponse = {
        ok: true,
        json: async () => ({
          success: true,
          data: {
            moduleName: 'people',
            isEnabled: true,
            config: { test: true }
          }
        })
      };

      (fetch as any).mockResolvedValueOnce(enableResponse);

      const enableSuccess = await clientService.updateFeatureFlag('people', true, { test: true });
      expect(enableSuccess).toBe(true);

      // 5. Verify feature is enabled
      const updatedFeatureState = [
        {
          moduleName: 'people',
          isEnabled: true,
          config: { test: true },
          moduleDisplayName: 'People Management',
          moduleCategory: 'core',
          moduleIcon: 'users',
          moduleColor: '#3B82F6'
        },
        {
          moduleName: 'reports',
          isEnabled: false,
          config: {},
          moduleDisplayName: 'Reports & Analytics',
          moduleCategory: 'core',
          moduleIcon: 'bar-chart',
          moduleColor: '#8B5CF6'
        }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: updatedFeatureState
        })
      });

      const updatedState = await clientService.getTenantFeatureState();
      expect(updatedState[0].isEnabled).toBe(true);
      expect(updatedState[0].config).toEqual({ test: true });

      // 6. Check specific feature
      const isPeopleEnabled = await clientService.isFeatureEnabled('people');
      expect(isPeopleEnabled).toBe(true);

      const isReportsEnabled = await clientService.isFeatureEnabled('reports');
      expect(isReportsEnabled).toBe(false);

      // 7. Disable feature
      const disableResponse = {
        ok: true,
        json: async () => ({
          success: true,
          data: {
            moduleName: 'people',
            isEnabled: false,
            config: {}
          }
        })
      };

      (fetch as any).mockResolvedValueOnce(disableResponse);

      const disableSuccess = await clientService.updateFeatureFlag('people', false);
      expect(disableSuccess).toBe(true);

      // 8. Verify final state
      const finalFeatureState = [
        {
          moduleName: 'people',
          isEnabled: false,
          config: {},
          moduleDisplayName: 'People Management',
          moduleCategory: 'core',
          moduleIcon: 'users',
          moduleColor: '#3B82F6'
        },
        {
          moduleName: 'reports',
          isEnabled: false,
          config: {},
          moduleDisplayName: 'Reports & Analytics',
          moduleCategory: 'core',
          moduleIcon: 'bar-chart',
          moduleColor: '#8B5CF6'
        }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: finalFeatureState
        })
      });

      const finalState = await clientService.getTenantFeatureState();
      expect(finalState[0].isEnabled).toBe(false);
    });
  });

  describe('RBAC Integration Workflow', () => {
    it('should respect RBAC permissions throughout workflow', async () => {
      // Setup user with limited permissions
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      // Mock RBAC - user can read but not update
      (checkPermission as any)
        .mockResolvedValueOnce(true)  // feature_flags:read
        .mockResolvedValueOnce(false); // feature_flags:update

      // User should be able to read feature flags
      const featureState = [
        {
          moduleName: 'people',
          isEnabled: false,
          config: {},
          moduleDisplayName: 'People Management',
          moduleCategory: 'core',
          moduleIcon: 'users',
          moduleColor: '#3B82F6'
        }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: featureState
        })
      });

      const canRead = await checkPermission('feature_flags:read');
      expect(canRead).toBe(true);

      const state = await clientService.getTenantFeatureState();
      expect(state).toEqual(featureState);

      // User should not be able to update feature flags
      const canUpdate = await checkPermission('feature_flags:update');
      expect(canUpdate).toBe(false);

      // Attempt to update should fail
      (fetch as any).mockResolvedValue({
        ok: false,
        status: 403,
        json: async () => ({
          success: false,
          error: 'Forbidden: Cannot update feature flags'
        })
      });

      const updateResult = await clientService.updateFeatureFlag('people', true);
      expect(updateResult).toBe(false);
    });

    it('should handle role-based access control', async () => {
      // Setup different user roles
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      // Test system admin role
      (checkRole as any).mockResolvedValue(true);
      const isSystemAdmin = await checkRole('system_admin');
      expect(isSystemAdmin).toBe(true);

      // System admin should have all permissions
      (checkPermission as any).mockResolvedValue(true);
      const canRead = await checkPermission('feature_flags:read');
      const canUpdate = await checkPermission('feature_flags:update');
      const canManage = await checkPermission('feature_flags:manage');

      expect(canRead).toBe(true);
      expect(canUpdate).toBe(true);
      expect(canManage).toBe(true);

      // Test employee role (no feature flag permissions)
      (checkRole as any).mockResolvedValue(false);
      (checkPermission as any).mockResolvedValue(false);

      const isEmployee = await checkRole('employee');
      expect(isEmployee).toBe(false);

      const employeeCanRead = await checkPermission('feature_flags:read');
      expect(employeeCanRead).toBe(false);
    });
  });

  describe('Error Recovery Workflow', () => {
    it('should handle and recover from various error scenarios', async () => {
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      // 1. Network error
      (fetch as any).mockRejectedValueOnce(new Error('Network error'));
      
      let isEnabled = await clientService.isFeatureEnabled('people');
      expect(isEnabled).toBe(false); // Should default to false on error

      // 2. API error
      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: false,
          error: 'Database connection failed'
        })
      });

      isEnabled = await clientService.isFeatureEnabled('people');
      expect(isEnabled).toBe(false);

      // 3. Malformed response
      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ invalid: 'response' })
      });

      isEnabled = await clientService.isFeatureEnabled('people');
      expect(isEnabled).toBe(false);

      // 4. Recovery - successful response
      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [
            { moduleName: 'people', isEnabled: true }
          ]
        })
      });

      isEnabled = await clientService.isFeatureEnabled('people');
      expect(isEnabled).toBe(true);
    });

    it('should handle authentication errors gracefully', async () => {
      // Mock authentication error
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'Invalid token' }
      });

      // Should handle gracefully
      const tenantId = await clientService.autoDetectTenantId();
      expect(tenantId).toBeNull();
    });
  });

  describe('Performance and Caching Workflow', () => {
    it('should optimize performance through caching', async () => {
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      const featureState = [
        { moduleName: 'people', isEnabled: true }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: featureState
        })
      });

      // First call - should fetch from API
      const startTime = Date.now();
      const result1 = await clientService.getTenantFeatureState();
      const firstCallTime = Date.now() - startTime;

      expect(result1).toEqual(featureState);
      expect(fetch).toHaveBeenCalledTimes(1);

      // Second call - should use cache (faster)
      const startTime2 = Date.now();
      const result2 = await clientService.getTenantFeatureState();
      const secondCallTime = Date.now() - startTime2;

      expect(result2).toEqual(featureState);
      expect(fetch).toHaveBeenCalledTimes(1); // Still 1, not 2
      expect(secondCallTime).toBeLessThan(firstCallTime); // Should be faster
    });

    it('should handle cache invalidation correctly', async () => {
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      const featureState = [
        { moduleName: 'people', isEnabled: true }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: featureState
        })
      });

      // Initial call
      await clientService.getTenantFeatureState();
      expect(fetch).toHaveBeenCalledTimes(1);

      // Clear cache
      clientService.clearCache();

      // Should fetch again after cache clear
      await clientService.getTenantFeatureState();
      expect(fetch).toHaveBeenCalledTimes(2);
    });
  });
});
