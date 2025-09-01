<script lang="ts">
  import { onMount } from 'svelte';
  import { Button } from "$lib/components/ui/index";
  import { Input } from "$lib/components/ui/index";
  import { Label } from "$lib/components/ui/index";
  import * as Select from "$lib/components/ui/select/index";
  import { Switch } from "$lib/components/ui/switch/index";
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "$lib/components/ui/index";
  import { PlusIcon, TrashIcon, ClockIcon } from "lucide-svelte";
  import type { Schedule, CreateScheduleData, UpdateScheduleData, CreateShiftData } from "$lib/types/schedules.js";

  const { schedule, onSave, onCancel } = $props<{
    schedule?: Schedule;
    onSave: (data: CreateScheduleData | UpdateScheduleData) => Promise<void>;
    onCancel: () => void;
  }>();

  let isLoading = $state(false);
  let error = $state<string | null>(null);
  
  // Form data
  let name = $state("");
  let description = $state("");
  let scheduleType = $state<'weekly' | 'biweekly' | 'monthly' | 'custom'>('weekly');
  let isActive = $state(true);
  let isDefault = $state(false);
  
  // Shifts data
  let shifts = $state<CreateShiftData[]>([]);

  const scheduleTypes = [
    { value: "weekly", label: "Weekly" },
    { value: "biweekly", label: "Bi-weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "custom", label: "Custom" },
  ];

  const daysOfWeek = [
    { value: 0, label: "Sunday" },
    { value: 1, label: "Monday" },
    { value: 2, label: "Tuesday" },
    { value: 3, label: "Wednesday" },
    { value: 4, label: "Thursday" },
    { value: 5, label: "Friday" },
    { value: 6, label: "Saturday" },
  ];

  const triggerContent = $derived(
    scheduleTypes.find((t) => t.value === scheduleType)?.label ?? "Select type"
  );

  onMount(() => {
    if (schedule) {
      // Edit mode - populate form with existing data
      name = schedule.name;
      description = schedule.description || "";
      scheduleType = schedule.scheduleType;
      isActive = schedule.isActive;
      isDefault = schedule.isDefault;
      
      // Convert existing shifts to form format
      shifts = schedule.shifts?.map(shift => ({
        dayOfWeek: shift.dayOfWeek,
        startTime: shift.startTime,
        endTime: shift.endTime,
        breakDuration: shift.breakDuration,
        isWorkingDay: shift.isWorkingDay
      })) || [];
    } else {
      // Create mode - start with empty shifts array
      // Users can add shifts manually or use templates
      shifts = [];
    }
  });

  function setupDefaultWeeklySchedule() {
    shifts = [];
    // Add Monday to Friday shifts
    for (let day = 1; day <= 5; day++) {
      shifts.push({
        dayOfWeek: day,
        startTime: "09:00",
        endTime: "17:00",
        breakDuration: 60,
        isWorkingDay: true
      });
    }
  }

  function setupStandardWorkWeek() {
    setupDefaultWeeklySchedule();
  }

  function addShift() {
    shifts = [...shifts, {
      dayOfWeek: 1, // Monday
      startTime: "09:00",
      endTime: "17:00",
      breakDuration: 60,
      isWorkingDay: true
    }];
  }

  function removeShift(index: number) {
    shifts = shifts.filter((_, i) => i !== index);
  }

  function updateShift(index: number, field: keyof CreateShiftData, value: any) {
    shifts = shifts.map((shift, i) => 
      i === index ? { ...shift, [field]: value } : shift
    );
  }

  function getDayLabel(dayOfWeek: number): string {
    return daysOfWeek.find(day => day.value === dayOfWeek)?.label || "Unknown";
  }

  function validateForm(): boolean {
    if (!name.trim()) {
      error = "Schedule name is required";
      return false;
    }

    // Allow empty schedules - users can add shifts later
    // if (shifts.length === 0) {
    //   error = "At least one shift is required";
    //   return false;
    // }

    // Validate shifts only if they exist
    if (shifts.length > 0) {
      for (let i = 0; i < shifts.length; i++) {
        const shift = shifts[i];
        if (!shift.startTime || !shift.endTime) {
          error = `Shift ${i + 1}: Start and end times are required`;
          return false;
        }

        if (shift.startTime >= shift.endTime) {
          error = `Shift ${i + 1}: End time must be after start time`;
          return false;
        }

        if (shift.breakDuration < 0) {
          error = `Shift ${i + 1}: Break duration cannot be negative`;
          return false;
        }
      }
    }

    error = null;
    return true;
  }

  async function handleSubmit() {
    if (!validateForm()) {
      return;
    }

    try {
      isLoading = true;
      error = null;

      const formData = {
        name: name.trim(),
        description: description.trim() || undefined,
        scheduleType,
        isActive,
        isDefault,
        shifts
      };

      await onSave(formData);
    } catch (err) {
      console.error('Error saving schedule:', err);
      error = err instanceof Error ? err.message : "Failed to save schedule";
    } finally {
      isLoading = false;
    }
  }

  function handleCancel() {
    onCancel();
  }
</script>

<div class="max-w-4xl mx-auto space-y-6">
  <Card class="w-full">
    <CardHeader class="w-full">
      <CardTitle class="w-full">{schedule ? 'Edit Schedule' : 'Create New Schedule'}</CardTitle>
      <CardDescription class="w-full">
        {schedule ? 'Update the schedule details and shifts' : 'Create a new work schedule template'}
      </CardDescription>
    </CardHeader>
    <CardContent class="space-y-6">
      {#if error}
        <div class="p-4 bg-red-50 border border-red-200 rounded-md">
          <div class="text-red-800 font-medium">Error</div>
          <div class="text-red-600 text-sm">{error}</div>
        </div>
      {/if}

      <!-- Basic Information -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="space-y-2">
          <Label for="name">Schedule Name *</Label>
          <Input 
            id="name"
            type="text" 
            placeholder="e.g., Standard Work Week"
            bind:value={name}
            required
          />
        </div>

        <div class="space-y-2">
          <Label for="type">Schedule Type</Label>
          <Select.Root type="single" bind:value={scheduleType}>
            <Select.Trigger>
              {triggerContent}
            </Select.Trigger>
            <Select.Content>
              <Select.Group>
                <Select.Label>Schedule Types</Select.Label>
                {#each scheduleTypes as type (type.value)}
                  <Select.Item value={type.value} label={type.label}>
                    {type.label}
                  </Select.Item>
                {/each}
              </Select.Group>
            </Select.Content>
          </Select.Root>
        </div>
      </div>

      <div class="space-y-2">
        <Label for="description">Description</Label>
        <Input 
          id="description"
          type="text" 
          placeholder="Optional description of this schedule"
          bind:value={description}
        />
      </div>

      <div class="flex gap-4">
        <div class="flex items-center space-x-2">
          <Switch id="active" bind:checked={isActive} />
          <Label for="active">Active</Label>
        </div>
        <div class="flex items-center space-x-2">
          <Switch id="default" bind:checked={isDefault} />
          <Label for="default">Default Schedule</Label>
        </div>
      </div>

      <!-- Shifts Management -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-medium">Shifts (Optional)</h3>
            <p class="text-sm text-gray-500">Define working hours for each day. You can add shifts now or later.</p>
          </div>
          <Button variant="outline" size="sm" onclick={addShift}>
            <PlusIcon class="w-4 h-4 mr-2" />
            Add Shift
          </Button>
        </div>

        {#if shifts.length === 0}
          <div class="text-center py-8 text-gray-500">
            <ClockIcon class="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No shifts defined yet</p>
            <p class="text-sm text-gray-400 mb-4">You can create an empty schedule and add shifts later, or add shifts now.</p>
            <div class="flex gap-2 justify-center">
              <Button variant="outline" size="sm" onclick={addShift}>
                <PlusIcon class="w-4 h-4 mr-2" />
                Add First Shift
              </Button>
              <Button variant="outline" size="sm" onclick={setupStandardWorkWeek}>
                <ClockIcon class="w-4 h-4 mr-2" />
                Standard Work Week
              </Button>
            </div>
          </div>
        {:else}
          <div class="space-y-4">
            {#each shifts as shift, index (index)}
              <Card>
                <CardContent class="pt-4">
                  <div class="flex items-center justify-between mb-4">
                    <h4 class="font-medium">Shift {index + 1}</h4>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onclick={() => removeShift(index)}
                      class="text-red-600 hover:text-red-700"
                    >
                      <TrashIcon class="w-4 h-4" />
                    </Button>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div class="space-y-2">
                      <Label>Day</Label>
                      <Select.Root 
                        type="single" 
                        value={shift.dayOfWeek.toString()}
                        onValueChange={(value) => updateShift(index, 'dayOfWeek', parseInt(value))}
                      >
                        <Select.Trigger>
                          {getDayLabel(shift.dayOfWeek)}
                        </Select.Trigger>
                        <Select.Content>
                          <Select.Group>
                            <Select.Label>Days of Week</Select.Label>
                            {#each daysOfWeek as day (day.value)}
                              <Select.Item value={day.value.toString()} label={day.label}>
                                {day.label}
                              </Select.Item>
                            {/each}
                          </Select.Group>
                        </Select.Content>
                      </Select.Root>
                    </div>

                    <div class="space-y-2">
                      <Label>Start Time</Label>
                      <Input 
                        type="time" 
                        bind:value={shift.startTime}
                        onchange={() => updateShift(index, 'startTime', shift.startTime)}
                      />
                    </div>

                    <div class="space-y-2">
                      <Label>End Time</Label>
                      <Input 
                        type="time" 
                        bind:value={shift.endTime}
                        onchange={() => updateShift(index, 'endTime', shift.endTime)}
                      />
                    </div>

                    <div class="space-y-2">
                      <Label>Break (minutes)</Label>
                      <Input 
                        type="number" 
                        min="0"
                        bind:value={shift.breakDuration}
                        onchange={() => updateShift(index, 'breakDuration', shift.breakDuration)}
                        placeholder="60"
                      />
                    </div>
                  </div>

                  <div class="flex items-center space-x-2 mt-4">
                    <Switch 
                      id={`working-${index}`}
                      checked={shift.isWorkingDay}
                      onCheckedChange={(checked) => updateShift(index, 'isWorkingDay', checked)}
                    />
                    <Label for={`working-${index}`}>Working Day</Label>
                  </div>
                </CardContent>
              </Card>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Action Buttons -->
      <div class="flex justify-end gap-4 pt-6 border-t">
        <Button variant="outline" onclick={handleCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button onclick={handleSubmit} disabled={isLoading}>
          {#if isLoading}
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          {/if}
          {schedule ? 'Update Schedule' : 'Create Schedule'}
        </Button>
      </div>
    </CardContent>
  </Card>
</div>
