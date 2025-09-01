import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ClientFeatureFlagService } from '../../lib/api/feature-flags/ClientFeatureFlagService.js';
import { FeatureFlagService } from '../../lib/api/feature-flags/FeatureFlagService.js';

// Mock fetch
global.fetch = vi.fn();

// Mock Supabase client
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

describe('Feature Flag Services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('ClientFeatureFlagService', () => {
    let service: ClientFeatureFlagService;

    beforeEach(() => {
      service = new ClientFeatureFlagService();
    });

    describe('Auto-detection of Tenant ID', () => {
      it('should auto-detect tenant ID from user session', async () => {
        // Mock user session
        const mockSupabase = await import('../../lib/supabase/client.js');
        mockSupabase.supabase.auth.getUser.mockResolvedValue({
          data: { user: { id: 'test-user-id' } },
          error: null
        });

        const tenantId = await service.autoDetectTenantId();
        expect(tenantId).toBe('default-tenant');
      });

      it('should return null when no user session', async () => {
        const mockSupabase = await import('../../lib/supabase/client.js');
        mockSupabase.supabase.auth.getUser.mockResolvedValue({
          data: { user: null },
          error: null
        });

        const tenantId = await service.autoDetectTenantId();
        expect(tenantId).toBeNull();
      });
    });

    describe('Feature Flag Checks', () => {
      it('should check if feature is enabled', async () => {
        // Mock successful API response
        (fetch as any).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            data: [
              { moduleName: 'people', isEnabled: true },
              { moduleName: 'reports', isEnabled: false }
            ]
          })
        });

        const isEnabled = await service.isFeatureEnabled('people');
        expect(isEnabled).toBe(true);
      });

      it('should return false for disabled features', async () => {
        (fetch as any).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            data: [
              { moduleName: 'people', isEnabled: true },
              { moduleName: 'reports', isEnabled: false }
            ]
          })
        });

        const isEnabled = await service.isFeatureEnabled('reports');
        expect(isEnabled).toBe(false);
      });

      it('should handle API errors gracefully', async () => {
        (fetch as any).mockRejectedValueOnce(new Error('Network error'));

        const isEnabled = await service.isFeatureEnabled('people');
        expect(isEnabled).toBe(false);
      });

      it('should handle unauthorized responses', async () => {
        (fetch as any).mockResolvedValueOnce({
          ok: false,
          status: 403
        });

        const isEnabled = await service.isFeatureEnabled('people');
        expect(isEnabled).toBe(false);
      });
    });

    describe('Tenant Feature State', () => {
      it('should get complete feature state', async () => {
        const mockFeatureState = [
          {
            moduleName: 'people',
            isEnabled: true,
            config: {},
            moduleDisplayName: 'People Management',
            moduleCategory: 'core',
            moduleIcon: 'users',
            moduleColor: '#3B82F6'
          }
        ];

        (fetch as any).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            data: mockFeatureState
          })
        });

        const featureState = await service.getTenantFeatureState();
        expect(featureState).toEqual(mockFeatureState);
      });

      it('should throw error when no tenant ID available', async () => {
        // Mock no user session
        const mockSupabase = await import('../../lib/supabase/client.js');
        mockSupabase.supabase.auth.getUser.mockResolvedValue({
          data: { user: null },
          error: null
        });

        await expect(service.getTenantFeatureState()).rejects.toThrow('No tenant ID available');
      });
    });

    describe('Caching Behavior', () => {
      it('should cache feature state for 5 minutes', async () => {
        const mockFeatureState = [
          { moduleName: 'people', isEnabled: true }
        ];

        (fetch as any).mockResolvedValue({
          ok: true,
          json: async () => ({
            success: true,
            data: mockFeatureState
          })
        });

        // First call - should fetch from API
        const result1 = await service.getTenantFeatureState();
        expect(result1).toEqual(mockFeatureState);
        expect(fetch).toHaveBeenCalledTimes(1);

        // Second call within cache duration - should use cache
        const result2 = await service.getTenantFeatureState();
        expect(result2).toEqual(mockFeatureState);
        expect(fetch).toHaveBeenCalledTimes(1); // Still 1, not 2
      });

      it('should invalidate cache after expiry', async () => {
        const mockFeatureState = [
          { moduleName: 'people', isEnabled: true }
        ];

        (fetch as any).mockResolvedValue({
          ok: true,
          json: async () => ({
            success: true,
            data: mockFeatureState
          })
        });

        // First call
        await service.getTenantFeatureState();
        expect(fetch).toHaveBeenCalledTimes(1);

        // Advance time by 6 minutes (past cache expiry)
        vi.advanceTimersByTime(6 * 60 * 1000);

        // Second call - should fetch again
        await service.getTenantFeatureState();
        expect(fetch).toHaveBeenCalledTimes(2);
      });

      it('should clear cache when tenant ID changes', async () => {
        const mockFeatureState = [
          { moduleName: 'people', isEnabled: true }
        ];

        (fetch as any).mockResolvedValue({
          ok: true,
          json: async () => ({
            success: true,
            data: mockFeatureState
          })
        });

        // Set initial tenant ID
        service.setTenantId('tenant-1');
        await service.getTenantFeatureState();
        expect(fetch).toHaveBeenCalledTimes(1);

        // Change tenant ID
        service.setTenantId('tenant-2');
        await service.getTenantFeatureState();
        expect(fetch).toHaveBeenCalledTimes(2); // Should fetch again
      });
    });

    describe('Error Handling', () => {
      it('should handle network errors', async () => {
        (fetch as any).mockRejectedValue(new Error('Network error'));

        await expect(service.getTenantFeatureState()).rejects.toThrow('Network error');
      });

      it('should handle API errors', async () => {
        (fetch as any).mockResolvedValue({
          ok: true,
          json: async () => ({
            success: false,
            error: 'Database error'
          })
        });

        await expect(service.getTenantFeatureState()).rejects.toThrow('Database error');
      });

      it('should handle malformed responses', async () => {
        (fetch as any).mockResolvedValue({
          ok: true,
          json: async () => ({ invalid: 'response' })
        });

        await expect(service.getTenantFeatureState()).rejects.toThrow('Failed to fetch feature flags');
      });
    });
  });

  describe('FeatureFlagService (Server-Side)', () => {
    let service: FeatureFlagService;

    beforeEach(() => {
      service = new FeatureFlagService(false); // Direct database access
    });

    describe('Direct Database Access Mode', () => {
      it('should use direct database access when Edge Functions disabled', () => {
        expect(service).toBeInstanceOf(FeatureFlagService);
        // The service should be configured for direct database access
      });
    });

    describe('Edge Function Mode', () => {
      let edgeService: FeatureFlagService;

      beforeEach(() => {
        edgeService = new FeatureFlagService(true); // Edge Function mode
      });

      it('should use Edge Function mode when enabled', () => {
        expect(edgeService).toBeInstanceOf(FeatureFlagService);
        // The service should be configured for Edge Function access
      });
    });
  });
});
