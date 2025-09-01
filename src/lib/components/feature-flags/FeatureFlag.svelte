<script lang="ts">
  import { onMount } from 'svelte';
  import { ClientFeatureFlagService } from '../../api/feature-flags/ClientFeatureFlagService.js';
  import type { ModuleName, FeatureFlagProps } from '../../types/feature-flags.js';

  export let module: ModuleName;
  export let fallback: any = null;
  export let tenantId: string | undefined = undefined;

  let isEnabled = false;
  let isLoading = true;
  let error: string | null = null;

  let clientService: ClientFeatureFlagService;

  onMount(() => {
    // Initialize client service
    clientService = new ClientFeatureFlagService(tenantId);
    
    // If tenantId is provided, set it
    if (tenantId) {
      clientService.setTenantId(tenantId);
    }

    // Check feature status
    checkFeatureStatus();
  });

  async function checkFeatureStatus() {
    try {
      isLoading = true;
      error = null;
      
      isEnabled = await clientService.isFeatureEnabled(module);
    } catch (err) {
      console.error(`Error checking feature status for ${module}:`, err);
      error = err instanceof Error ? err.message : 'Unknown error';
      isEnabled = false; // Default to disabled on error
    } finally {
      isLoading = false;
    }
  }

  // Watch for tenantId changes
  $: if (tenantId && clientService) {
    clientService.setTenantId(tenantId);
    checkFeatureStatus();
  }

  // Watch for module changes
  $: if (module && clientService) {
    checkFeatureStatus();
  }
</script>

{#if isLoading}
  <!-- Loading state - you can customize this -->
  <div class="feature-flag-loading">
    <div class="animate-pulse bg-gray-200 h-4 w-20 rounded"></div>
  </div>
{:else if error}
  <!-- Error state - show fallback or error message -->
  {#if fallback !== null}
    {@html fallback}
  {:else}
    <div class="feature-flag-error text-red-500 text-sm">
      Feature flag error: {error}
    </div>
  {/if}
{:else if isEnabled}
  <!-- Feature is enabled - render children -->
  <slot />
{:else}
  <!-- Feature is disabled - show fallback -->
  {#if fallback !== null}
    {@html fallback}
  {/if}
{/if}

<style>
  .feature-flag-loading {
    display: inline-block;
  }
  
  .feature-flag-error {
    display: inline-block;
  }
</style>
