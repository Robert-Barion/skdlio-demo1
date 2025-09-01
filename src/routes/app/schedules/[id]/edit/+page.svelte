<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import Header from "$lib/components/layout/Header.svelte";
  import ScheduleForm from "$lib/components/schedules/ScheduleForm.svelte";
  import { getSchedule, updateSchedule } from "$lib/api/schedules/schedules.js";
  import type { Schedule, UpdateScheduleData } from "$lib/types/schedules.js";

  let schedule = $state<Schedule | null>(null);
  let isLoading = $state(true);
  let error = $state<string | null>(null);

  const scheduleId = $derived($page.params.id);

  onMount(() => {
    if (scheduleId) {
      loadSchedule();
    }
  });

  async function loadSchedule() {
    if (!scheduleId) return;
    
    try {
      isLoading = true;
      error = null;
      
      schedule = await getSchedule(scheduleId);
    } catch (err) {
      console.error('Error loading schedule:', err);
      error = err instanceof Error ? err.message : "Failed to load schedule";
    } finally {
      isLoading = false;
    }
  }

  async function handleSave(data: UpdateScheduleData) {
    if (!scheduleId) return;
    
    try {
      const updatedSchedule = await updateSchedule(scheduleId, data);
      
      // Navigate to the updated schedule detail page
      goto(`/app/schedules/${updatedSchedule.id}`);
    } catch (err) {
      console.error('Error updating schedule:', err);
      error = err instanceof Error ? err.message : "Failed to update schedule";
      throw err; // Re-throw to let the form handle the error
    }
  }

  function handleCancel() {
    goto('/app/schedules');
  }
</script>

<svelte:head>
  <title>{schedule ? `Edit ${schedule.name} | Schedules` : 'Edit Schedule | SKDLio'}</title>
</svelte:head>

{#if isLoading}
  <div class="flex items-center justify-center min-h-96">
    <div class="flex items-center gap-2">
      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
      <span>Loading schedule...</span>
    </div>
  </div>
{:else if error}
  <div class="max-w-4xl mx-auto">
    <Header title="Error" description="Failed to load schedule" textSize="h2" />
    <div class="p-6 bg-red-50 border border-red-200 rounded-md">
      <div class="text-red-800 font-medium">Error loading schedule</div>
      <div class="text-red-600 text-sm mt-1">{error}</div>
      <button 
        class="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        onclick={loadSchedule}
      >
        Try Again
      </button>
    </div>
  </div>
{:else if schedule}
  <Header title="Edit Schedule" description="Update schedule details and shifts" textSize="h2" />
  <ScheduleForm 
    {schedule}
    onSave={handleSave}
    onCancel={handleCancel}
  />
{:else}
  <div class="max-w-4xl mx-auto">
    <Header title="Schedule Not Found" description="The requested schedule could not be found" textSize="h2" />
    <div class="text-center py-12">
      <p class="text-gray-500 mb-4">The schedule you're looking for doesn't exist or has been deleted.</p>
      <button 
        class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        onclick={() => goto('/app/schedules')}
      >
        Back to Schedules
      </button>
    </div>
  </div>
{/if}
