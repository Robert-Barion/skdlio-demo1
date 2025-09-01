<script lang="ts" runes>
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/stores";
  import Header from "$lib/components/layout/Header.svelte";
  import { Button, Badge, Switch } from "$lib/components/ui/index";
  import { Input } from "$lib/components/ui/index";
  import { Label } from "$lib/components/ui/index";
  import * as Select from "$lib/components/ui/select/index";
  import * as Tabs from "$lib/components/ui/tabs/index";
  import {
    ClockIcon,
    SquarePen,
    TrashIcon,
    ArrowLeftIcon,
    CoffeeIcon,
    SettingsIcon,
    CalendarIcon,
  } from "lucide-svelte";
  import {
    getSchedule,
    deleteSchedule,
    updateSchedule,
  } from "$lib/api/schedules/schedules.js";
  import type {
    Schedule,
    ScheduleShift,
    UpdateShiftData,
  } from "$lib/types/schedules.js";

  // Get schedule ID from server-side load function
  const { data } = $props<{ data: { scheduleId: string } }>();

  let schedule = $state<Schedule | null>(null);
  let originalSchedule = $state<Schedule | null>(null);
  let isLoading = $state(true);
  let error = $state<string | null>(null);
  let showDeleteDialog = $state(false);
  let showDeleteConfirmModal = $state(false);
  let selectedDate = $state<Date | null>(null);
  let selectedShift = $state<ScheduleShift | null>(null);
  let isDialogOpen = $state(false);
  let selectedTab = $state("calendar");
  const scheduleId = $derived(data.scheduleId);

  // Color mapping for schedule types
  const getScheduleTypeBadgeProps = (scheduleType: string) => {
    switch (scheduleType) {
      case "weekly":
        return {
          variant: "default" as const,
          class: "bg-blue-100 text-blue-800 border-blue-200"
        };
      case "biweekly":
        return {
          variant: "outline" as const,
          class: "bg-purple-50 text-purple-700 border-purple-200"
        };
      case "monthly":
        return {
          variant: "outline" as const,
          class: "bg-green-50 text-green-700 border-green-200"
        };
      case "custom":
        return {
          variant: "outline" as const,
          class: "bg-orange-50 text-orange-700 border-orange-200"
        };
      default:
        return {
          variant: "secondary" as const,
          class: ""
        };
    }
  };

  // Global color mapping for status badges
  const getStatusBadgeProps = (isActive: boolean) => {
    if (isActive) {
      return {
        variant: "outline" as const,
        class: "bg-green-50 text-green-700 border-green-200"
      };
    } else {
      return {
        variant: "outline" as const,
        class: "bg-red-50 text-red-700 border-red-200"
      };
    }
  };

  // Calendar configuration based on schedule type
  const calendarConfig = $derived(() => {
    if (!schedule) return { weeks: 1, days: 7 };

    switch (schedule.scheduleType) {
      case "weekly":
        return { weeks: 1, days: 7 };
      case "biweekly":
        return { weeks: 2, days: 14 };
      case "monthly":
        return { weeks: 4, days: 28 };
      case "custom":
        return { weeks: 4, days: 28 }; // Default to 4 weeks for custom
      default:
        return { weeks: 1, days: 7 };
    }
  });

  // Load schedule data on mount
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
      // Store original values for reset functionality
      originalSchedule = JSON.parse(JSON.stringify(schedule));
    } catch (err) {
      console.error("Error loading schedule:", err);
      error = err instanceof Error ? err.message : "Failed to load schedule";
    } finally {
      isLoading = false;
    }
  }

  function handleEdit() {
    if (scheduleId) {
      goto(`/app/schedules/${scheduleId}/edit`);
    }
  }

  function handleBack() {
    goto("/app/schedules");
  }

  function handleDelete() {
    showDeleteDialog = true;
  }

  function handleDeleteFromSettings() {
    showDeleteConfirmModal = true;
  }

  async function handleDeleteConfirm() {
    if (!scheduleId) return;

    try {
      await deleteSchedule(scheduleId);
      goto("/app/schedules");
    } catch (err) {
      console.error("Error deleting schedule:", err);
      // Error will be handled by the dialog component
      throw err;
    }
  }

  function handleDeleteCancel() {
    showDeleteDialog = false;
    showDeleteConfirmModal = false;
  }

  function getShiftForDay(dayOfWeek: number): ScheduleShift | null {
    if (!schedule?.shifts) return null;
    return (
      schedule.shifts.find((shift) => shift.dayOfWeek === dayOfWeek) || null
    );
  }

  function openDayEditor(dayOfWeek: number) {
    const shift = getShiftForDay(dayOfWeek);
    selectedDate = new Date(); // Dummy date for display purposes
    selectedShift = shift;
    isDialogOpen = true;
  }

  function closeDayEditor() {
    isDialogOpen = false;
    selectedDate = null;
    selectedShift = null;
  }

  async function saveDayShift(shiftData: UpdateShiftData) {
    if (!schedule || !selectedDate) return;

    try {
      const dayOfWeek = selectedDate.getDay();
      const existingShift = schedule.shifts?.find(
        (s) => s.dayOfWeek === dayOfWeek
      );

      if (existingShift) {
        // Update existing shift
        const updatedShifts = schedule.shifts.map((s) =>
          s.dayOfWeek === dayOfWeek ? { ...s, ...shiftData } : s
        );

        await updateSchedule(schedule.id, { shifts: updatedShifts });
        schedule = { ...schedule, shifts: updatedShifts };
      } else {
        // Create new shift
        const newShift = {
          dayOfWeek,
          startTime: shiftData.startTime || "09:00",
          endTime: shiftData.endTime || "17:00",
          breakDuration: shiftData.breakDuration || 60,
          isWorkingDay: shiftData.isWorkingDay !== false,
        };

        const updatedShifts = [...(schedule.shifts || []), newShift as any];
        await updateSchedule(schedule.id, { shifts: updatedShifts });
        schedule = { ...schedule, shifts: updatedShifts };
      }

      closeDayEditor();
    } catch (err) {
      console.error("Error saving shift:", err);
      error = err instanceof Error ? err.message : "Failed to save shift";
    }
  }

  function getDayName(dayOfWeek: number): string {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return days[dayOfWeek];
  }

  function calculateDuration(startTime: string, endTime: string, breakDuration: number): number {
    // Parse times (HH:MM format)
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    // Calculate total minutes
    const startTotalMinutes = startHour * 60 + startMin;
    const endTotalMinutes = endHour * 60 + endMin;
    
    // Calculate working minutes (subtract break)
    const totalMinutes = endTotalMinutes - startTotalMinutes - breakDuration;
    
    // Convert to hours with one decimal place
    return Math.round((totalMinutes / 60) * 10) / 10;
  }

  function getMonthName(date: Date): string {
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  function getCalendarDays(): number[] {
    const config = calendarConfig();
    return Array.from({ length: config.days }, (_, i) => i);
  }

  async function handleResetSettings() {
    if (schedule && originalSchedule) {
      // Restore original values
      schedule = JSON.parse(JSON.stringify(originalSchedule));
      // Save the restored values back to database
      await updateSchedule(schedule.id, schedule);
    }
  }

  async function handleSaveSettings() {
    // TODO: Implement save functionality
    console.log("Saving settings");
    // Save the schedule to the database
    await updateSchedule(schedule.id, schedule);
    // Reload the schedule
    await loadSchedule();
  }
  </script>

<svelte:head>
  <title
    >{schedule
      ? `${schedule.name} | Schedule Calendar`
      : "Schedule Calendar | SKDLio"}</title
  >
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
        onclick={loadSchedule}
      >
        Try Again
      </button>
    </div>
  </div>
{:else if schedule}
  {@const badgeProps = getScheduleTypeBadgeProps(schedule.scheduleType)}
  {@const statusBadgeProps = getStatusBadgeProps(schedule.isActive)}
  <div class="mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">          
        <div>
          <h1 class="text-2xl font-bold">{schedule.name}</h1>
          <div class="flex items-center gap-0"> 
            <Button variant="link" size="sm" onclick={handleBack}>
              <ArrowLeftIcon class="w-4 h-4" />
              Back
            </Button>
            <p class="text-gray-600">
              {schedule.description || "No description"}
            </p>
          </div>
          
        </div>
      
      <div class="p-0 m-0">
        <Badge variant={badgeProps.variant} class={`capitalize ${badgeProps.class}`}>
          {schedule.scheduleType}
        </Badge>
        <Badge variant={statusBadgeProps.variant} class={statusBadgeProps.class}>
          {schedule.isActive ? "Active" : "Inactive"}
        </Badge>
        {#if schedule.isDefault}
          <Badge variant="outline" class="text-yellow-700 border-yellow-200 bg-yellow-50">
            Default
          </Badge>
        {/if}
        <Badge variant="outline">
          {schedule.shifts?.length || 0} shifts
        </Badge>        
      </div>
    </div>

    <!-- Tabs -->
    <Tabs.Root bind:value={selectedTab} class="">
      <Tabs.List class="grid w-full grid-cols-2">
        <Tabs.Trigger value="calendar" class="flex items-center gap-2">
          <CalendarIcon class="w-4 h-4" />
          Calendar
        </Tabs.Trigger>
        <Tabs.Trigger value="settings" class="flex items-center gap-2">
          <SettingsIcon class="w-4 h-4" />
          Settings
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="calendar" class="space-y-4">
        <!-- Schedule Pattern View -->
        <div class="w-full">
          <!-- Pattern Grid -->
          <div class="grid grid-cols-7 gap-1">
            <!-- Day Headers -->
            <div class="p-2 text-center font-medium text-sm text-gray-600">Sun</div>
            <div class="p-2 text-center font-medium text-sm text-gray-600">Mon</div>
            <div class="p-2 text-center font-medium text-sm text-gray-600">Tue</div>
            <div class="p-2 text-center font-medium text-sm text-gray-600">Wed</div>
            <div class="p-2 text-center font-medium text-sm text-gray-600">Thu</div>
            <div class="p-2 text-center font-medium text-sm text-gray-600">Fri</div>
            <div class="p-2 text-center font-medium text-sm text-gray-600">Sat</div>

            <!-- Pattern Days -->
            {#each getCalendarDays() as dayIndex, index (dayIndex.toString())}
              {@const dayOfWeek = dayIndex % 7}
              {@const shift = getShiftForDay(dayOfWeek)}
              {@const dayName = getDayName(dayOfWeek)}

              <button
                type="button"
                class="relative rounded-sm p-2 min-h-[100px] cursor-pointer hover:bg-gray-50 transition-colors border border-gray-200 text-left w-full h-full"
                onclick={() => openDayEditor(dayOfWeek)}
              >
                <!-- Day Number -->
                <div class="text-sm font-medium mb-2">
                  {dayIndex + 1}
                </div>

                <!-- Day Schedule Card -->
                <div class="space-y-1 flex-1">
                  {#if shift && shift.isWorkingDay}
                    <div
                      class="bg-green-100 border border-green-200 rounded p-2 text-xs h-full flex flex-col justify-start"
                    >
                      <div class="text-green-600 flex items-center gap-1">
                        <ClockIcon class="w-3 h-3" />
                        {shift.startTime.substring(0, 5)} - {shift.endTime.substring(0, 5)}
                      </div>
                      <div class="text-green-600 text-xs">
                        
                      </div>
                      {#if shift.breakDuration > 0}
                        <div class="flex items-center gap-1 text-green-600 text-xs">
                        {calculateDuration(shift.startTime, shift.endTime, shift.breakDuration)}h
                          <CoffeeIcon class="w-3 h-3" />
                          {shift.breakDuration}m
                        </div>
                      {/if}
                    </div>
                  {:else if shift && !shift.isWorkingDay}
                    <div
                      class="bg-gray-100 border border-gray-200 rounded p-2 text-xs h-full flex flex-col justify-start"
                    >
                      <div class="font-medium text-gray-800">{dayName}</div>
                      <div class="text-gray-600">Non-working day</div>
                    </div>
                  {:else}
                    <div
                      class="bg-gray-50 border border-gray-200 rounded p-2 text-xs h-full flex flex-col justify-start"
                    >
                      <div class="font-medium text-gray-600">{dayName}</div>
                      <div class="text-gray-500">No schedule</div>
                    </div>
                  {/if}
                </div>
              </button>
            {/each}
          </div>
        </div>
      </Tabs.Content>

      <Tabs.Content value="settings" class="space-y-6">
        <div class="space-y-6">
          <div class="space-y-4">
            <h3 class="text-lg font-semibold">Schedule Settings</h3>
            
            <div class="space-y-4">
              <!-- Schedule Name and Type on same row -->
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="schedule-name">Schedule Name *</Label>
                  <Input 
                    id="schedule-name" 
                    type="text" 
                    value={schedule.name}
                  />
                </div>

                <div class="space-y-2">
                  <Label for="schedule-type">Schedule Type</Label>
                  <Select.Root type="single" bind:value={schedule.scheduleType}>
                    <Select.Trigger class="w-[180px]">
                      {schedule.scheduleType}
                    </Select.Trigger>
                    <Select.Content>
                      <Select.Item value="weekly">Weekly</Select.Item>
                      <Select.Item value="biweekly">Biweekly</Select.Item>
                      <Select.Item value="monthly">Monthly</Select.Item>
                      <Select.Item value="custom">Custom</Select.Item>
                    </Select.Content>
                  </Select.Root>
                </div>
              </div>

              <!-- Description below -->
              <div class="space-y-2">
                <Label for="schedule-description">Description</Label>
                <Input 
                  id="schedule-description" 
                  type="text" 
                  value={schedule.description || ""}
                />
              </div>

              <!-- Toggles at the bottom -->
              <div class="space-y-4 pt-4">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <Switch
                      id="active-toggle"
                      checked={schedule.isActive}
                    
                    />
                    <Label for="active-toggle">Active</Label>
                  </div>
                </div>

                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <Switch
                      id="default-toggle"
                      checked={schedule.isDefault}
                      
                    />
                    <Label for="default-toggle">Default Schedule</Label>
                  </div>
                </div>
              </div>
              <!-- Controls to save or reset settings -->
              <div class="flex justify-between gap-2">
                <Button variant="destructive" onclick={handleDeleteFromSettings}>
                  <TrashIcon class="w-4 h-4 mr-2" />
                  Delete Schedule
                </Button>
                <div class="flex gap-2">
                  <Button variant="outline" onclick={handleResetSettings}>Reset</Button>
                  <Button variant="default" onclick={handleSaveSettings}>Save</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Tabs.Content>
    </Tabs.Root>

    <!-- Delete Confirmation Modal -->
    {#if showDeleteConfirmModal}
      <div class="fixed inset-0 z-50 flex items-center justify-center">
        <button
          type="button"
          class="fixed inset-0 bg-black/50"
          onclick={handleDeleteCancel}
          aria-label="Close modal"
        ></button>
        <div class="relative bg-white rounded-lg p-6 w-full max-w-md mx-4">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-red-600">Delete Schedule</h2>
            <button
              class="text-gray-400 hover:text-gray-600"
              onclick={handleDeleteCancel}
            >
              ✕
            </button>
          </div>

          <p class="text-sm text-gray-600 mb-4">
            Are you sure you want to delete "{schedule?.name}"? This action cannot be undone.
          </p>

          <div class="flex justify-end gap-2">
            <Button variant="outline" onclick={handleDeleteCancel}>Cancel</Button>
            <Button variant="destructive" onclick={handleDeleteConfirm}>
              Delete Schedule
            </Button>
          </div>
        </div>
      </div>
    {/if}

    <!-- Day Editor Dialog -->
    {#if isDialogOpen}
      <div class="fixed inset-0 z-50 flex items-center justify-center">
        <button
          type="button"
          class="fixed inset-0 bg-black/50"
          onclick={closeDayEditor}
          aria-label="Close dialog"
        ></button>
        <div class="relative bg-white rounded-lg p-6 w-full max-w-md mx-4">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold">
              {#if selectedShift}
                Edit Schedule for {getDayName(selectedShift.dayOfWeek)}
              {/if}
            </h2>
            <button
              class="text-gray-400 hover:text-gray-600"
              onclick={closeDayEditor}
            >
              ✕
            </button>
          </div>

          <p class="text-sm text-gray-600 mb-4">
            Configure the working hours and break time for this day.
          </p>

          {#if selectedDate && selectedShift}
            <div class="space-y-4">
              <div class="flex items-center space-x-2">
                <Switch
                  id="working-day"
                  checked={selectedShift.isWorkingDay}
                  onCheckedChange={(checked) =>
                    (selectedShift = {
                      ...selectedShift,
                      isWorkingDay: checked,
                    })}
                />
                <Label for="working-day">Working Day</Label>
              </div>

              {#if selectedShift.isWorkingDay}
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <Label for="start-time">Start Time</Label>
                    <Input
                      id="start-time"
                      type="time"
                      bind:value={selectedShift.startTime}
                    />
                  </div>
                  <div class="space-y-2">
                    <Label for="end-time">End Time</Label>
                    <Input
                      id="end-time"
                      type="time"
                      bind:value={selectedShift.endTime}
                    />
                  </div>
                </div>

                <div class="space-y-2">
                  <Label for="break-duration">Break Duration (minutes)</Label>
                  <Input
                    id="break-duration"
                    type="number"
                    min="0"
                    bind:value={selectedShift.breakDuration}
                    placeholder="60"
                  />
                </div>
              {/if}
            </div>
          {/if}

          <div class="flex justify-end gap-2 mt-6">
            <Button variant="outline" onclick={closeDayEditor}>Cancel</Button>
            <Button
              onclick={() => saveDayShift(selectedShift || {})}
              disabled={!selectedShift}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    {/if}
  </div>
{:else}
  <div class="max-w-4xl mx-auto">
    <Header
      title="Schedule Not Found"
      description="The requested schedule could not be found"
      textSize="h2"
    />
    <div class="text-center py-12">
      <p class="text-gray-500 mb-4">
        The schedule you're looking for doesn't exist or has been deleted.
      </p>
      <button
        class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        onclick={handleBack}
      >
        Back to Schedules
      </button>
    </div>
  </div>
{/if}
