<script lang="ts" runes>
  import { createEventDispatcher } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
  import { AlertTriangle, Loader2 } from 'lucide-svelte';
  import type { Location, Role, CostCentre } from '$lib/types/cost-centres.js';

  const { open = false, item = null, itemType = null } = $props<{
    open?: boolean;
    item?: Location | Role | CostCentre | null;
    itemType?: 'location' | 'role' | null;
  }>();

  const dispatch = createEventDispatcher();
  let deleting = $state(false);

  function handleConfirm() {
    if (!item || !itemType) return;
    
    deleting = true;
    dispatch('confirm', { item, itemType });
  }

  function handleCancel() {
    dispatch('cancel');
  }

  function getItemName(): string {
    if (!item) return '';
    return item.name || item.code || 'Unknown';
  }

  function getItemTypeLabel(): string {
    switch (itemType) {
      case 'location':
        return 'Location';
      case 'role':
        return 'Role';
      default:
        return 'Item';
    }
  }
</script>

<Dialog open={open}>
  <DialogContent class="sm:max-w-md">
    <DialogHeader>
      <DialogTitle class="flex items-center gap-2">
        <AlertTriangle class="h-5 w-5 text-destructive" aria-hidden="true" />
        Delete {getItemTypeLabel()}
      </DialogTitle>
      <DialogDescription>
        Are you sure you want to delete <strong>{getItemName()}</strong>? This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    
    <DialogFooter class="flex gap-2">
      <Button 
        variant="outline" 
        onclick={handleCancel}
        disabled={deleting}
      >
        Cancel
      </Button>
      <Button 
        variant="destructive" 
        onclick={handleConfirm}
        disabled={deleting}
      >
        {#if deleting}
          <Loader2 class="h-4 w-4 mr-2 animate-spin" aria-hidden="true" />
          Deleting...
        {:else}
          Delete
        {/if}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
