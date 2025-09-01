<script lang="ts">
  import { goto } from "$app/navigation";
  import Header from "$lib/components/layout/Header.svelte";
  import { Button } from "$lib/components/ui/index";
  import { PlusIcon } from "lucide-svelte";

  let isLoading = $state(false);
  let error = $state<string | null>(null);

  async function handleSave() {
    try {
      isLoading = true;
      error = null;

      //const newRoster = await createRoster(data);

      // Navigate to the new schedule detail page
      //goto(`/app/roster/${newRoster}`);
    } catch (err) {
      console.error("Error creating schedule:", err);
      error = err instanceof Error ? err.message : "Failed to create schedule";
      throw err; // Re-throw to let the form handle the error
    } finally {
      isLoading = false;
    }
  }

  function handleCancel() {
    goto("/app/roster");
  }

  function loadRoster(
    event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }
  ) {
    throw new Error("Function not implemented.");
  }
</script>

<svelte:head>
  <title>Create Roster | SKDLio</title>
</svelte:head>

{#if isLoading}
  <div class="flex items-center justify-center min-h-96">
    <div class="flex items-center gap-2">
      <div
        class="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"
      ></div>
      <span>Loading rosters...</span>
    </div>
  </div>
{:else if error}
  <div class="mx-auto">
    <Header title="Error" description="Failed to load schedule" textSize="h2" />
    <div class="p-6 bg-red-50 border border-red-200 rounded-md">
      <div class="text-red-800 font-medium">Error loading roster</div>
      <div class="text-red-600 text-sm mt-1">{error}</div>
      <button
        class="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        onclick={loadRoster}
      >
        Try Again
      </button>
    </div>
  </div>
{:else}
<div class="mx-auto space-y-6">
  <div class="flex gap-4 mb-6 justify-between">
    <Header
      title="Create Roster"
      description="Set up a new roster for your organization"
      textSize="h1"
    />
    <div class="flex gap-2">
      <Button onclick={handleSave}>
        <PlusIcon class="w-4 h-4 mr-2" />
        Create Roster
      </Button>
    </div>
  </div>
  <div class="flex">
    Content here
  </div>
</div>
{/if}
