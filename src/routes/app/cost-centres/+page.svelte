<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Badge } from '$lib/components/ui/badge';
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
  import { Plus, Building2, Users, DollarSign, Download, Upload, Layers, Loader2, AlertCircle, CheckCircle, Edit, Trash2 } from 'lucide-svelte';
  import type { Location, Role, CostCentre, CostCentreBudget } from '$lib/types/cost-centres.js';
  import { CostCentreService } from '$lib/api/cost-centres/CostCentreService.js';
  import CostCentreModal from '$lib/components/layout/cost-centres/CostCentreModal.svelte';
  import DeleteConfirmationModal from '$lib/components/layout/cost-centres/DeleteConfirmationModal.svelte';
  import Header from '$lib/components/layout/Header.svelte';
  import { getActiveStatusBadgeColor, getCostCentreTypeBadgeColor } from '$lib/types/badge-colors.js';
  
  // Get tenant ID from page params
  $: tenantId = $page.params.tenantId || 'default';

  // Initialize service
  const costCentreService = new CostCentreService(tenantId);

  // State
  let locations: Location[] = [];
  let roles: Role[] = [];
  let costCentres: CostCentre[] = [];
  let budgets: CostCentreBudget[] = [];
  let stats = {
    totalLocations: 0,
    totalRoles: 0,
    totalCostCentres: 0,
    totalBudgets: 0,
    activeLocations: 0,
    activeRoles: 0,
    totalEmployeeAssignments: 0
  };
  let loading = true;
  let error: string | null = null;
  let successMessage: string | null = null;
  let showTemplateModal = false;
  let showDeleteModal = false;
  let itemToDelete: CostCentre | null = null;
  let itemTypeToDelete: 'location' | 'role' | null = null;
  let exportLoading = false;

  // Load data
  async function loadData() {
    try {
      loading = true;
      error = null;
      successMessage = null;

      const [locationsData, rolesData, costCentresData, budgetsData, statsData] = await Promise.all([
        costCentreService.getLocations(),
        costCentreService.getRoles(),
        costCentreService.getCostCentres(),
        costCentreService.getBudgets(),
        costCentreService.getStats()
      ]);

      locations = locationsData;
      roles = rolesData;
      costCentres = costCentresData;
      budgets = budgetsData;
      stats = statsData;
    } catch (err) {
      console.error('Error loading cost centre data:', err);
      error = err instanceof Error ? err.message : 'Failed to load data';
    } finally {
      loading = false;
    }
  }

  // Handle data updates
  function handleCostCentreCreated(costCentre: CostCentre) {
    loadData();
    showSuccessMessage('Cost centre created successfully');
  }

  function handleCostCentreUpdated(costCentre: CostCentre) {
    loadData();
    showSuccessMessage('Cost centre updated successfully');
  }

  function handleCostCentreDeleted(costCentre: CostCentre) {
    loadData();
    showSuccessMessage('Cost centre deleted successfully');
  }

  function handleDeleteClick(item: CostCentre, type: 'location' | 'role') {
    itemToDelete = item;
    itemTypeToDelete = type;
    showDeleteModal = true;
  }

  async function handleDeleteConfirm(event: CustomEvent<{ item: CostCentre; itemType: 'location' | 'role' }>) {
    const { item, itemType } = event.detail;
    
    try {
      if (itemType === 'location') {
        await costCentreService.deleteLocation(item.id);
        showSuccessMessage('Location deleted successfully');
      } else if (itemType === 'role') {
        await costCentreService.deleteRole(item.id);
        showSuccessMessage('Role deleted successfully');
      }
      
      await loadData();
    } catch (err) {
      console.error('Error deleting item:', err);
      error = err instanceof Error ? err.message : 'Failed to delete item';
    } finally {
      showDeleteModal = false;
      itemToDelete = null;
      itemTypeToDelete = null;
    }
  }

  function handleDeleteCancel() {
    showDeleteModal = false;
    itemToDelete = null;
    itemTypeToDelete = null;
  }

  function showSuccessMessage(message: string) {
    successMessage = message;
    setTimeout(() => {
      successMessage = null;
    }, 5000);
  }

  async function handleExport() {
    try {
      exportLoading = true;
      // TODO: Implement export functionality
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate export
      showSuccessMessage('Data exported successfully');
    } catch (err) {
      error = 'Failed to export data';
    } finally {
      exportLoading = false;
    }
  }

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD'
    }).format(amount);
  }

  onMount(() => {
    loadData();
  });
</script>

<svelte:head>
  <title>Cost Centres | SKDL.io</title>
  <meta name="description" content="Manage your organization's cost centres" />
</svelte:head>

<div class="mx-auto space-y-6">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <Header title="Cost Centres" description="Manage your organization's cost centres" textSize="h1" />
    </div>
    <div class="flex items-center gap-2">
      <Button 
        variant="default" 
        onclick={() => showTemplateModal = true}
        aria-label="Apply industry template to set up cost centres"
      >
        <Plus class="h-4 w-4 mr-2" aria-hidden="true" />
        Add Cost Centre
      </Button>

      
    </div>
  </div>

  <!-- Success Message -->
  {#if successMessage}
    <div class="bg-green-50 border border-green-200 rounded-md p-4" role="alert" aria-live="polite">
      <div class="flex items-center gap-2">
        <CheckCircle class="h-4 w-4 text-green-600" aria-hidden="true" />
        <p class="text-sm text-green-800">{successMessage}</p>
      </div>
    </div>
  {/if}

  <!-- Error Display -->
  {#if error}
    <div class="bg-red-50 border border-red-200 rounded-md p-4" role="alert" aria-live="assertive">
      <div class="flex items-start gap-2">
        <AlertCircle class="h-5 w-5 text-red-600 mt-0.5" aria-hidden="true" />
        <div class="flex-1">
          <p class="text-sm font-medium text-red-800">Error loading data</p>
          <p class="text-sm text-red-700 mt-1">{error}</p>
          <p class="text-xs text-red-600 mt-2">Try refreshing the page or contact support if the problem persists.</p>
        </div>
        <Button variant="outline" size="sm" onclick={loadData} class="ml-2">
          Retry
        </Button>
      </div>
    </div>
  {/if}

  <!-- Stats Cards 
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle class="text-sm font-medium">Total Locations</CardTitle>
        <Building2 class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{stats.totalLocations}</div>
        <p class="text-xs text-muted-foreground">
          {stats.activeLocations} active
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle class="text-sm font-medium">Total Roles</CardTitle>
        <Users class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{stats.totalRoles}</div>
        <p class="text-xs text-muted-foreground">
          {stats.activeRoles} active
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle class="text-sm font-medium">Cost Centres</CardTitle>
        <Layers class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{stats.totalCostCentres}</div>
        <p class="text-xs text-muted-foreground">
          Location × Role combinations
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle class="text-sm font-medium">Budgets</CardTitle>
        <DollarSign class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{stats.totalBudgets}</div>
        <p class="text-xs text-muted-foreground">
          Active budget allocations
        </p>
      </CardContent>
    </Card>
  </div>
  -->
  <!-- Main Content -->
  {#if loading}
    <Card>
      <CardContent class="pt-6">
        <div class="flex items-center justify-center py-8" role="status" aria-live="polite">
          <Loader2 class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" aria-hidden="true" />
          <span class="ml-2 text-sm text-muted-foreground">Loading cost centres...</span>
        </div>
      </CardContent>
    </Card>
  {:else}
    <!-- Cost Centres List -->
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cost Centre</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead class="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {#each costCentres as costCentre}
              <TableRow>
                <TableCell class="font-medium">
                  {costCentre.name}
                </TableCell>
                <TableCell class="font-mono text-sm">
                  {costCentre.code}
                </TableCell>
                <TableCell>
                  {@const typeBadge = getCostCentreTypeBadgeColor(costCentre.type)}
                  <Badge variant={typeBadge.variant} class={`text-xs ${typeBadge.class}`}>
                    {costCentre.type === 'location' ? 'Location' : 'Role'}
                  </Badge>
                </TableCell>
                <TableCell class="text-muted-foreground">
                  {costCentre.description || '-'}
                </TableCell>
                
                <TableCell>
                  {@const statusBadge = getActiveStatusBadgeColor(costCentre.isActive)}
                  <Badge variant={statusBadge.variant} class={`text-xs ${statusBadge.class}`}>
                    {costCentre.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell class="text-right">
                  <div class="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onclick={() => window.location.href = `/app/cost-centres/${costCentre.id}`}
                      aria-label="Edit cost centre {costCentre.name}"
                    >
                      <Edit class="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onclick={() => handleDeleteClick(costCentre, costCentre.type)}
                      aria-label="Delete cost centre {costCentre.name}"
                    >
                      <Trash2 class="h-4 w-4 text-destructive" aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            {/each}
          </TableBody>
        </Table>
  {/if}
</div>

<!-- Cost Centre Modal -->
<CostCentreModal 
  open={showTemplateModal}
  on:close={() => showTemplateModal = false}
  on:created={(e: CustomEvent<CostCentre>) => handleCostCentreCreated(e.detail)}
  on:updated={(e: CustomEvent<CostCentre>) => handleCostCentreUpdated(e.detail)}
/>

<!-- Delete Confirmation Modal -->
<DeleteConfirmationModal
  open={showDeleteModal}
  item={itemToDelete}
  itemType={itemTypeToDelete}
  on:confirm={handleDeleteConfirm}
  on:cancel={handleDeleteCancel}
/>
