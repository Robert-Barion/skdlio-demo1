<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import * as Select from '$lib/components/ui/select';
  import { Badge } from '$lib/components/ui/badge';
  import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
  import { Plus, Edit, Trash2, Search, DollarSign, Calendar, Loader2, AlertCircle } from 'lucide-svelte';
  import type { CostCentreBudget, Location, Role, CreateBudgetData, UpdateBudgetData } from '$lib/types/cost-centres.js';
  import { CostCentreService } from '$lib/api/cost-centres/CostCentreService.js';

  export let budgets: CostCentreBudget[] = [];
  export let locations: Location[] = [];
  export let roles: Role[] = [];
  export let tenantId: string = 'default';

  const dispatch = createEventDispatcher();
  const costCentreService = new CostCentreService(tenantId);

  // State
  let showCreateDialog = false;
  let showEditDialog = false;
  let showDeleteDialog = false;
  let selectedBudget: CostCentreBudget | null = null;
  let searchTerm = '';
  let loading = false;
  let error: string | null = null;

  // Form data
  let createForm: CreateBudgetData = {
    locationId: '',
    roleId: '',
    budgetAmount: 0,
    budgetPeriod: 'monthly',
    startDate: '',
    endDate: ''
  };

  let editForm: UpdateBudgetData = {
    budgetAmount: 0,
    budgetPeriod: 'monthly',
    startDate: '',
    endDate: ''
  };

  // Computed
  $: filteredBudgets = budgets.filter(budget => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      budget.location.name.toLowerCase().includes(searchLower) ||
      budget.role.name.toLowerCase().includes(searchLower) ||
      budget.location.code.toLowerCase().includes(searchLower) ||
      budget.role.code.toLowerCase().includes(searchLower)
    );
  });

  $: activeLocations = locations.filter(l => l.isActive);
  $: activeRoles = roles.filter(r => r.isActive);

  // Actions
  function openCreateDialog() {
    createForm = {
      locationId: '',
      roleId: '',
      budgetAmount: 0,
      budgetPeriod: 'monthly',
      startDate: '',
      endDate: ''
    };
    showCreateDialog = true;
  }

  function openEditDialog(budget: CostCentreBudget) {
    selectedBudget = budget;
    editForm = {
      budgetAmount: budget.budgetAmount,
      budgetPeriod: budget.budgetPeriod,
      startDate: budget.startDate,
      endDate: budget.endDate
    };
    showEditDialog = true;
  }

  function openDeleteDialog(budget: CostCentreBudget) {
    selectedBudget = budget;
    showDeleteDialog = true;
  }

  async function handleCreate() {
    try {
      loading = true;
      error = null;

      await costCentreService.createBudget(createForm);
      showCreateDialog = false;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to create budget';
    } finally {
      loading = false;
    }
  }

  async function handleUpdate() {
    if (!selectedBudget) return;

    try {
      loading = true;
      error = null;

      await costCentreService.updateBudget(selectedBudget.id, editForm);
      showEditDialog = false;
      selectedBudget = null;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to update budget';
    } finally {
      loading = false;
    }
  }

  async function handleDelete() {
    if (!selectedBudget) return;

    try {
      loading = true;
      error = null;

      await costCentreService.deleteBudget(selectedBudget.id);
      showDeleteDialog = false;
      selectedBudget = null;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to delete budget';
    } finally {
      loading = false;
    }
  }

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD'
    }).format(amount);
  }

  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-AU');
  }

  function getBudgetPeriodLabel(period: string): string {
    const labels = {
      weekly: 'Weekly',
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      yearly: 'Yearly'
    };
    return labels[period as keyof typeof labels] || period;
  }

  function validateDates(startDate: string, endDate: string): boolean {
    if (!startDate || !endDate) return false;
    return new Date(startDate) < new Date(endDate);
  }
</script>

<div class="space-y-4">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h2 class="text-2xl font-bold tracking-tight">Budgets</h2>
      <p class="text-muted-foreground">
        Manage cost centre budgets and financial allocations
      </p>
    </div>
    <Button onclick={openCreateDialog} disabled={activeLocations.length === 0 || activeRoles.length === 0}>
      <Plus class="h-4 w-4 mr-2" />
      Add Budget
    </Button>
  </div>

  <!-- Warning if no locations or roles -->
  {#if activeLocations.length === 0 || activeRoles.length === 0}
    <Card class="border-yellow-200 bg-yellow-50">
      <CardContent class="pt-6">
        <div class="flex items-center gap-2 text-yellow-800">
          <span class="text-sm font-medium">Setup Required:</span>
          <span class="text-sm">
            {#if activeLocations.length === 0}
              Create at least one location
            {:else if activeRoles.length === 0}
              Create at least one role
            {/if}
            to add budgets.
          </span>
        </div>
      </CardContent>
    </Card>
  {/if}

  <!-- Filters -->
  <Card>
    <CardContent class="pt-6">
      <div class="relative">
        <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search budgets by location or role..."
          bind:value={searchTerm}
          class="pl-10"
        />
      </div>
    </CardContent>
  </Card>

  <!-- Error Display -->
  {#if error}
    <Card class="border-destructive">
      <CardContent class="pt-6">
        <div class="flex items-center gap-2 text-destructive">
          <span class="text-sm font-medium">Error:</span>
          <span class="text-sm">{error}</span>
        </div>
      </CardContent>
    </Card>
  {/if}

  <!-- Budgets Table -->
  <Card>
    <CardHeader class="">
      <CardTitle class="">All Budgets</CardTitle>
      <CardDescription class="">
        {filteredBudgets.length} of {budgets.length} budgets
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Cost Centre</TableHead>
            <TableHead>Budget Amount</TableHead>
            <TableHead>Period</TableHead>
            <TableHead>Date Range</TableHead>
            <TableHead class="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {#each filteredBudgets as budget}
            <TableRow>
              <TableCell>
                <div>
                  <div class="font-medium">{budget.location.name} - {budget.role.name}</div>
                  <div class="text-sm text-muted-foreground font-mono">
                    {budget.location.code}_{budget.role.code}
                  </div>
                </div>
              </TableCell>
              <TableCell class="font-mono font-medium">
                {formatCurrency(budget.budgetAmount)}
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  {getBudgetPeriodLabel(budget.budgetPeriod)}
                </Badge>
              </TableCell>
              <TableCell class="text-sm text-muted-foreground">
                {formatDate(budget.startDate)} - {formatDate(budget.endDate)}
              </TableCell>
              <TableCell class="text-right">
                <div class="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onclick={() => openEditDialog(budget)}
                  >
                    <Edit class="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onclick={() => openDeleteDialog(budget)}
                  >
                    <Trash2 class="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          {/each}
        </TableBody>
      </Table>

      {#if filteredBudgets.length === 0}
        <div class="text-center py-8 text-muted-foreground">
          {searchTerm ? 'No budgets found' : 'No budgets created yet'}
        </div>
      {/if}
    </CardContent>
  </Card>
</div>

<!-- Create Budget Dialog -->
<Dialog bind:open={showCreateDialog}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Create New Budget</DialogTitle>
      <DialogDescription>
        Set a budget for a specific cost centre combination.
      </DialogDescription>
    </DialogHeader>
    <div class="space-y-4">
      <div>
        <Label for="create-location">Location *</Label>
        <Select.Root type="single" bind:value={createForm.locationId}>
          <Select.Trigger placeholder="Select a location" />
          <Select.Content>
            {#each activeLocations as location}
              <Select.Item value={location.id}>
                {location.name} ({location.code})
              </Select.Item>
            {/each}
          </Select.Content>
        </Select.Root>
      </div>
      <div>
        <Label for="create-role">Role *</Label>
        <Select.Root type="single" bind:value={createForm.roleId}>
          <Select.Trigger placeholder="Select a role" />
          <Select.Content>
            {#each activeRoles as role}
              <Select.Item value={role.id}>
                {role.name} ({role.code})
              </Select.Item>
            {/each}
          </Select.Content>
        </Select.Root>
      </div>
      <div>
        <Label for="create-amount">Budget Amount (AUD) *</Label>
        <div class="relative">
          <DollarSign class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="create-amount"
            type="number"
            step="0.01"
            min="0"
            bind:value={createForm.budgetAmount}
            placeholder="0.00"
            class="pl-10"
          />
        </div>
      </div>
      <div>
        <Label for="create-period">Budget Period *</Label>
        <Select.Root type="single" bind:value={createForm.budgetPeriod}>
          <Select.Trigger />
          <Select.Content>
            <Select.Item value="weekly">Weekly</Select.Item>
            <Select.Item value="monthly">Monthly</Select.Item>
            <Select.Item value="quarterly">Quarterly</Select.Item>
            <Select.Item value="yearly">Yearly</Select.Item>
          </Select.Content>
        </Select.Root>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <Label for="create-start">Start Date *</Label>
          <Input
            id="create-start"
            type="date"
            bind:value={createForm.startDate}
          />
        </div>
        <div>
          <Label for="create-end">End Date *</Label>
          <Input
            id="create-end"
            type="date"
            bind:value={createForm.endDate}
          />
        </div>
      </div>
      {#if !validateDates(createForm.startDate, createForm.endDate) && createForm.startDate && createForm.endDate}
        <p class="text-sm text-destructive">
          End date must be after start date
        </p>
      {/if}
    </div>
    <DialogFooter>
      <Button variant="outline" onclick={() => showCreateDialog = false}>
        Cancel
      </Button>
      <Button 
        onclick={handleCreate}
        disabled={loading || !createForm.locationId || !createForm.roleId || !createForm.budgetAmount || !validateDates(createForm.startDate, createForm.endDate)}
      >
        {loading ? 'Creating...' : 'Create Budget'}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<!-- Edit Budget Dialog -->
<Dialog bind:open={showEditDialog}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit Budget</DialogTitle>
      <DialogDescription>
        Update the budget details for {selectedBudget?.location.name} - {selectedBudget?.role.name}.
      </DialogDescription>
    </DialogHeader>
    <div class="space-y-4">
      <div>
        <Label for="edit-amount">Budget Amount (AUD) *</Label>
        <div class="relative">
          <DollarSign class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="edit-amount"
            type="number"
            step="0.01"
            min="0"
            bind:value={editForm.budgetAmount}
            placeholder="0.00"
            class="pl-10"
          />
        </div>
      </div>
      <div>
        <Label for="edit-period">Budget Period *</Label>
        <Select.Root type="single" bind:value={editForm.budgetPeriod}>
          <Select.Trigger />
          <Select.Content>
            <Select.Item value="weekly">Weekly</Select.Item>
            <Select.Item value="monthly">Monthly</Select.Item>
            <Select.Item value="quarterly">Quarterly</Select.Item>
            <Select.Item value="yearly">Yearly</Select.Item>
          </Select.Content>
        </Select.Root>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <Label for="edit-start">Start Date *</Label>
          <Input
            id="edit-start"
            type="date"
            bind:value={editForm.startDate}
          />
        </div>
        <div>
          <Label for="edit-end">End Date *</Label>
          <Input
            id="edit-end"
            type="date"
            bind:value={editForm.endDate}
          />
        </div>
      </div>
      {#if editForm.startDate && editForm.endDate && !validateDates(editForm.startDate, editForm.endDate)}
        <p class="text-sm text-destructive">
          End date must be after start date
        </p>
      {/if}
    </div>
    <DialogFooter>
      <Button variant="outline" onclick={() => showEditDialog = false}>
        Cancel
      </Button>
      <Button 
        onclick={handleUpdate}
        disabled={loading || !editForm.budgetAmount || !editForm.startDate || !editForm.endDate || !validateDates(editForm.startDate, editForm.endDate)}
      >
        {loading ? 'Updating...' : 'Update Budget'}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<!-- Delete Budget Dialog -->
<Dialog bind:open={showDeleteDialog}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Delete Budget</DialogTitle>
      <DialogDescription>
        Are you sure you want to delete the budget for "{selectedBudget?.location.name} - {selectedBudget?.role.name}"? This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="outline" onclick={() => showDeleteDialog = false}>
        Cancel
      </Button>
      <Button 
        variant="destructive"
        onclick={handleDelete}
        disabled={loading}
      >
        {loading ? 'Deleting...' : 'Delete Budget'}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
