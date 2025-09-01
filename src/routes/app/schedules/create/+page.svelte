<script lang="ts">
  import { goto } from '$app/navigation';
  import Header from "$lib/components/layout/Header.svelte";
  import ScheduleForm from "$lib/components/schedules/ScheduleForm.svelte";
  import { createSchedule } from "$lib/api/schedules/schedules.js";
  import type { CreateScheduleData } from "$lib/types/schedules.js";

  let isLoading = $state(false);
  let error = $state<string | null>(null);

  async function handleSave(data: CreateScheduleData) {
    try {
      isLoading = true;
      error = null;
      
      const newSchedule = await createSchedule(data);
      
      // Navigate to the new schedule detail page
      goto(`/app/schedules/${newSchedule.id}`);
    } catch (err) {
      console.error('Error creating schedule:', err);
      error = err instanceof Error ? err.message : "Failed to create schedule";
      throw err; // Re-throw to let the form handle the error
    } finally {
      isLoading = false;
    }
  }

  function handleCancel() {
    goto('/app/schedules');
  }
</script>

<svelte:head>
  <title>Create Schedule | SKDLio</title>
</svelte:head>

<Header title="Create New Schedule" description="Set up a new work schedule template" textSize="h2" />

{#if error}
  <div class="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
    <div class="text-red-800 font-medium">Error</div>
    <div class="text-red-600 text-sm">{error}</div>
  </div>
{/if}

<ScheduleForm 
  onSave={handleSave}
  onCancel={handleCancel}
/>
