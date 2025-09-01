<script lang="ts" >
  import { createEventDispatcher } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
  import { Badge } from '$lib/components/ui/badge';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Textarea } from '$lib/components/ui/textarea';
  import { Switch } from '$lib/components/ui/switch';
  import * as Select from '$lib/components/ui/select';
  import { Building2, Users, CheckCircle, AlertTriangle, Loader2, Save, X } from 'lucide-svelte';
  import type { Location, Role, CreateLocationData, CreateRoleData, UpdateLocationData, UpdateRoleData } from '$lib/types/cost-centres.js';
  import { CostCentreService } from '$lib/api/cost-centres/CostCentreService.js';

  const { tenantId = 'default', open = false, editItem = null, editType = null } = $props<{
    tenantId?: string;
    open?: boolean;
    editItem?: Location | Role | null;
    editType?: 'location' | 'role' | null;
  }>();

  const dispatch = createEventDispatcher();
  const costCentreService = new CostCentreService(tenantId);

  // Form state
  let selectedType = $state<'location' | 'role'>('location');
  let formData = $state({
    code: '',
    name: '',
    description: '',
    isActive: true,
    hourlyRate: 0
  });
  let loading = $state(false);
  let saving = $state(false);
  let error = $state<string | null>(null);
  let validationErrors = $state<Record<string, string>>({});

  // Reset form when modal opens/closes or edit item changes
  $effect(() => {
    if (open) {
      resetForm();
    }
  });

  $effect(() => {
    if (editItem && editType) {
      selectedType = editType;
      populateForm();
    }
  });

  function resetForm() {
    formData = {
      code: '',
      name: '',
      description: '',
      isActive: true,
      hourlyRate: 0
    };
    validationErrors = {};
    error = null;
    
    if (!editItem) {
      selectedType = 'location';
    }
  }

  function populateForm() {
    if (!editItem) return;
    
    formData = {
      code: editItem.code,
      name: editItem.name,
      description: editItem.description || '',
      isActive: editItem.isActive,
      hourlyRate: 'hourlyRate' in editItem ? editItem.hourlyRate || 0 : 0
    };
  }

  function validateForm(): boolean {
    validationErrors = {};

    // Code validation
    if (!formData.code.trim()) {
      validationErrors.code = 'Code is required';
    } else if (!/^[A-Z_]+$/.test(formData.code)) {
      validationErrors.code = 'Code must contain only uppercase letters and underscores';
    } else if (formData.code.length < 2 || formData.code.length > 50) {
      validationErrors.code = 'Code must be between 2 and 50 characters';
    }

    // Name validation
    if (!formData.name.trim()) {
      validationErrors.name = 'Name is required';
    } else if (formData.name.length > 255) {
      validationErrors.name = 'Name must be less than 255 characters';
    }

    // Hourly rate validation (for roles only)
    if (selectedType === 'role' && formData.hourlyRate < 0) {
      validationErrors.hourlyRate = 'Hourly rate must be positive';
    }

    return Object.keys(validationErrors).length === 0;
  }

  async function handleSave() {
    if (!validateForm()) {
      return;
    }

    try {
      saving = true;
      error = null;

      if (editItem) {
        // Update existing item
        if (selectedType === 'location') {
          const updateData: UpdateLocationData = {
            code: formData.code,
            name: formData.name,
            description: formData.description || undefined,
            isActive: formData.isActive
          };
          await costCentreService.updateLocation(editItem.id, updateData);
        } else {
          const updateData: UpdateRoleData = {
            code: formData.code,
            name: formData.name,
            description: formData.description || undefined,
            hourlyRate: formData.hourlyRate || undefined,
            isActive: formData.isActive
          };
          await costCentreService.updateRole(editItem.id, updateData);
        }
        
        dispatch('updated', { type: selectedType, item: editItem });
      } else {
        // Create new item
        if (selectedType === 'location') {
          const createData: CreateLocationData = {
            code: formData.code,
            name: formData.name,
            description: formData.description || undefined
          };
          const newLocation = await costCentreService.createLocation(createData);
          dispatch('created', { type: 'location', item: newLocation });
        } else {
          const createData: CreateRoleData = {
            code: formData.code,
            name: formData.name,
            description: formData.description || undefined,
            hourlyRate: formData.hourlyRate || undefined
          };
          const newRole = await costCentreService.createRole(createData);
          dispatch('created', { type: 'role', item: newRole });
        }
      }

      handleClose();
    } catch (err) {
      console.error('Error saving cost centre:', err);
      error = err instanceof Error ? err.message : 'Failed to save cost centre';
    } finally {
      saving = false;
    }
  }

  function handleClose() {
    if (!saving) {
      dispatch('close');
    }
  }

  function handleTypeChange(newType: 'location' | 'role') {
    selectedType = newType;
    // Reset hourly rate when switching to location
    if (newType === 'location') {
      formData.hourlyRate = 0;
    }
  }
</script>

<Dialog {open}>
  <DialogContent class="max-w-2xl max-h-[80vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>
        {editItem ? 'Edit' : 'Create'} {selectedType === 'location' ? 'Location' : 'Role'}
      </DialogTitle>
      <DialogDescription>
        {editItem 
          ? `Update the ${selectedType} details below.`
          : `Create a new ${selectedType} for your cost centre structure.`
        }
      </DialogDescription>
    </DialogHeader>

    <!-- Error Display -->
    {#if error}
      <div class="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
        <AlertTriangle class="h-4 w-4 text-destructive" />
        <span class="text-sm text-destructive">{error}</span>
      </div>
    {/if}

    <!-- Type Selection -->
    {#if !editItem}
      <div class="space-y-4">
        <Label for="type-select">Cost Centre Type</Label>
        <Select.Root type="single" bind:value={selectedType} onValueChange={handleTypeChange}>
          <Select.Trigger>
            <span class="flex items-center gap-2">
              {#if selectedType === 'location'}
                <Building2 class="h-4 w-4" />
                <span>Location</span>
              {:else if selectedType === 'role'}
                <Users class="h-4 w-4" />
                <span>Role</span>
              {:else}
                <span>Select type</span>
              {/if}
            </span>
          </Select.Trigger>
          <Select.Content>
            <Select.Item value="location">
              <div class="flex items-center gap-2">
                <Building2 class="h-4 w-4" />
                <span>Location</span>
              </div>
            </Select.Item>
            <Select.Item value="role">
              <div class="flex items-center gap-2">
                <Users class="h-4 w-4" />
                <span>Role</span>
              </div>
            </Select.Item>
          </Select.Content>
        </Select.Root>
      </div>
    {/if}

    <!-- Form -->
    <div class="space-y-6">
      <!-- Code Field -->
      <div class="space-y-2">
        <Label for="code">Code *</Label>
        <Input
          id="code"
          bind:value={formData.code}
          placeholder={selectedType === 'location' ? 'e.g., KITCHEN, MAIN_BAR' : 'e.g., HEAD_CHEF, SERVER'}
          class={validationErrors.code ? 'border-destructive' : ''}
        />
        {#if validationErrors.code}
          <p class="text-sm text-destructive">{validationErrors.code}</p>
        {/if}
        <p class="text-xs text-muted-foreground">
          Use uppercase letters and underscores only (2-50 characters)
        </p>
      </div>

      <!-- Name Field -->
      <div class="space-y-2">
        <Label for="name">Name *</Label>
        <Input
          id="name"
          bind:value={formData.name}
          placeholder={selectedType === 'location' ? 'e.g., Main Kitchen, Bar Area' : 'e.g., Head Chef, Server'}
          class={validationErrors.name ? 'border-destructive' : ''}
        />
        {#if validationErrors.name}
          <p class="text-sm text-destructive">{validationErrors.name}</p>
        {/if}
      </div>

      <!-- Description Field -->
      <div class="space-y-2">
        <Label for="description">Description</Label>
        <Textarea
          id="description"
          bind:value={formData.description}
          placeholder={selectedType === 'location' 
            ? 'Optional details about this location...' 
            : 'Optional details about this role...'
          }
          rows={3}
        />
      </div>

      <!-- Hourly Rate Field (Roles only) -->
      {#if selectedType === 'role'}
        <div class="space-y-2">
          <Label for="hourlyRate">Hourly Rate ($)</Label>
          <Input
            id="hourlyRate"
            type="number"
            step="0.01"
            min="0"
            bind:value={formData.hourlyRate}
            placeholder="e.g., 25.50"
            class={validationErrors.hourlyRate ? 'border-destructive' : ''}
          />
          {#if validationErrors.hourlyRate}
            <p class="text-sm text-destructive">{validationErrors.hourlyRate}</p>
          {/if}
          <p class="text-xs text-muted-foreground">
            Used for cost calculations and budget planning
          </p>
        </div>
      {/if}

      <!-- Active Status -->
      <div class="flex items-center justify-between">
        <div class="space-y-0.5">
          <Label for="isActive">Active Status</Label>
          <p class="text-xs text-muted-foreground">
            {formData.isActive ? 'This item is active and can be used' : 'This item is inactive and hidden'}
          </p>
        </div>
        <Switch id="isActive" bind:checked={formData.isActive} />
      </div>
    </div>

    <DialogFooter>
      <Button variant="outline" onclick={handleClose} disabled={saving}>
        <X class="h-4 w-4 mr-2" />
        Cancel
      </Button>
      <Button onclick={handleSave} disabled={saving}>
        {#if saving}
          <Loader2 class="h-4 w-4 mr-2 animate-spin" />
          Saving...
        {:else}
          <Save class="h-4 w-4 mr-2" />
          {editItem ? 'Update' : 'Create'} {selectedType === 'location' ? 'Location' : 'Role'}
        {/if}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
