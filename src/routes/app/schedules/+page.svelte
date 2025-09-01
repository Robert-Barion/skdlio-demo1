<script lang="ts" runes>
  import { onMount } from 'svelte';
  import Header from "$lib/components/layout/Header.svelte";
  import { Button, Badge } from "$lib/components/ui/index";
  import * as Select from "$lib/components/ui/select/index";
  import { Input } from "$lib/components/ui/index";
  import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
  } from "$lib/components/ui/table";
  import { SearchIcon, PlusIcon, EditIcon, TrashIcon, EyeIcon, UsersIcon, BuildingIcon } from "lucide-svelte";
  import { goto } from '$app/navigation';
  import { getSchedules } from "$lib/api/schedules/schedules.js";
  import type { Schedule } from "$lib/types/schedules.js";
  import { getScheduleTypeBadgeColor, getActiveStatusBadgeColor } from "$lib/types/badge-colors.js";

  let schedules = $state<Schedule[]>([]);
  let isLoading = $state(true);
  let error = $state<string | null>(null);
  let searchTerm = $state("");
  let selectedType = $state("");
  let pagination = $state({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const scheduleTypes = [
    { value: "weekly", label: "Weekly" },
    { value: "biweekly", label: "Bi-weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "custom", label: "Custom" },
  ];

  // Color mapping for schedule types - now using centralized badge color system
  const getScheduleTypeBadgeProps = (scheduleType: string) => {
    return getScheduleTypeBadgeColor(scheduleType);
  };

  // Global color mapping for status badges - now using centralized badge color system
  const getStatusBadgeProps = (isActive: boolean) => {
    return getActiveStatusBadgeColor(isActive);
  };

  const triggerContent = $derived(
    scheduleTypes.find((t) => t.value === selectedType)?.label ?? "All types"
  );

  onMount(() => {
    loadSchedules();
  });

  async function loadSchedules() {
    try {
      isLoading = true;
      error = null;
      
      const response = await getSchedules({
        search: searchTerm || undefined,
        scheduleType: selectedType || undefined,
        page: pagination.page,
        limit: pagination.limit,
      });
      
      schedules = response.schedules;
      pagination = response.pagination;
    } catch (err) {
      console.error('Error loading schedules:', err);
      error = err instanceof Error ? err.message : "Failed to load schedules";
    } finally {
      isLoading = false;
    }
  }

  async function handleSearch() {
    pagination.page = 1; // Reset to first page
    await loadSchedules();
  }

  async function handleTypeChange() {
    pagination.page = 1; // Reset to first page
    await loadSchedules();
  }

  async function handlePageChange(newPage: number) {
    pagination.page = newPage;
    await loadSchedules();
  }

  function handleAddSchedule() {
    goto('/app/schedules/create');
  }

  function handleEditSchedule(schedule: Schedule) {
    goto(`/app/schedules/${schedule.id}/edit`);
  }

  function handleViewSchedule(schedule: Schedule) {
    goto(`/app/schedules/${schedule.id}`);
  }

  function handleDeleteSchedule(schedule: Schedule) {
    // TODO: Implement delete confirmation dialog
    console.log('Delete schedule:', schedule.id);
  }
</script>

<svelte:head>
  <title>Schedules | SKDLio</title>
</svelte:head>

{#if isLoading}
  <div class="flex items-center justify-center min-h-96">
    <div class="flex items-center gap-2">
      <div
        class="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"
      ></div>
      <span>Loading schedule...</span>
    </div>
  </div>
{:else if error}
  <div class="mx-auto">
    <Header title="Error" description="Failed to load schedule" textSize="h2" />
    <div class="p-6 bg-red-50 border border-red-200 rounded-md">
      <div class="text-red-800 font-medium">Error loading schedule</div>
      <div class="text-red-600 text-sm mt-1">{error}</div>
      <button
        class="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        onclick={loadSchedules}
      >
        Try Again
      </button>
    </div>
  </div>
{:else}
<div class="mx-auto space-y-6">
  <div class="flex gap-4 mb-6 justify-between">
    <Header title="Schedules" description="Manage work schedules and templates" textSize="h1" />
    <div class="flex gap-2">
      <!-- TODO: Add templates and assign functionality 
      
      <Button variant="outline" onclick={() => {}}>
        <BuildingIcon class="w-4 h-4 mr-2" />
        Templates
      </Button>
      <Button variant="outline" onclick={() => {}}>
        <UsersIcon class="w-4 h-4 mr-2" />
        Assign
      </Button>-->
      <Button onclick={handleAddSchedule}>
        <PlusIcon class="w-4 h-4 mr-2" />
        Add Schedule
      </Button>
    </div>
  </div>

  <div class="flex gap-4">
    <Select.Root type="single" bind:value={selectedType} onValueChange={handleTypeChange}>
      <Select.Trigger class="w-[180px]">
        {triggerContent}
      </Select.Trigger>
      <Select.Content>
        <Select.Group>
          <Select.Label>Schedule Types</Select.Label>
          <Select.Item value="" label="All types">All types</Select.Item>
          {#each scheduleTypes as type (type.value)}
            <Select.Item value={type.value} label={type.label}>
              {type.label}
            </Select.Item>
          {/each}
        </Select.Group>
      </Select.Content>
    </Select.Root>
    <div class="flex gap-2">
      <Input 
        type="text" 
        class="max-w-xs" 
        placeholder="Search schedules"
        bind:value={searchTerm}
      />
      <Button variant="outline" onclick={handleSearch}>
        <SearchIcon class="w-4 h-4" />
      </Button>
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
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
            Loading schedules...
          </div>
        </TableCell>
      </TableRow>
    {:else if schedules.length === 0}
      <TableRow>
        <TableCell colspan={6} class="text-center py-8 text-gray-500">
          <div class="flex flex-col items-center gap-2">
            <div class="text-lg font-medium">No schedules found</div>
            <div class="text-sm">Create your first schedule to get started.</div>
            <Button variant="outline" size="sm" onclick={handleAddSchedule} class="mt-2">
              <PlusIcon class="w-4 h-4 mr-2" />
              Create Schedule
            </Button>
          </div>
        </TableCell>
      </TableRow>
    {:else}
      {#each schedules as schedule (schedule.id)}
        {@const badgeProps = getScheduleTypeBadgeProps(schedule.scheduleType)}
        {@const statusBadgeProps = getStatusBadgeProps(schedule.isActive)}
        <TableRow>
          <TableCell class="font-medium">
            <div>
              <div>{schedule.name}</div>
              {#if schedule.description}
                <div class="text-sm text-gray-500">{schedule.description}</div>
              {/if}
            </div>
          </TableCell>
          <TableCell>
            <Badge variant={badgeProps.variant} class={`capitalize ${badgeProps.class}`}>
              {schedule.scheduleType}
            </Badge>
          </TableCell>
          <TableCell>
            <div class="flex gap-1 items-center">
              <Badge variant={statusBadgeProps.variant} class={statusBadgeProps.class}>
                {schedule.isActive ? 'Active' : 'Inactive'}
              </Badge>
              {#if schedule.isDefault}
                <Badge variant="outline" class="text-yellow-700 border-yellow-200 bg-yellow-50">
                  Default
                </Badge>
              {/if}
            </div>
          </TableCell>
          <TableCell>{schedule.shifts?.length || 0} shifts</TableCell>
          <TableCell>{schedule.employeeCount || 0} employees</TableCell>
          <TableCell class="text-right">
            <div class="flex gap-2 justify-end">
              <Button 
                variant="outline" 
                size="sm" 
                onclick={() => handleViewSchedule(schedule)}
                title="View schedule"
              >
                <EyeIcon class="w-4 h-4" />
              </Button>
              
              <Button 
                variant="outline" 
                size="sm" 
                onclick={() => handleDeleteSchedule(schedule)}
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

{#if schedules.length > 0}
  <div class="mt-4 text-sm text-gray-500 text-center">
    Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} schedules
  </div>
{/if}
</div>
{/if}
