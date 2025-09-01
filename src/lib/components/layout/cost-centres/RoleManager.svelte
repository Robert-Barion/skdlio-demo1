<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Textarea } from '$lib/components/ui/textarea';
  import { Switch } from '$lib/components/ui/switch';
  import { Badge } from '$lib/components/ui/badge';
  import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
  import { Plus, Edit, Trash2, Search, DollarSign, Loader2, AlertCircle } from 'lucide-svelte';
  import type { Role, CreateRoleData, UpdateRoleData } from '$lib/types/cost-centres.js';
  import { CostCentreService } from '$lib/api/cost-centres/CostCentreService.js';

  export let roles: Role[] = [];
  export let tenantId: string = 'default';

  const dispatch = createEventDispatcher();
  const costCentreService = new CostCentreService(tenantId);

  // State
  let showCreateDialog = false;
  let showEditDialog = false;
  let showDeleteDialog = false;
  let selectedRole: Role | null = null;
  let searchTerm = '';
  let filterActive = true;
  let loading = false;
  let error: string | null = null;

  // Form data
  let createForm: CreateRoleData = {
    code: '',
    name: '',
    description: '',
    hourlyRate: undefined
  };

  let editForm: UpdateRoleData = {
    code: '',
    name: '',
    description: '',
    hourlyRate: undefined,
    isActive: true
  };

  // Computed
  $: filteredRoles = roles.filter(role => {
    const matchesSearch = !searchTerm || 
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterActive ? role.isActive : true;
    return matchesSearch && matchesFilter;
  });

  // Actions
  function openCreateDialog() {
    createForm = { code: '', name: '', description: '', hourlyRate: undefined };
    showCreateDialog = true;
  }

  function openEditDialog(role: Role) {
    selectedRole = role;
    editForm = {
      code: role.code,
      name: role.name,
      description: role.description || '',
      hourlyRate: role.hourlyRate,
      isActive: role.isActive
    };
    showEditDialog = true;
  }

  function openDeleteDialog(role: Role) {
    selectedRole = role;
    showDeleteDialog = true;
  }

  async function handleCreate() {
    try {
      loading = true;
      error = null;

      await costCentreService.createRole(createForm);
      showCreateDialog = false;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to create role';
    } finally {
      loading = false;
    }
  }

  async function handleUpdate() {
    if (!selectedRole) return;

    try {
      loading = true;
      error = null;

      await costCentreService.updateRole(selectedRole.id, editForm);
      showEditDialog = false;
      selectedRole = null;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to update role';
    } finally {
      loading = false;
    }
  }

  async function handleDelete() {
    if (!selectedRole) return;

    try {
      loading = true;
      error = null;

      await costCentreService.deleteRole(selectedRole.id);
      showDeleteDialog = false;
      selectedRole = null;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to delete role';
    } finally {
      loading = false;
    }
  }

  function validateCode(code: string): boolean {
    return /^[A-Z_]+$/.test(code);
  }

  function formatCurrency(amount: number | undefined): string {
    if (amount === undefined || amount === null) return '-';
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD'
    }).format(amount);
  }
</script>

<div class="space-y-4">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h2 class="text-2xl font-bold tracking-tight">Roles</h2>
      <p class="text-muted-foreground">
        Manage your organization's roles (Secondary Cost Centres)
      </p>
    </div>
    <Button on:click={openCreateDialog} aria-label="Add new role">
      <Plus class="h-4 w-4 mr-2" aria-hidden="true" />
      Add Role
    </Button>
  </div>

  <!-- Filters -->
  <Card>
    <CardContent class="pt-6">
      <div class="flex items-center gap-4">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search roles..."
            bind:value={searchTerm}
            class="pl-10"
            aria-label="Search roles by name or code"
          />
        </div>
        <div class="flex items-center space-x-2">
          <Switch
            id="filter-active"
            bind:checked={filterActive}
            aria-label="Show active roles only"
          />
          <Label for="filter-active">Show active only</Label>
        </div>
      </div>
    </CardContent>
  </Card>

  <!-- Error Display -->
  {#if error}
    <div class="bg-red-50 border border-red-200 rounded-md p-4" role="alert" aria-live="assertive">
      <div class="flex items-start gap-2">
        <AlertCircle class="h-5 w-5 text-red-600 mt-0.5" aria-hidden="true" />
        <div class="flex-1">
          <p class="text-sm font-medium text-red-800">Error</p>
          <p class="text-sm text-red-700 mt-1">{error}</p>
        </div>
      </div>
    </div>
  {/if}

  <!-- Roles Table -->
  <Card>
    <CardHeader class="">
      <CardTitle class="">All Roles</CardTitle>
      <CardDescription class="">
        {filteredRoles.length} of {roles.length} roles
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Hourly Rate</TableHead>
            <TableHead>Status</TableHead>
            <TableHead class="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {#each filteredRoles as role}
            <TableRow>
              <TableCell class="font-mono">{role.code}</TableCell>
              <TableCell class="font-medium">{role.name}</TableCell>
              <TableCell class="text-muted-foreground">
                {role.description || '-'}
              </TableCell>
              <TableCell class="font-mono">
                {formatCurrency(role.hourlyRate)}
              </TableCell>
              <TableCell>
                <Badge variant={role.isActive ? 'default' : 'secondary'}>
                  {role.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell class="text-right">
                <div class="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    on:click={() => openEditDialog(role)}
                    aria-label="Edit role {role.name}"
                  >
                    <Edit class="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    on:click={() => openDeleteDialog(role)}
                    aria-label="Delete role {role.name}"
                  >
                    <Trash2 class="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          {/each}
        </TableBody>
      </Table>

      {#if filteredRoles.length === 0}
        <div class="text-center py-8 text-muted-foreground">
          {searchTerm || !filterActive ? 'No roles found' : 'No roles created yet'}
        </div>
      {/if}
    </CardContent>
  </Card>
</div>

<!-- Create Role Dialog -->
<Dialog bind:open={showCreateDialog}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Create New Role</DialogTitle>
      <DialogDescription>
        Add a new role to your organization. The code must contain only uppercase letters and underscores.
      </DialogDescription>
    </DialogHeader>
    <div class="space-y-4">
      <div>
        <Label for="create-code">Code *</Label>
        <Input
          id="create-code"
          bind:value={createForm.code}
          placeholder="e.g., HEAD_CHEF"
          class={!validateCode(createForm.code) && createForm.code ? 'border-destructive' : ''}
        />
        {#if !validateCode(createForm.code) && createForm.code}
          <p class="text-sm text-destructive mt-1">
            Code must contain only uppercase letters and underscores
          </p>
        {/if}
      </div>
      <div>
        <Label for="create-name">Name *</Label>
        <Input
          id="create-name"
          bind:value={createForm.name}
          placeholder="e.g., Head Chef"
        />
      </div>
      <div>
        <Label for="create-description">Description</Label>
        <Textarea
          id="create-description"
          bind:value={createForm.description}
          placeholder="Brief description of the role"
        />
      </div>
      <div>
        <Label for="create-rate">Hourly Rate (AUD)</Label>
        <div class="relative">
          <DollarSign class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="create-rate"
            type="number"
            step="0.01"
            min="0"
            bind:value={createForm.hourlyRate}
            placeholder="0.00"
            class="pl-10"
          />
        </div>
      </div>
    </div>
    <DialogFooter>
      <Button variant="outline" onclick={() => showCreateDialog = false}>
        Cancel
      </Button>
      <Button 
        onclick={handleCreate}
        disabled={loading || !createForm.code || !createForm.name || !validateCode(createForm.code)}
      >
        {loading ? 'Creating...' : 'Create Role'}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<!-- Edit Role Dialog -->
<Dialog bind:open={showEditDialog}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit Role</DialogTitle>
      <DialogDescription>
        Update the role details. The code must contain only uppercase letters and underscores.
      </DialogDescription>
    </DialogHeader>
    <div class="space-y-4">
      <div>
        <Label for="edit-code">Code *</Label>
        <Input
          id="edit-code"
          bind:value={editForm.code}
          placeholder="e.g., HEAD_CHEF"
          class={editForm.code && !validateCode(editForm.code) ? 'border-destructive' : ''}
        />
        {#if editForm.code && !validateCode(editForm.code)}
          <p class="text-sm text-destructive mt-1">
            Code must contain only uppercase letters and underscores
          </p>
        {/if}
      </div>
      <div>
        <Label for="edit-name">Name *</Label>
        <Input
          id="edit-name"
          bind:value={editForm.name}
          placeholder="e.g., Head Chef"
        />
      </div>
      <div>
        <Label for="edit-description">Description</Label>
        <Textarea
          id="edit-description"
          bind:value={editForm.description}
          placeholder="Brief description of the role"
        />
      </div>
      <div>
        <Label for="edit-rate">Hourly Rate (AUD)</Label>
        <div class="relative">
          <DollarSign class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="edit-rate"
            type="number"
            step="0.01"
            min="0"
            bind:value={editForm.hourlyRate}
            placeholder="0.00"
            class="pl-10"
          />
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <Switch
          id="edit-active"
          bind:checked={editForm.isActive}
        />
        <Label for="edit-active">Active</Label>
      </div>
    </div>
    <DialogFooter>
      <Button variant="outline" onclick={() => showEditDialog = false}>
        Cancel
      </Button>
      <Button 
        onclick={handleUpdate}
        disabled={loading || !editForm.code || !editForm.name || !validateCode(editForm.code)}
      >
        {loading ? 'Updating...' : 'Update Role'}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<!-- Delete Role Dialog -->
<Dialog bind:open={showDeleteDialog}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Delete Role</DialogTitle>
      <DialogDescription>
        Are you sure you want to delete "{selectedRole?.name}"? This action cannot be undone.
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
        {loading ? 'Deleting...' : 'Delete Role'}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
