<script lang="ts" runes>
  import { Button } from "$lib/components/ui/index";
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "$lib/components/ui/index";
  import { AlertTriangleIcon, TrashIcon } from "lucide-svelte";
  import type { Schedule } from "$lib/types/schedules.js";

  const { schedule, onConfirm, onCancel, isOpen } = $props<{
    schedule: Schedule;
    onConfirm: () => Promise<void>;
    onCancel: () => void;
    isOpen: boolean;
  }>();

  let isLoading = $state(false);
  let error = $state<string | null>(null);

  async function handleConfirm() {
    try {
      isLoading = true;
      error = null;
      await onConfirm();
    } catch (err) {
      console.error('Error deleting schedule:', err);
      error = err instanceof Error ? err.message : "Failed to delete schedule";
    } finally {
      isLoading = false;
    }
  }

  function handleCancel() {
    if (!isLoading) {
      onCancel();
    }
  }
</script>

{#if isOpen}
  <!-- Backdrop -->
  <div class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <Card class="w-full max-w-md">
      <CardHeader>
        <div class="flex items-center gap-3">
          <div class="p-2 bg-red-100 rounded-full">
            <AlertTriangleIcon class="w-6 h-6 text-red-600" />
          </div>
          <div>
            <CardTitle class="text-lg">Delete Schedule</CardTitle>
            <CardDescription>This action cannot be undone</CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent class="space-y-4">
        {#if error}
          <div class="p-3 bg-red-50 border border-red-200 rounded-md">
            <div class="text-red-800 text-sm">{error}</div>
          </div>
        {/if}

        <div class="space-y-2">
          <p class="text-sm text-gray-600">
            Are you sure you want to delete the schedule <strong>"{schedule.name}"</strong>?
          </p>
          
          <div class="bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <div class="text-yellow-800 text-sm font-medium mb-1">Warning:</div>
            <ul class="text-yellow-700 text-sm space-y-1">
              <li>• This will permanently delete the schedule and all its shifts</li>
              {#if schedule.employeeCount && schedule.employeeCount > 0}
                <li>• {schedule.employeeCount} employee(s) are currently assigned to this schedule</li>
                <li>• You must reassign these employees before deleting</li>
              {/if}
              {#if schedule.isDefault}
                <li>• This is marked as the default schedule</li>
                <li>• You must set another schedule as default first</li>
              {/if}
            </ul>
          </div>
        </div>

        <div class="flex gap-3 pt-4">
          <Button 
            variant="outline" 
            on:click={handleCancel} 
            disabled={isLoading}
            class="flex-1"
          >
            Cancel
          </Button>
          <Button 
            variant="destructive" 
            on:click={handleConfirm}
            disabled={isLoading}
            class="flex-1"
          >
            {#if isLoading}
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            {:else}
              <TrashIcon class="w-4 h-4 mr-2" />
            {/if}
            Delete Schedule
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
{/if}
