<script lang="ts">
  import { onMount } from 'svelte';
  import { ClientFeatureFlagService } from '../../api/feature-flags/ClientFeatureFlagService.js';
  import type { TenantFeatureState, ModuleName, ModuleManagerProps } from '../../types/feature-flags.js';
  import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Label } from '../ui/index.js';
  import { Switch } from '../ui/switch/index.js';
  import { checkPermission, clientRbacService } from '../../services/client-rbac.js';
  import { userStore } from '../../stores/index.js';
  import { supabase } from '../../supabase/client.js';
  import { 
    Users, 
    Calendar, 
    BarChart3, 
    Settings, 
    Zap, 
    Smartphone, 
    Shield, 
    CreditCard, 
    Clock, 
    CalendarDays, 
    Building, 
    Bell, 
    Code, 
    FileText,
    Package,
    RefreshCw,
    Check,
    X
  } from 'lucide-svelte';

  const { tenantId, onUpdate = undefined } = $props<{
    tenantId: string;
    onUpdate?: ((moduleName: ModuleName, isEnabled: boolean) => void);
  }>();

  let featureState = $state<TenantFeatureState[]>([]);
  let isLoading = $state(true);
  let error = $state<string | null>(null);
  let updatingModules = $state(new Set<ModuleName>());
  let canReadFeatureFlags = $state(false);
  let canUpdateFeatureFlags = $state(false);

  let clientService: ClientFeatureFlagService;

  onMount(async () => {
    clientService = new ClientFeatureFlagService(tenantId);
    
    // Load user access and check RBAC permissions
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        error = 'User not authenticated';
        isLoading = false;
        return;
      }
      
      await clientRbacService.initializeUserAccess(authUser.id, 'default-tenant');
      canReadFeatureFlags = checkPermission('feature_flags:read');
      canUpdateFeatureFlags = checkPermission('feature_flags:update');
      
      if (canReadFeatureFlags) {
        loadFeatureState();
      } else {
        error = 'You do not have permission to view feature flags';
        isLoading = false;
      }
    } catch (err) {
      console.error('Error loading user access:', err);
      error = 'Failed to load user permissions';
      isLoading = false;
    }
  });

  async function loadFeatureState() {
    try {
      isLoading = true;
      error = null;
      featureState = await clientService.getTenantFeatureState();
    } catch (err) {
      console.error('Error loading feature state:', err);
      error = err instanceof Error ? err.message : 'Failed to load modules';
    } finally {
      isLoading = false;
    }
  }

  async function toggleModule(moduleName: string, currentState: boolean) {
    // Check if user has permission to update feature flags
    if (!canUpdateFeatureFlags) {
      error = 'You do not have permission to update feature flags';
      return;
    }

    const typedModuleName = moduleName as ModuleName;
    try {
      updatingModules.add(typedModuleName);
      
      const success = await clientService.updateFeatureFlag(typedModuleName, !currentState);
      
      if (success) {
        // Update local state
        const moduleIndex = featureState.findIndex(f => f.moduleName === moduleName);
        if (moduleIndex !== -1) {
          featureState[moduleIndex] = { ...featureState[moduleIndex], isEnabled: !currentState };
          featureState = [...featureState]; // Trigger reactivity
        }

        // Call update callback
        if (onUpdate) {
          onUpdate(typedModuleName, !currentState);
        }
      }
    } catch (err) {
      console.error(`Error toggling module ${moduleName}:`, err);
      // Revert the toggle on error
      const moduleIndex = featureState.findIndex(f => f.moduleName === moduleName);
      if (moduleIndex !== -1) {
        featureState[moduleIndex] = { ...featureState[moduleIndex], isEnabled: currentState };
        featureState = [...featureState];
      }
    } finally {
      updatingModules.delete(typedModuleName);
    }
  }



  function isUpdating(moduleName: string): boolean {
    return updatingModules.has(moduleName as ModuleName);
  }

  function getModuleIcon(icon: string) {
    // Map icon names to Lucide icon components
    const iconMap: Record<string, any> = {
      'users': Users,
      'calendar': Calendar,
      'bar-chart': BarChart3,
      'settings': Settings,
      'zap': Zap,
      'smartphone': Smartphone,
      'shield-check': Shield,
      'credit-card': CreditCard,
      'clock': Clock,
      'calendar-days': CalendarDays,
      'building': Building,
      'bell': Bell,
      'code': Code,
      'document-text': FileText
    };
    return iconMap[icon] || Package;
  }
</script>

<div class="module-manager">
  <div class="mb-6">
    <h2 class="text-2xl font-bold text-gray-900">Module Management</h2>
    <p class="text-gray-600 mt-2">
      Enable or disable modules for your organization. Core modules are always available.
    </p>
  </div>

  {#if isLoading}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {#each Array(6) as _}
        <Card>
          <CardContent class="p-6">
            <div class="animate-pulse">
              <div class="flex flex-col space-y-4">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 bg-gray-200 rounded-lg"></div>
                  <div class="flex-1">
                    <div class="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div class="h-3 bg-gray-200 rounded w-32"></div>
                  </div>
                </div>
                <div class="w-full h-6 bg-gray-200 rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      {/each}
    </div>
  {:else if error}
    <Card>
      <CardContent class="p-6">
        <div class="text-center text-red-600">
          <p class="font-medium">Error loading modules</p>
          <p class="text-sm mt-1">{error}</p>
          <Button onclick={loadFeatureState} class="mt-3">
            Try Again
          </Button>
        </div>
      </CardContent>
    </Card>
  {:else}
    <!-- All Modules in 3-Column Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {#each featureState as module}
        <Card class="h-full">
          <CardContent class="p-6 h-full flex flex-col">
            <!-- Header with Icon and Title -->
            <div class="flex items-start space-x-3 mb-4">
              <div class="p-2 rounded-lg" style="background-color: {module.moduleColor}20; color: {module.moduleColor}">
                {#if getModuleIcon(module.moduleIcon) === Users}
                  <Users size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Calendar}
                  <Calendar size={24} />
                {:else if getModuleIcon(module.moduleIcon) === BarChart3}
                  <BarChart3 size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Settings}
                  <Settings size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Zap}
                  <Zap size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Smartphone}
                  <Smartphone size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Shield}
                  <Shield size={24} />
                {:else if getModuleIcon(module.moduleIcon) === CreditCard}
                  <CreditCard size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Clock}
                  <Clock size={24} />
                {:else if getModuleIcon(module.moduleIcon) === CalendarDays}
                  <CalendarDays size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Building}
                  <Building size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Bell}
                  <Bell size={24} />
                {:else if getModuleIcon(module.moduleIcon) === Code}
                  <Code size={24} />
                {:else if getModuleIcon(module.moduleIcon) === FileText}
                  <FileText size={24} />
                {:else}
                  <Package size={24} />
                {/if}
              </div>
              <div class="flex-1 min-w-0">
                <h4 class="font-semibold text-gray-900 truncate">{module.moduleDisplayName}</h4>
                <p class="text-sm text-gray-600 mt-1 line-clamp-2">{module.description}</p>
              </div>
            </div>

            <!-- Status and Toggle -->
            <div class="mt-auto">
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                <div class="flex items-center space-x-3">
                  <div class="flex items-center space-x-2">
                    {#if isUpdating(module.moduleName as ModuleName)}
                      <div class="animate-spin">
                        <RefreshCw class="w-4 h-4 text-gray-500" />
                      </div>
                      <span class="text-sm text-gray-500">Updating...</span>
                    {:else if !canUpdateFeatureFlags}
                      <X class="w-4 h-4 text-red-500" />
                      <span class="text-sm text-red-600">No Permission</span>
                    {:else}
                      {#if module.isEnabled}
                        <Check class="w-4 h-4 text-green-600" />
                        <span class="text-sm text-green-600">Enabled</span>
                      {:else}
                        <X class="w-4 h-4 text-gray-400" />
                        <span class="text-sm text-gray-500">Disabled</span>
                      {/if}
                    {/if}
                  </div>
                  
                  {#if module.moduleCategory === 'core'}
                    <div class="px-2 py-1 bg-green-100 rounded-full">
                      <span class="text-xs font-medium text-green-700">Core</span>
                    </div>
                  {/if}
                </div>
                
                <div class="flex items-center space-x-2">
                  <Label class="text-sm font-medium text-gray-700">
                    {module.moduleCategory === 'core' ? 'Always On' : 'Toggle'}
                  </Label>
                  <Switch
                    checked={module.isEnabled}
                    disabled={isUpdating(module.moduleName as ModuleName) || !canUpdateFeatureFlags || module.moduleCategory === 'core'}
                    onCheckedChange={() => toggleModule(module.moduleName as ModuleName, module.isEnabled)}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      {/each}
    </div>

    <!-- Refresh Button -->
    <div class="mt-8 flex justify-end">
      <Button 
        onclick={loadFeatureState} 
        variant="outline"
        disabled={!canReadFeatureFlags}
        class="flex items-center space-x-2"
      >
        <RefreshCw class="w-4 h-4" />
        <span>Refresh Modules</span>
      </Button>
    </div>
  {/if}
</div>

<style>
  .module-manager {
    max-width: none;
  }
  
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
