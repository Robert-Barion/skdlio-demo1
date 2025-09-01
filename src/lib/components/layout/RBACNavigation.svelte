<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { userStore } from '$lib/stores/index.js';
  import { clientRBACService, userPermissionsStore, userRolesStore, rbacLoadingStore } from '$lib/services/client-rbac.js';
  import { NAVIGATION_ITEMS } from '$lib/types/rbac.js';
  import { Button } from '$lib/components/ui/button';
  import { 
    Sheet, 
    SheetContent, 
    SheetDescription, 
    SheetHeader, 
    SheetTitle, 
    SheetTrigger 
  } from '$lib/components/ui/sheet';
  import { 
    NavigationMenuRoot, 
    NavigationMenuContent, 
    NavigationMenuItem, 
    NavigationMenuLink, 
    NavigationMenuList, 
    NavigationMenuTrigger 
  } from '$lib/components/ui/navigation-menu';
  import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuLabel, 
    DropdownMenuSeparator, 
    DropdownMenuTrigger 
  } from '$lib/components/ui/dropdown-menu';
  import { 
    BarChart3, 
    Calendar, 
    Users, 
    DollarSign, 
    Settings, 
    Menu, 
    User, 
    LogOut,
    Shield,
    ChevronDown
  } from 'lucide-svelte';
  import { goto } from '$app/navigation';

  let visibleItems = $state<any[]>([]);
  let userPermissions = $state<string[]>([]);
  let userRoles = $state<string[]>([]);
  let loading = $state(false);
  let mobileMenuOpen = $state(false);

  // Icon mapping
  const iconMap: Record<string, any> = {
    dashboard: BarChart3,
    calendar: Calendar,
    users: Users,
    'dollar-sign': DollarSign,
    'bar-chart': BarChart3,
    settings: Settings
  };

  onMount(() => {
    const user = $userStore;
    const currentPage = $page;
    
    if (!user?.profile) {
      goto('/auth/login');
      return;
    }

    // Get tenant ID from the current page or user context
    const tenantId = currentPage.data.tenantId;
    
    if (!tenantId) {
      console.error('No tenant context found');
      return;
    }

    // Initialize user access
    clientRBACService.initializeUserAccess(user.profile.id, tenantId);

    // Subscribe to stores
    const unsubscribePermissions = userPermissionsStore.subscribe(permissions => {
      userPermissions = permissions;
      filterNavigationItems();
    });

    const unsubscribeRoles = userRolesStore.subscribe(roles => {
      userRoles = roles;
      filterNavigationItems();
    });

    const unsubscribeLoading = rbacLoadingStore.subscribe((loadingState: boolean) => {
      loading = loadingState;
    });

    // Cleanup subscriptions
    return () => {
      unsubscribePermissions();
      unsubscribeRoles();
      unsubscribeLoading();
    };
  });

  function filterNavigationItems() {
    visibleItems = NAVIGATION_ITEMS.filter(item => {
      // Check permissions
      const hasPermissions = item.permissions.length === 0 || 
        item.permissions.some(permission => userPermissions.includes(permission));

      // Check roles
      const hasRoles = item.roles.length === 0 || 
        item.roles.some(role => userRoles.includes(role));

      return hasPermissions && hasRoles;
    });
  }

  function handleNavigation(href: string) {
    goto(href);
    mobileMenuOpen = false;
  }

  function handleSignOut() {
    // Implement sign out logic
    goto('/auth/login');
  }

  function getIcon(iconName: string) {
    return iconMap[iconName] || BarChart3;
  }
</script>

<!-- Desktop Navigation -->
<nav class="hidden lg:flex items-center space-x-4">
  <NavigationMenuRoot>
    <NavigationMenuList>
      {#each visibleItems as item}
        {@const Icon = getIcon(item.icon)}
        <NavigationMenuItem>
          <NavigationMenuTrigger 
            class="flex items-center gap-2"
          >
            <Icon class="h-4 w-4" />
            {item.label}
          </NavigationMenuTrigger>
        </NavigationMenuItem>
      {/each}
    </NavigationMenuList>
  </NavigationMenuRoot>

  <!-- User Menu -->
  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="ghost" class="flex items-center gap-2">
        <User class="h-4 w-4" />
        <span class="hidden md:inline">Account</span>
        <ChevronDown class="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-56">
      <DropdownMenuLabel>My Account</DropdownMenuLabel>
      <DropdownMenuSeparator />
      
      <!-- Show user roles -->
      {#if userRoles.length > 0}
        <DropdownMenuLabel class="text-xs text-gray-500">Roles</DropdownMenuLabel>
        {#each userRoles as role}
          <DropdownMenuItem disabled class="text-xs">
            <Shield class="h-3 w-3 mr-2" />
            {role}
          </DropdownMenuItem>
        {/each}
        <DropdownMenuSeparator />
      {/if}
      
      <DropdownMenuItem>
        <Settings class="h-4 w-4 mr-2" />
        Settings
      </DropdownMenuItem>
      <DropdownMenuItem>
        <LogOut class="h-4 w-4 mr-2" />
        Sign Out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</nav>

<!-- Mobile Navigation -->
<div class="lg:hidden">
  <Sheet bind:open={mobileMenuOpen}>
    <SheetTrigger>
      <Button variant="ghost" size="icon">
        <Menu class="h-5 w-5" />
      </Button>
    </SheetTrigger>
    <SheetContent side="left" class="w-64">
      <SheetHeader>
        <SheetTitle>Navigation</SheetTitle>
        <SheetDescription>
          {#if loading}
            Loading permissions...
          {:else}
            {userRoles.length} role(s) assigned
          {/if}
        </SheetDescription>
      </SheetHeader>
      
      <div class="mt-6 space-y-2">
        {#each visibleItems as item}
          {@const Icon = getIcon(item.icon)}
          <Button 
            variant="ghost" 
            class="w-full justify-start"
          >
            <Icon class="h-4 w-4 mr-2" />
            {item.label}
          </Button>
        {/each}
      </div>

      <div class="mt-8 pt-6 border-t">
        <h4 class="text-sm font-medium mb-2">Your Roles</h4>
        <div class="space-y-1">
          {#each userRoles as role}
            <div class="flex items-center gap-2 text-sm text-gray-600">
              <Shield class="h-3 w-3" />
              {role}
            </div>
          {/each}
        </div>
      </div>

      <div class="mt-6 pt-6 border-t">
        <Button 
          variant="outline" 
          class="w-full"
        >
          <LogOut class="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </SheetContent>
  </Sheet>
</div>

<!-- Loading Indicator -->
{#if loading}
  <div class="absolute inset-0 bg-white/50 flex items-center justify-center z-50">
    <div class="flex items-center gap-2">
      <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
      <span class="text-sm text-gray-600">Loading...</span>
    </div>
  </div>
{/if}

