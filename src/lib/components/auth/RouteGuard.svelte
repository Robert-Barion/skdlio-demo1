<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { userStore } from '$lib/stores/index.js';
  import { clientRbacService } from '$lib/services/client-rbac.js';
  import type { RouteConfig, PermissionName, SystemRole } from '$lib/types/rbac.js';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { AlertTriangle, Shield, Lock } from 'lucide-svelte';

  const {
    requiredPermissions = [],
    requiredRoles = [],
    fallbackPath = '/app/unauthorized',
    showUnauthorizedPage = true,
    loadingComponent = null,
    children
  } = $props();

  let hasAccess = $state(false);
  let loading = $state(true);
  let error = $state<string | null>(null);
  let userPermissions = $state<PermissionName[]>([]);
  let userRoles = $state<SystemRole[]>([]);

  onMount(async () => {
    const user = $userStore;
    const currentPage = $page;
    
    if (!user?.profile) {
      goto('/auth/login');
      return;
    }

    try {
      // Get tenant ID from the current page or user context
      const tenantId = currentPage.data.tenantId;
      
      if (!tenantId) {
        error = 'No tenant context found';
        loading = false;
        return;
      }

      // Get user permissions and roles
      const [permissions, roles] = await Promise.all([
        clientRbacService.getUserPermissions(user.profile.id, tenantId),
        clientRbacService.getUserRoles(user.profile.id, tenantId)
      ]);

      userPermissions = permissions;
      userRoles = roles;

      // Check if user has required permissions
      const hasPermissions = requiredPermissions.length === 0 || 
        requiredPermissions.some((permission: PermissionName) => permissions.includes(permission));

      // Check if user has required roles
      const hasRoles = requiredRoles.length === 0 || 
        requiredRoles.some((role: SystemRole) => roles.includes(role));

      hasAccess = hasPermissions && hasRoles;
      loading = false;

      if (!hasAccess && !showUnauthorizedPage) {
        goto(fallbackPath);
      }
    } catch (err) {
      console.error('Error checking route access:', err);
      error = 'Error checking access permissions';
      loading = false;
    }
  });

  function handleGoBack() {
    goto('/app');
  }

  function handleGoHome() {
    goto('/app');
  }
</script>

{#if loading}
  {#if loadingComponent}
    {#key loadingComponent}
      {loadingComponent}
    {/key}
  {:else}
    <div class="flex items-center justify-center min-h-screen">
      <div class="flex flex-col items-center space-y-4">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p class="text-sm text-gray-600">Checking permissions...</p>
      </div>
    </div>
  {/if}
{:else if error}
  <div class="flex items-center justify-center min-h-screen">
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle class="flex items-center gap-2 text-red-600">
          <AlertTriangle class="h-5 w-5" />
          Access Error
        </CardTitle>
        <CardDescription class="text-gray-600">
          There was an error checking your access permissions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p class="text-sm text-gray-600 mb-4">{error}</p>
        <div class="flex gap-2">
          <Button variant="outline">
            Go Back
          </Button>
          <Button>
            Go Home
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
{:else if hasAccess}
  {@render children?.()}
{:else if showUnauthorizedPage}
  <div class="flex items-center justify-center min-h-screen">
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle class="flex items-center gap-2 text-red-600">
          <Lock class="h-5 w-5" />
          Access Denied
        </CardTitle>
        <CardDescription class="text-gray-600">
          You don't have permission to access this page.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          {#if requiredPermissions.length > 0}
            <div>
              <h4 class="font-medium text-sm mb-2">Required Permissions:</h4>
              <ul class="text-sm text-gray-600 space-y-1">
                {#each requiredPermissions as permission}
                  <li class="flex items-center gap-2">
                    <Shield class="h-3 w-3" />
                    {permission}
                    {#if userPermissions.includes(permission)}
                      <span class="text-green-600 text-xs">✓</span>
                    {:else}
                      <span class="text-red-600 text-xs">✗</span>
                    {/if}
                  </li>
                {/each}
              </ul>
            </div>
          {/if}

          {#if requiredRoles.length > 0}
            <div>
              <h4 class="font-medium text-sm mb-2">Required Roles:</h4>
              <ul class="text-sm text-gray-600 space-y-1">
                {#each requiredRoles as role}
                  <li class="flex items-center gap-2">
                    <Shield class="h-3 w-3" />
                    {role}
                    {#if userRoles.includes(role)}
                      <span class="text-green-600 text-xs">✓</span>
                    {:else}
                      <span class="text-red-600 text-xs">✗</span>
                    {/if}
                  </li>
                {/each}
              </ul>
            </div>
          {/if}

          <div class="pt-4 border-t">
            <p class="text-xs text-gray-500 mb-4">
              Contact your administrator if you believe you should have access to this page.
            </p>
            <div class="flex gap-2">
              <Button variant="outline">
                Go Back
              </Button>
              <Button>
                Go Home
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
{/if}

