<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Textarea } from '$lib/components/ui/textarea';
  import { Switch } from '$lib/components/ui/switch';
  import { Badge } from '$lib/components/ui/badge';
  import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '$lib/components/ui/dialog';
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
  import { Plus, Edit, Trash2, Search, Filter, Loader2, AlertCircle } from 'lucide-svelte';
  import type { Location, CreateLocationData, UpdateLocationData } from '$lib/types/cost-centres.js';
  import { CostCentreService } from '$lib/api/cost-centres/CostCentreService.js';

  export let locations: Location[] = [];
  export let tenantId: string = 'default';

  const dispatch = createEventDispatcher();
  const costCentreService = new CostCentreService(tenantId);

  // State
  let showCreateDialog = false;
  let showEditDialog = false;
  let showDeleteDialog = false;
  let selectedLocation: Location | null = null;
  let searchTerm = '';
  let filterActive = true;
  let loading = false;
  let error: string | null = null;

  // Form data
  let createForm: CreateLocationData = {
    code: '',
    name: '',
    description: ''
  };

  let editForm: UpdateLocationData = {
    code: '',
    name: '',
    description: '',
    isActive: true
  };

  // Computed
  $: filteredLocations = locations.filter(location => {
    const matchesSearch = !searchTerm || 
      location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterActive ? location.isActive : true;
    return matchesSearch && matchesFilter;
  });

  // Actions
  function openCreateDialog(): void {
    createForm = { code: '', name: '', description: '' };
    showCreateDialog = true;
  }

  function openEditDialog(location: Location): void {
    selectedLocation = location;
    editForm = {
      code: location.code,
      name: location.name,
      description: location.description || '',
      isActive: location.isActive
    };
    showEditDialog = true;
  }

  function openDeleteDialog(location: Location): void {
    selectedLocation = location;
    showDeleteDialog = true;
  }

  async function handleCreate() {
    try {
      loading = true;
      error = null;

      await costCentreService.createLocation(createForm);
      showCreateDialog = false;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to create location';
    } finally {
      loading = false;
    }
  }

  async function handleUpdate() {
    if (!selectedLocation) return;

    try {
      loading = true;
      error = null;

      await costCentreService.updateLocation(selectedLocation.id, editForm);
      showEditDialog = false;
      selectedLocation = null;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to update location';
    } finally {
      loading = false;
    }
  }

  async function handleDelete() {
    if (!selectedLocation) return;

    try {
      loading = true;
      error = null;

      await costCentreService.deleteLocation(selectedLocation.id);
      showDeleteDialog = false;
      selectedLocation = null;
      dispatch('update');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to delete location';
    } finally {
      loading = false;
    }
  }

  function validateCode(code: string): boolean {
    return /^[A-Z_]+$/.test(code);
  }
</script>

<div class="space-y-4">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h2 class="text-2xl font-bold tracking-tight">Locations</h2>
      <p class="text-muted-foreground">
        Manage your organization's locations (Primary Cost Centres)
      </p>
    </div>
    <Button on:click={openCreateDialog} aria-label="Add new location">
      <Plus class="h-4 w-4 mr-2" aria-hidden="true" />
      Add Location
    </Button>
  </div>

  <!-- Filters -->
  <Card>
    <CardContent class="pt-6">
      <div class="flex items-center gap-4">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search locations..."
            bind:value={searchTerm}
            class="pl-10"
            aria-label="Search locations by name or code"
          />
        </div>
        <div class="flex items-center space-x-2">
          <Switch
            id="filter-active"
            bind:checked={filterActive}
            aria-label="Show active locations only"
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

  <!-- Locations Table -->
  <Card>
    <CardHeader>
      <CardTitle>All Locations</CardTitle>
      <CardDescription>
        {filteredLocations.length} of {locations.length} locations
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Status</TableHead>
            <TableHead class="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {#each filteredLocations as location (location.id)}
            <TableRow>
              <TableCell class="font-mono text-sm">{location.code}</TableCell>
              <TableCell class="font-medium">{location.name}</TableCell>
              <TableCell class="text-muted-foreground">{location.description || '-'}</TableCell>
              <TableCell>
                <Badge variant={location.isActive ? "default" : "secondary"}>
                  {location.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell class="text-right">
                <div class="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    on:click={() => openEditDialog(location)}
                    aria-label="Edit location {location.name}"
                  >
                    <Edit class="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    on:click={() => openDeleteDialog(location)}
                    aria-label="Delete location {location.name}"
                  >
                    <Trash2 class="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          {/each}
        </TableBody>
      </Table>
    </CardContent>
  </Card>

  <!-- Create Dialog -->
  <Dialog bind:open={showCreateDialog}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Create Location</DialogTitle>
        <DialogDescription>
          Add a new location to your organization's cost centre structure.
        </DialogDescription>
      </DialogHeader>
      <form on:submit|preventDefault={handleCreate} class="space-y-4">
        <div class="space-y-2">
          <Label for="create-code">Code</Label>
          <Input
            id="create-code"
            bind:value={createForm.code}
            placeholder="e.g., KITCHEN, BAR"
            required
            aria-describedby="code-help"
          />
          <p id="code-help" class="text-xs text-muted-foreground">
            Use uppercase letters and underscores only (e.g., MAIN_KITCHEN)
          </p>
        </div>
        <div class="space-y-2">
          <Label for="create-name">Name</Label>
          <Input
            id="create-name"
            bind:value={createForm.name}
            placeholder="e.g., Main Kitchen"
            required
          />
        </div>
        <div class="space-y-2">
          <Label for="create-description">Description</Label>
          <Textarea
            id="create-description"
            bind:value={createForm.description}
            placeholder="Optional description of the location"
            rows={3}
          />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" on:click={() => showCreateDialog = false}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading || !validateCode(createForm.code)}>
            {#if loading}
              <Loader2 class="h-4 w-4 mr-2 animate-spin" aria-hidden="true" />
              Creating...
            {:else}
              Create Location
            {/if}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>

  <!-- Edit Dialog -->
  <Dialog bind:open={showEditDialog}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit Location</DialogTitle>
        <DialogDescription>
          Update the location details and status.
        </DialogDescription>
      </DialogHeader>
      <form on:submit|preventDefault={handleUpdate} class="space-y-4">
        <div class="space-y-2">
          <Label for="edit-code">Code</Label>
          <Input
            id="edit-code"
            bind:value={editForm.code}
            required
            aria-describedby="edit-code-help"
          />
          <p id="edit-code-help" class="text-xs text-muted-foreground">
            Use uppercase letters and underscores only
          </p>
        </div>
        <div class="space-y-2">
          <Label for="edit-name">Name</Label>
          <Input
            id="edit-name"
            bind:value={editForm.name}
            required
          />
        </div>
        <div class="space-y-2">
          <Label for="edit-description">Description</Label>
          <Textarea
            id="edit-description"
            bind:value={editForm.description}
            rows={3}
          />
        </div>
        <div class="flex items-center space-x-2">
          <Switch
            id="edit-active"
            bind:checked={editForm.isActive}
          />
          <Label for="edit-active">Active</Label>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" on:click={() => showEditDialog = false}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading || !validateCode(editForm.code)}>
            {#if loading}
              <Loader2 class="h-4 w-4 mr-2 animate-spin" aria-hidden="true" />
              Updating...
            {:else}
              Update Location
            {/if}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>

  <!-- Delete Dialog -->
  <Dialog bind:open={showDeleteDialog}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Delete Location</DialogTitle>
        <DialogDescription>
          Are you sure you want to delete "{selectedLocation?.name}"? This action cannot be undone.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button type="button" variant="outline" on:click={() => showDeleteDialog = false}>
          Cancel
        </Button>
        <Button type="button" variant="destructive" on:click={handleDelete} disabled={loading}>
          {#if loading}
            <Loader2 class="h-4 w-4 mr-2 animate-spin" aria-hidden="true" />
            Deleting...
          {:else}
            Delete Location
          {/if}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</div>
