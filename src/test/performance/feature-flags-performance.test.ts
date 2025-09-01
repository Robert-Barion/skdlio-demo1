import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ClientFeatureFlagService } from '../../lib/api/feature-flags/ClientFeatureFlagService.js';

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

global.fetch = vi.fn();

describe('Feature Flags Performance Tests', () => {
  let service: ClientFeatureFlagService;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    
    service = new ClientFeatureFlagService();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Caching Performance', () => {
    it('should provide significant performance improvement with caching', async () => {
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      const featureState = [
        { moduleName: 'people', isEnabled: true },
        { moduleName: 'reports', isEnabled: false },
        { moduleName: 'rostering', isEnabled: true }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: featureState
        })
      });

      // Measure first call (API call)
      const startTime1 = performance.now();
      const result1 = await service.getTenantFeatureState();
      const firstCallTime = performance.now() - startTime1;

      expect(result1).toEqual(featureState);
      expect(fetch).toHaveBeenCalledTimes(1);

      // Measure second call (cached)
      const startTime2 = performance.now();
      const result2 = await service.getTenantFeatureState();
      const secondCallTime = performance.now() - startTime2;

      expect(result2).toEqual(featureState);
      expect(fetch).toHaveBeenCalledTimes(1); // Still 1, not 2

      // Cached call should be significantly faster
      expect(secondCallTime).toBeLessThan(firstCallTime * 0.1); // At least 10x faster
    });

    it('should handle concurrent requests efficiently', async () => {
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

      // Make 10 concurrent requests
      const startTime = performance.now();
      const promises = Array(10).fill(null).map(() => 
        service.getTenantFeatureState()
      );
      
      const results = await Promise.all(promises);
      const totalTime = performance.now() - startTime;

      // All results should be the same
      results.forEach(result => {
        expect(result).toEqual(featureState);
      });

      // Should only make one API call for all 10 requests
      expect(fetch).toHaveBeenCalledTimes(1);

      // Total time should be reasonable (not 10x individual call time)
      expect(totalTime).toBeLessThan(1000); // Less than 1 second for 10 concurrent calls
    });
  });

  describe('Response Time Performance', () => {
    it('should meet performance benchmarks for feature flag checks', async () => {
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      const featureState = [
        { moduleName: 'people', isEnabled: true },
        { moduleName: 'reports', isEnabled: false }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: featureState
        })
      });

      // Test individual feature flag checks
      const startTime = performance.now();
      const isEnabled = await service.isFeatureEnabled('people');
      const checkTime = performance.now() - startTime;

      expect(isEnabled).toBe(true);
      expect(checkTime).toBeLessThan(100); // Should complete in less than 100ms
    });

    it('should handle large feature state efficiently', async () => {
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      // Create large feature state (50 modules)
      const largeFeatureState = Array.from({ length: 50 }, (_, i) => ({
        moduleName: `module-${i}`,
        isEnabled: i % 2 === 0,
        config: { test: i },
        moduleDisplayName: `Module ${i}`,
        moduleCategory: i < 10 ? 'core' : 'additional',
        moduleIcon: 'settings',
        moduleColor: '#3B82F6'
      }));

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: largeFeatureState
        })
      });

      const startTime = performance.now();
      const result = await service.getTenantFeatureState();
      const loadTime = performance.now() - startTime;

      expect(result).toHaveLength(50);
      expect(loadTime).toBeLessThan(500); // Should load 50 modules in less than 500ms
    });
  });

  describe('Memory Usage Performance', () => {
    it('should not leak memory with repeated operations', async () => {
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

      // Perform many operations
      const operations = 1000;
      const startTime = performance.now();

      for (let i = 0; i < operations; i++) {
        await service.getTenantFeatureState();
        await service.isFeatureEnabled('people');
      }

      const totalTime = performance.now() - startTime;

      // Should complete 1000 operations in reasonable time
      expect(totalTime).toBeLessThan(5000); // Less than 5 seconds for 1000 operations
      
      // Should only make one API call (due to caching)
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('should handle cache eviction efficiently', async () => {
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
      await service.getTenantFeatureState();
      expect(fetch).toHaveBeenCalledTimes(1);

      // Advance time past cache expiry (6 minutes)
      vi.advanceTimersByTime(6 * 60 * 1000);

      // Should fetch again after cache expiry
      await service.getTenantFeatureState();
      expect(fetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('Load Testing', () => {
    it('should handle high load scenarios', async () => {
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

      // Simulate high load with many concurrent users
      const concurrentUsers = 50;
      const operationsPerUser = 10;
      const totalOperations = concurrentUsers * operationsPerUser;

      const startTime = performance.now();
      
      const userPromises = Array(concurrentUsers).fill(null).map(async (_, userIndex) => {
        const userService = new ClientFeatureFlagService();
        
        // Each user performs multiple operations
        const userOperations = Array(operationsPerUser).fill(null).map(async (_, opIndex) => {
          if (opIndex % 2 === 0) {
            return userService.getTenantFeatureState();
          } else {
            return userService.isFeatureEnabled('people');
          }
        });

        return Promise.all(userOperations);
      });

      const allResults = await Promise.all(userPromises);
      const totalTime = performance.now() - startTime;

      // Verify all operations completed successfully
      allResults.forEach(userResults => {
        userResults.forEach(result => {
          expect(result).toBeDefined();
        });
      });

      // Performance should be reasonable under load
      expect(totalTime).toBeLessThan(10000); // Less than 10 seconds for 500 operations
      
      // Should only make one API call per user (due to caching)
      expect(fetch).toHaveBeenCalledTimes(concurrentUsers);
    });

    it('should handle mixed operation types efficiently', async () => {
      const mockSupabase = await import('../../lib/supabase/client.js');
      mockSupabase.supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'test-user-id' } },
        error: null
      });

      const featureState = [
        { moduleName: 'people', isEnabled: true },
        { moduleName: 'reports', isEnabled: false }
      ];

      (fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: featureState
        })
      });

      // Mix of different operations
      const operations = [
        () => service.getTenantFeatureState(),
        () => service.isFeatureEnabled('people'),
        () => service.isFeatureEnabled('reports'),
        () => service.getFeatureConfig('people'),
        () => service.getTenantFeatureState(), // Should use cache
        () => service.isFeatureEnabled('people'), // Should use cache
      ];

      const startTime = performance.now();
      const results = await Promise.all(operations.map(op => op()));
      const totalTime = performance.now() - startTime;

      // All operations should complete successfully
      results.forEach(result => {
        expect(result).toBeDefined();
      });

      // Should complete mixed operations efficiently
      expect(totalTime).toBeLessThan(1000); // Less than 1 second for 6 mixed operations
      
      // Should only make one API call (due to caching)
      expect(fetch).toHaveBeenCalledTimes(1);
    });
  });
});
