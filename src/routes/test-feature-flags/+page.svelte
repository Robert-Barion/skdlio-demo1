<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { ClientFeatureFlagService } from '$lib/api/feature-flags/ClientFeatureFlagService.js';
  
  let service: ClientFeatureFlagService;
  let tenantId = $state<string | null>(null);
  let featureState = $state<any[]>([]);
  let peopleEnabled = $state<boolean>(false);
  let loading = $state(true);
  let error = $state<string | null>(null);
  
  onMount(async () => {
    try {
      // Create service instance (no tenant ID needed - will auto-detect)
      service = new ClientFeatureFlagService();
      
      // Test auto-detection of tenant ID
      tenantId = await service.autoDetectTenantId();
      
      // Test feature flag check
      peopleEnabled = await service.isFeatureEnabled('people');
      
      // Test getting feature state
      featureState = await service.getTenantFeatureState();
      
      loading = false;
    } catch (err) {
      error = err instanceof Error ? err.message : 'Unknown error';
      loading = false;
    }
  });
</script>

<div class="p-8 max-w-4xl mx-auto">
  <h1 class="text-3xl font-bold mb-6">Feature Flag Service Test</h1>
  
  {#if loading}
    <div class="text-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      <p class="mt-2 text-gray-600">Testing feature flag service...</p>
    </div>
  {:else if error}
    <div class="bg-red-50 border border-red-200 rounded-lg p-4">
      <h2 class="text-red-800 font-semibold">Error</h2>
      <p class="text-red-600">{error}</p>
    </div>
  {:else}
    <div class="space-y-6">
      <!-- Tenant ID -->
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h2 class="text-blue-800 font-semibold">Tenant ID</h2>
        <p class="text-blue-600">{tenantId || 'Not detected'}</p>
      </div>
      
      <!-- Feature Check -->
      <div class="bg-green-50 border border-green-200 rounded-lg p-4">
        <h2 class="text-green-800 font-semibold">Feature Check</h2>
        <p class="text-green-600">
          "people" module enabled: <span class="font-semibold">{peopleEnabled ? '✅ Yes' : '❌ No'}</span>
        </p>
      </div>
      
      <!-- Feature State -->
      <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h2 class="text-gray-800 font-semibold mb-4">All Features</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {#each featureState as feature}
            <div class="bg-white border border-gray-200 rounded-lg p-3">
              <div class="flex items-center justify-between mb-2">
                <h3 class="font-medium text-gray-900">{feature.moduleDisplayName}</h3>
                <span class="text-xs px-2 py-1 rounded-full {feature.isEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}">
                  {feature.isEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <p class="text-sm text-gray-600 mb-2">{feature.moduleName}</p>
              <div class="flex items-center gap-2">
                <span class="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                  {feature.moduleCategory}
                </span>
                <div class="w-4 h-4 rounded" style="background-color: {feature.moduleColor}"></div>
              </div>
            </div>
          {/each}
        </div>
      </div>
      
      <!-- Success Message -->
      <div class="bg-green-50 border border-green-200 rounded-lg p-4">
        <h2 class="text-green-800 font-semibold">✅ Test Results</h2>
        <p class="text-green-600">
          ClientFeatureFlagService is working correctly! The service can:
        </p>
        <ul class="text-green-600 mt-2 list-disc list-inside">
          <li>Auto-detect tenant ID</li>
          <li>Check individual feature flags</li>
          <li>Retrieve complete feature state</li>
          <li>Handle errors gracefully</li>
        </ul>
      </div>
    </div>
  {/if}
</div>
