<script lang="ts">
  import Header from "$lib/components/layout/Header.svelte";
  import type { Roster } from "$lib/types/rosters.js";
  import { onMount } from "svelte";
  import { Button, Badge } from "$lib/components/ui/index";
  import { buttonVariants } from "$lib/registry/ui/button/index.js";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import { getScheduleTypeBadgeColor, getActiveStatusBadgeColor } from "$lib/types/badge-colors.js";

  import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
  } from "$lib/components/ui/table";
  import {
    SearchIcon,
    PlusIcon,
    EditIcon,
    TrashIcon,
    EyeIcon,
    UsersIcon,
    BuildingIcon,
  } from "lucide-svelte";
  import { goto } from "$app/navigation";
  let isLoading = $state(true);
  let error = $state<string | null>(null);
  let rosters = $state<Roster[]>([]);
  let pagination = $state({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const scheduleTypes = [
    { value: "weekly", label: "Weekly" },
    { value: "biweekly", label: "Bi-weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "custom", label: "Custom" },
  ];
  onMount(() => {
    loadRoster();
  });

  async function loadRoster() {
    try {
      isLoading = true;
      error = null;
    } catch (err) {
      console.error("Error loading roster:", err);
      error = err instanceof Error ? err.message : "Failed to load roster";
    } finally {
      isLoading = false;
    }
  }

  function handleAddRoster() {

    goto('/app/roster/create');
  }

  function handleEditRoster(roster: Roster) {
    goto(`/app/roster/${roster.id}/edit`);
  }

  function handleViewRoster(roster: Roster) {
    goto(`/app/roster/${roster.id}`);
  }

  function handleDeleteRoster(roster: Roster) {
    // TODO: Implement delete confirmation dialog
    console.log('Delete roster:', roster.id);
  }

  function handlePageChange(page: number) {
    pagination.page = page;
    loadRoster();
  }
</script>

<svelte:head>
  <title>Rosters | SKDLio</title>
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
        title="Rosters"
        description="Manage your organization's rosters"
        textSize="h1"
      />
      <div class="flex gap-2">
        <Dialog.Root>
            <Dialog.Trigger class={buttonVariants({ variant: "default" })}>Create Roster</Dialog.Trigger
  >
            <Dialog.Content>
                <Dialog.Header>
                    <Dialog.Title>Create Roster</Dialog.Title>
                </Dialog.Header>
            </Dialog.Content>
            <Dialog.Footer>
                
            </Dialog.Footer>
        </Dialog.Root>
      </div>
    </div>
  </div>
  
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Name</TableHead>
        <TableHead>Type</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Shifts</TableHead>
        <TableHead>Employees</TableHead>
        <TableHead class="text-right">Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {#if isLoading}
        <TableRow>
          <TableCell colspan={6} class="text-center py-8">
            <div class="flex items-center justify-center gap-2">
              <div
                class="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"
              ></div>
              Loading rosters...
            </div>
          </TableCell>
        </TableRow>
      {:else if rosters.length === 0}
        <TableRow>
          <TableCell colspan={6} class="text-center py-8 text-gray-500">
            <div class="flex flex-col items-center gap-2">
              <div class="text-lg font-medium">No rosters found</div>
              <div class="text-sm">
                Create your first roster to get started.
              </div>
              <Button
                variant="outline"
                size="sm"
                onclick={handleAddRoster}
                class="mt-2"
              >
                <PlusIcon class="w-4 h-4 mr-2" />
                Create Roster
              </Button>
            </div>
          </TableCell>
        </TableRow>
      {:else}
        {#each rosters as roster (roster.id)}
          {@const badgeProps = getScheduleTypeBadgeColor(roster.RosterType)}
          {@const statusBadgeProps = getActiveStatusBadgeColor(roster.isActive)}
          <TableRow>
            <TableCell class="font-medium">
              <div>
                <div>{roster.name}</div>
                {#if roster.description}
                  <div class="text-sm text-gray-500">
                    {roster.description}
                  </div>
                {/if}
              </div>
            </TableCell>
            <TableCell>
              <Badge
                variant={badgeProps.variant}
                class={`capitalize ${badgeProps.class}`}
              >
                {roster.RosterType}
              </Badge>
            </TableCell>
            <TableCell>
              <div class="flex gap-1 items-center">
                <Badge
                  variant={statusBadgeProps.variant}
                  class={statusBadgeProps.class}
                >
                  { roster.isActive ? "Active" : "Inactive"}
                </Badge>
                {#if roster.isDefault}
                  <Badge
                    variant="outline"
                    class="text-yellow-700 border-yellow-200 bg-yellow-50"
                  >
                    Default
                  </Badge>
                {/if}
              </div>
            </TableCell>
            <TableCell>{roster.shifts?.length || 0} shifts</TableCell>
            <TableCell>{roster.employeeCount || 0} employees</TableCell>
            <TableCell class="text-right">
              <div class="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onclick={() => handleViewRoster(roster)}
                  title="View schedule"
                >
                  <EyeIcon class="w-4 h-4" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onclick={() => handleDeleteRoster(roster)}
                  title="Delete schedule"
                  class="text-red-600 hover:text-red-700"
                >
                  <TrashIcon class="w-4 h-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        {/each}
      {/if}
    </TableBody>
  </Table>

  {#if pagination.pages > 1}
    <div class="flex justify-center mt-6 gap-2">
      <Button
        variant="outline"
        disabled={pagination.page === 1}
        onclick={() => handlePageChange(pagination.page - 1)}
      >
        Previous
      </Button>
      <span class="px-4 py-2 text-sm">
        Page {pagination.page} of {pagination.pages}
      </span>
      <Button
        variant="outline"
        disabled={pagination.page === pagination.pages}
        onclick={() => handlePageChange(pagination.page + 1)}
      >
        Next
      </Button>
    </div>
  {/if}

  {#if rosters.length > 0}
    <div class="mt-4 text-sm text-gray-500 text-center">
      Showing {(pagination.page - 1) * pagination.limit + 1} to {Math.min(
        pagination.page * pagination.limit,
        pagination.total
      )} of {pagination.total} rosters
    </div>
  {/if}
{/if}
