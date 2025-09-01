# Feature Flags with RBAC - Usage Examples

## Overview

This document provides comprehensive usage examples for the feature flag system with RBAC integration. These examples demonstrate how to use the new Edge Function-based architecture in various scenarios.

## Quick Start

### Basic Feature Flag Check
```javascript
import { ClientFeatureFlagService } from '$lib/api/feature-flags/ClientFeatureFlagService.js';

// Initialize the service
const featureFlagService = new ClientFeatureFlagService();

// Check if a specific module is enabled
const isTimesheetsEnabled = await featureFlagService.isFeatureEnabled('timesheets');
console.log('Timesheets enabled:', isTimesheetsEnabled);

// Get all feature flags for the tenant
const allFeatureFlags = await featureFlagService.getTenantFeatureState();
console.log('All feature flags:', allFeatureFlags);
```

### RBAC Permission Check
```javascript
import { checkPermission } from '$lib/services/client-rbac.js';

// Check if user can read feature flags
const canReadFeatureFlags = await checkPermission('feature_flags:read');
if (canReadFeatureFlags) {
  // Load feature flags
  const featureFlags = await featureFlagService.getTenantFeatureState();
} else {
  console.log('User does not have permission to view feature flags');
}

// Check if user can update feature flags
const canUpdateFeatureFlags = await checkPermission('feature_flags:update');
if (canUpdateFeatureFlags) {
  // Enable feature flag
  await featureFlagService.updateFeatureFlag('timesheets', true);
} else {
  console.log('User does not have permission to update feature flags');
}
```

---

## Component Integration

### Svelte Component with Feature Flags
```svelte
<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { ClientFeatureFlagService } from '$lib/api/feature-flags/ClientFeatureFlagService.js';
  import { checkPermission } from '$lib/services/client-rbac.js';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
  
  let featureFlags = $state<any[]>([]);
  let canReadFeatureFlags = $state(false);
  let canUpdateFeatureFlags = $state(false);
  let isLoading = $state(true);
  let error = $state<string | null>(null);
  
  const featureFlagService = new ClientFeatureFlagService();
  
  onMount(async () => {
    try {
      // Check permissions
      canReadFeatureFlags = await checkPermission('feature_flags:read');
      canUpdateFeatureFlags = await checkPermission('feature_flags:update');
      
      if (canReadFeatureFlags) {
        featureFlags = await featureFlagService.getTenantFeatureState();
      } else {
        error = 'You do not have permission to view feature flags';
      }
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load feature flags';
    } finally {
      isLoading = false;
    }
  });
  
  const toggleFeatureFlag = async (moduleName: string, isEnabled: boolean) => {
    if (!canUpdateFeatureFlags) {
      alert('You do not have permission to update feature flags');
      return;
    }
    
    try {
      await featureFlagService.updateFeatureFlag(moduleName, !isEnabled);
      // Refresh the list
      featureFlags = await featureFlagService.getTenantFeatureState();
    } catch (err) {
      console.error('Failed to update feature flag:', err);
    }
  };
</script>

<div class="p-6">
  <h1 class="text-2xl font-bold mb-6">Feature Flags</h1>
  
  {#if isLoading}
    <div class="text-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      <p class="mt-2 text-gray-600">Loading feature flags...</p>
    </div>
  {:else if error}
    <div class="bg-red-50 border border-red-200 rounded-lg p-4">
      <h2 class="text-red-800 font-semibold">Error</h2>
      <p class="text-red-600">{error}</p>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {#each featureFlags as feature}
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center justify-between">
              <span>{feature.moduleDisplayName}</span>
              <div class="flex items-center gap-2">
                <span class="text-xs px-2 py-1 rounded-full {feature.isEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}">
                  {feature.isEnabled ? 'Enabled' : 'Disabled'}
                </span>
                {#if canUpdateFeatureFlags}
                  <Button
                    size="sm"
                    variant="outline"
                    on:click={() => toggleFeatureFlag(feature.moduleName, feature.isEnabled)}
                  >
                    {feature.isEnabled ? 'Disable' : 'Enable'}
                  </Button>
                {/if}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-gray-600 mb-2">{feature.moduleName}</p>
            <div class="flex items-center gap-2">
              <span class="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                {feature.moduleCategory}
              </span>
              <div class="w-4 h-4 rounded" style="background-color: {feature.moduleColor}"></div>
            </div>
          </CardContent>
        </Card>
      {/each}
    </div>
  {/if}
</div>
```

### Conditional Feature Rendering
```svelte
<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { ClientFeatureFlagService } from '$lib/api/feature-flags/ClientFeatureFlagService.js';
  import { checkPermission } from '$lib/services/client-rbac.js';
  
  let isTimesheetsEnabled = $state(false);
  let canAccessTimesheets = $state(false);
  let isLoading = $state(true);
  
  const featureFlagService = new ClientFeatureFlagService();
  
  onMount(async () => {
    try {
      // Check if timesheets feature is enabled
      isTimesheetsEnabled = await featureFlagService.isFeatureEnabled('timesheets');
      
      // Check if user has permission to access timesheets
      canAccessTimesheets = await checkPermission('timesheets:read');
    } catch (err) {
      console.error('Failed to check feature flags:', err);
    } finally {
      isLoading = false;
    }
  });
</script>

{#if isLoading}
  <div class="animate-pulse">
    <div class="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
    <div class="h-32 bg-gray-200 rounded"></div>
  </div>
{:else if isTimesheetsEnabled && canAccessTimesheets}
  <!-- Timesheets Feature -->
  <div class="bg-white border border-gray-200 rounded-lg p-6">
    <h2 class="text-xl font-semibold mb-4">Timesheets</h2>
    <p class="text-gray-600 mb-4">Track your work hours and manage your time.</p>
    
    <!-- Timesheets Component -->
    <TimesheetsComponent />
  </div>
{:else if isTimesheetsEnabled && !canAccessTimesheets}
  <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
    <h3 class="text-yellow-800 font-semibold">Access Restricted</h3>
    <p class="text-yellow-600">The timesheets feature is enabled but you don't have permission to access it.</p>
  </div>
{:else}
  <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
    <h3 class="text-gray-800 font-semibold">Feature Disabled</h3>
    <p class="text-gray-600">The timesheets feature is currently disabled for your organization.</p>
  </div>
{/if}
```

---

## Server-Side Usage

### SvelteKit Server Function
```typescript
// src/routes/api/feature-flags/+server.ts
import { json } from '@sveltejs/kit';
import { FeatureFlagService } from '$lib/api/feature-flags/FeatureFlagService.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ request, locals }) => {
  try {
    const user = locals.user;
    if (!user) {
      return json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    
    // Initialize service with Edge Functions enabled
    const featureFlagService = new FeatureFlagService(true);
    
    // Get feature flags for the user's tenant
    const featureFlags = await featureFlagService.getTenantFeatureState('default-tenant');
    
    return json({
      success: true,
      data: featureFlags,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Feature flags error:', error);
    return json(
      { success: false, error: 'Failed to load feature flags' },
      { status: 500 }
    );
  }
};

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    const user = locals.user;
    if (!user) {
      return json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    
    const { moduleName, isEnabled, config } = await request.json();
    
    // Initialize service with Edge Functions enabled
    const featureFlagService = new FeatureFlagService(true);
    
    // Update feature flag
    const result = await featureFlagService.updateFeatureFlag(
      'default-tenant',
      moduleName,
      isEnabled,
      config
    );
    
    return json({
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Feature flag update error:', error);
    return json(
      { success: false, error: 'Failed to update feature flag' },
      { status: 500 }
    );
  }
};
```

### Page Load Function
```typescript
// src/routes/app/dashboard/+page.server.ts
import type { PageServerLoad } from './$types';
import { FeatureFlagService } from '$lib/api/feature-flags/FeatureFlagService.js';

export const load: PageServerLoad = async ({ locals }) => {
  const user = locals.user;
  if (!user) {
    return {
      featureFlags: [],
      permissions: [],
      error: 'User not authenticated'
    };
  }
  
  try {
    // Initialize service with Edge Functions enabled
    const featureFlagService = new FeatureFlagService(true);
    
    // Get feature flags for the user's tenant
    const featureFlags = await featureFlagService.getTenantFeatureState('default-tenant');
    
    // Get user permissions
    const { data: permissions } = await locals.supabase.rpc('get_user_permissions_simple', {
      user_uuid: user.id,
      tenant_id: 'default-tenant'
    });
    
    return {
      featureFlags,
      permissions: permissions || [],
      user: {
        id: user.id,
        email: user.email
      }
    };
  } catch (error) {
    console.error('Dashboard load error:', error);
    return {
      featureFlags: [],
      permissions: [],
      error: 'Failed to load dashboard data'
    };
  }
};
```

---

## Advanced Usage Patterns

### Feature Flag with Configuration
```javascript
// Check feature flag with configuration
const timesheetsConfig = await featureFlagService.getFeatureConfig('timesheets');
console.log('Timesheets config:', timesheetsConfig);

// Use configuration in component
if (timesheetsConfig.allowOvertime) {
  // Show overtime options
  showOvertimeInput = true;
  maxHoursPerDay = timesheetsConfig.maxHoursPerDay || 8;
}

// Update feature flag with configuration
await featureFlagService.updateFeatureFlag('timesheets', true, {
  allowOvertime: true,
  maxHoursPerDay: 12,
  requireApproval: false
});
```

### Batch Feature Flag Operations
```javascript
// Check multiple feature flags efficiently
const modules = ['timesheets', 'roster', 'schedules', 'reports'];
const featureStates = await Promise.all(
  modules.map(module => featureFlagService.isFeatureEnabled(module))
);

const enabledModules = modules.filter((_, index) => featureStates[index]);
console.log('Enabled modules:', enabledModules);

// Batch update multiple feature flags
const updates = [
  { moduleName: 'timesheets', isEnabled: true },
  { moduleName: 'roster', isEnabled: false },
  { moduleName: 'schedules', isEnabled: true }
];

await Promise.all(
  updates.map(update => 
    featureFlagService.updateFeatureFlag(update.moduleName, update.isEnabled)
  )
);
```

### Caching Strategy
```javascript
// Custom caching implementation
class CachedFeatureFlagService extends ClientFeatureFlagService {
  constructor(tenantId, cacheDuration = 5 * 60 * 1000) {
    super(tenantId);
    this.cacheDuration = cacheDuration;
  }
  
  async getTenantFeatureState() {
    const cacheKey = `feature-flags:${this.tenantId}`;
    const cached = localStorage.getItem(cacheKey);
    
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < this.cacheDuration) {
        return data;
      }
    }
    
    const data = await super.getTenantFeatureState();
    localStorage.setItem(cacheKey, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
    
    return data;
  }
  
  async updateFeatureFlag(moduleName, isEnabled, config = {}) {
    const result = await super.updateFeatureFlag(moduleName, isEnabled, config);
    
    // Invalidate cache after update
    const cacheKey = `feature-flags:${this.tenantId}`;
    localStorage.removeItem(cacheKey);
    
    return result;
  }
}

// Usage
const cachedService = new CachedFeatureFlagService('default-tenant', 10 * 60 * 1000); // 10 minutes
const featureFlags = await cachedService.getTenantFeatureState();
```

### Error Handling and Retry Logic
```javascript
// Robust error handling with retry logic
class ResilientFeatureFlagService extends ClientFeatureFlagService {
  constructor(tenantId, maxRetries = 3) {
    super(tenantId);
    this.maxRetries = maxRetries;
  }
  
  async getTenantFeatureState() {
    let lastError;
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        return await super.getTenantFeatureState();
      } catch (error) {
        lastError = error;
        console.warn(`Feature flag fetch attempt ${attempt} failed:`, error);
        
        if (attempt < this.maxRetries) {
          // Exponential backoff
          await new Promise(resolve => 
            setTimeout(resolve, Math.pow(2, attempt) * 1000)
          );
        }
      }
    }
    
    // All retries failed, return fallback data
    console.error('All feature flag fetch attempts failed, using fallback');
    return this.getFallbackFeatureState();
  }
  
  getFallbackFeatureState() {
    // Return safe default feature flags
    return [
      {
        moduleName: 'timesheets',
        moduleDisplayName: 'Timesheets',
        moduleCategory: 'time-tracking',
        moduleColor: '#3B82F6',
        isEnabled: false,
        config: {}
      },
      {
        moduleName: 'roster',
        moduleDisplayName: 'Roster Management',
        moduleCategory: 'scheduling',
        moduleColor: '#10B981',
        isEnabled: false,
        config: {}
      }
    ];
  }
}

// Usage
const resilientService = new ResilientFeatureFlagService('default-tenant', 3);
const featureFlags = await resilientService.getTenantFeatureState();
```

---

## Testing Examples

### Unit Tests
```javascript
// src/test/feature-flags.test.js
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ClientFeatureFlagService } from '$lib/api/feature-flags/ClientFeatureFlagService.js';

// Mock fetch
global.fetch = vi.fn();

describe('ClientFeatureFlagService', () => {
  let service;
  
  beforeEach(() => {
    service = new ClientFeatureFlagService('test-tenant');
    vi.clearAllMocks();
  });
  
  it('should check if feature is enabled', async () => {
    const mockResponse = {
      success: true,
      data: { isEnabled: true }
    };
    
    fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse)
    });
    
    const result = await service.isFeatureEnabled('timesheets');
    expect(result).toBe(true);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/feature-flags-check-module'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ moduleName: 'timesheets' })
      })
    );
  });
  
  it('should handle permission errors', async () => {
    const mockResponse = {
      success: false,
      error: 'Insufficient permissions. Required: feature_flags:read'
    };
    
    fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse)
    });
    
    await expect(service.getTenantFeatureState()).rejects.toThrow(
      'Insufficient permissions. Required: feature_flags:read'
    );
  });
});
```

### Integration Tests
```javascript
// src/test/integration/feature-flags-workflow.test.js
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createClient } from '@supabase/supabase-js';

describe('Feature Flags Integration', () => {
  let supabase;
  let testUser;
  
  beforeAll(async () => {
    supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY
    );
    
    // Create test user
    const { data: { user }, error } = await supabase.auth.signUp({
      email: 'test@example.com',
      password: 'testpassword123'
    });
    
    testUser = user;
  });
  
  afterAll(async () => {
    // Cleanup test user
    if (testUser) {
      await supabase.auth.admin.deleteUser(testUser.id);
    }
  });
  
  it('should complete feature flag workflow', async () => {
    // 1. Check initial state
    const { data: initialFlags } = await supabase.rpc('get_tenant_feature_state', {
      tenant_id: 'default-tenant'
    });
    
    expect(Array.isArray(initialFlags)).toBe(true);
    
    // 2. Enable a feature flag
    const { data: enableResult } = await supabase.rpc('enable_feature', {
      tenant_id: 'default-tenant',
      module_name: 'timesheets',
      config: { allowOvertime: true }
    });
    
    expect(enableResult).toBe(true);
    
    // 3. Verify feature is enabled
    const { data: checkResult } = await supabase.rpc('is_feature_enabled', {
      tenant_id: 'default-tenant',
      module_name: 'timesheets'
    });
    
    expect(checkResult).toBe(true);
    
    // 4. Check audit log
    const { data: auditLogs } = await supabase.rpc('get_feature_flag_audit_logs', {
      tenant_id: 'default-tenant',
      limit: 10
    });
    
    expect(auditLogs.length).toBeGreaterThan(0);
    expect(auditLogs[0].action).toBe('enable');
    expect(auditLogs[0].module_name).toBe('timesheets');
  });
});
```

---

## Performance Optimization

### Lazy Loading
```javascript
// Lazy load feature flags only when needed
class LazyFeatureFlagService extends ClientFeatureFlagService {
  constructor(tenantId) {
    super(tenantId);
    this.cache = new Map();
    this.loading = new Map();
  }
  
  async isFeatureEnabled(moduleName) {
    // Check cache first
    if (this.cache.has(moduleName)) {
      return this.cache.get(moduleName);
    }
    
    // Check if already loading
    if (this.loading.has(moduleName)) {
      return this.loading.get(moduleName);
    }
    
    // Load feature flag
    const loadingPromise = super.isFeatureEnabled(moduleName);
    this.loading.set(moduleName, loadingPromise);
    
    try {
      const result = await loadingPromise;
      this.cache.set(moduleName, result);
      return result;
    } finally {
      this.loading.delete(moduleName);
    }
  }
  
  invalidateCache(moduleName) {
    this.cache.delete(moduleName);
  }
  
  invalidateAllCache() {
    this.cache.clear();
  }
}
```

### Preloading Critical Features
```javascript
// Preload critical feature flags on app startup
class PreloadedFeatureFlagService extends ClientFeatureFlagService {
  constructor(tenantId, criticalModules = []) {
    super(tenantId);
    this.criticalModules = criticalModules;
    this.preloaded = false;
  }
  
  async preloadCriticalFeatures() {
    if (this.preloaded) return;
    
    const promises = this.criticalModules.map(module => 
      this.isFeatureEnabled(module)
    );
    
    await Promise.all(promises);
    this.preloaded = true;
  }
  
  async isFeatureEnabled(moduleName) {
    // Ensure critical features are preloaded
    if (this.criticalModules.includes(moduleName) && !this.preloaded) {
      await this.preloadCriticalFeatures();
    }
    
    return super.isFeatureEnabled(moduleName);
  }
}

// Usage
const service = new PreloadedFeatureFlagService('default-tenant', [
  'timesheets',
  'roster',
  'schedules'
]);

// Preload on app startup
await service.preloadCriticalFeatures();
```

---

## Best Practices

### 1. **Always Check Permissions**
```javascript
// Good: Check permissions before operations
const canUpdate = await checkPermission('feature_flags:update');
if (canUpdate) {
  await featureFlagService.updateFeatureFlag('timesheets', true);
} else {
  showPermissionError();
}

// Bad: Assume permissions
await featureFlagService.updateFeatureFlag('timesheets', true); // May fail
```

### 2. **Handle Errors Gracefully**
```javascript
// Good: Proper error handling
try {
  const isEnabled = await featureFlagService.isFeatureEnabled('timesheets');
  if (isEnabled) {
    showTimesheetsFeature();
  }
} catch (error) {
  console.error('Feature flag check failed:', error);
  // Fallback to disabled state
  showTimesheetsFeature(false);
}
```

### 3. **Use Appropriate Caching**
```javascript
// Good: Cache with invalidation
const featureFlags = await featureFlagService.getTenantFeatureState();
// Cache for 5 minutes, invalidate on updates

// Bad: No caching
const featureFlags = await featureFlagService.getTenantFeatureState(); // Called on every render
```

### 4. **Validate Input**
```javascript
// Good: Validate module names
const validModules = ['timesheets', 'roster', 'schedules'];
if (!validModules.includes(moduleName)) {
  throw new Error(`Invalid module name: ${moduleName}`);
}

// Bad: No validation
await featureFlagService.isFeatureEnabled(moduleName); // May fail with invalid input
```

### 5. **Monitor Performance**
```javascript
// Good: Monitor feature flag performance
const start = performance.now();
const isEnabled = await featureFlagService.isFeatureEnabled('timesheets');
const duration = performance.now() - start;

if (duration > 1000) {
  console.warn('Feature flag check took too long:', duration);
}
```

---

## Migration from Old System

### Gradual Migration
```javascript
// Hybrid approach during migration
class MigrationFeatureFlagService {
  constructor(tenantId, useNewSystem = false) {
    this.tenantId = tenantId;
    this.useNewSystem = useNewSystem;
    this.oldService = new OldFeatureFlagService(tenantId);
    this.newService = new ClientFeatureFlagService(tenantId);
  }
  
  async isFeatureEnabled(moduleName) {
    if (this.useNewSystem) {
      return this.newService.isFeatureEnabled(moduleName);
    } else {
      return this.oldService.isFeatureEnabled(moduleName);
    }
  }
  
  async getTenantFeatureState() {
    if (this.useNewSystem) {
      return this.newService.getTenantFeatureState();
    } else {
      return this.oldService.getTenantFeatureState();
    }
  }
  
  // Enable new system for specific users
  enableNewSystem() {
    this.useNewSystem = true;
  }
}

// Usage with feature flag for migration
const migrationService = new MigrationFeatureFlagService('default-tenant');
const useNewSystem = await migrationService.isFeatureEnabled('new-feature-flag-system');

if (useNewSystem) {
  migrationService.enableNewSystem();
}
```

This comprehensive usage guide provides examples for all common scenarios and best practices for using the feature flag system with RBAC integration.
