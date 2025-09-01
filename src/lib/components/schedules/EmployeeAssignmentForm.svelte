<script lang="ts" runes>
  import { onMount } from 'svelte';
  import { Button } from "$lib/components/ui/index";
  import { Input } from "$lib/components/ui/index";
  import { Label } from "$lib/components/ui/index";
  import * as Select from "$lib/components/ui/select/index";
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "$lib/components/ui/index";
  import { Badge } from "$lib/components/ui/index";
  import { PlusIcon, TrashIcon, UsersIcon, CalendarIcon } from "lucide-svelte";
  import { getSchedules } from "$lib/api/schedules/schedules.js";
  import { assignEmployeeSchedules } from "$lib/api/schedules/schedules.js";
  import type { Schedule, EmployeeScheduleAssignment } from "$lib/types/schedules.js";
  import type { Employee } from "$lib/types/employee.js";

  const { employees, onSuccess, onCancel } = $props<{
    employees: Employee[];
    onSuccess: () => void;
    onCancel: () => void;
  }>();

  let isLoading = $state(false);
  let error = $state<string | null>(null);
  let schedules = $state<Schedule[]>([]);
  let assignments = $state<EmployeeScheduleAssignment[]>([]);
  let effectiveDate = $state(new Date().toISOString().split('T')[0]);

  onMount(() => {
    loadSchedules();
  });

  async function loadSchedules() {
    try {
      const response = await getSchedules({ isActive: true });
      schedules = response.schedules;
    } catch (err) {
      console.error('Error loading schedules:', err);
      error = 'Failed to load schedules';
    }
  }

  function addAssignment() {
    assignments = [...assignments, {
      employeeId: '',
      scheduleId: '',
      effectiveDate: effectiveDate
    }];
  }

  function removeAssignment(index: number) {
    assignments = assignments.filter((_, i) => i !== index);
  }

  function updateAssignment(index: number, field: keyof EmployeeScheduleAssignment, value: any) {
    assignments = assignments.map((assignment, i) => 
      i === index ? { ...assignment, [field]: value } : assignment
    );
  }

  function getEmployeeName(employeeId: string): string {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown Employee';
  }

  function getScheduleName(scheduleId: string): string {
    const schedule = schedules.find(sch => sch.id === scheduleId);
    return schedule ? schedule.name : 'Unknown Schedule';
  }

  function validateForm(): boolean {
    if (assignments.length === 0) {
      error = 'At least one assignment is required';
      return false;
    }

    for (let i = 0; i < assignments.length; i++) {
      const assignment = assignments[i];
      if (!assignment.employeeId) {
        error = `Assignment ${i + 1}: Employee is required`;
        return false;
      }
      if (!assignment.scheduleId) {
        error = `Assignment ${i + 1}: Schedule is required`;
        return false;
      }
      if (!assignment.effectiveDate) {
        error = `Assignment ${i + 1}: Effective date is required`;
        return false;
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

      const result = await assignEmployeeSchedules(assignments);

      if (result.success) {
        onSuccess();
      } else {
        // Handle partial success or errors
        const errorMessages = result.errors.map(err => 
          `${getEmployeeName(err.employeeId)}: ${err.error}`
        ).join(', ');
        error = `Some assignments failed: ${errorMessages}`;
      }
    } catch (err) {
      console.error('Error assigning schedules:', err);
      error = err instanceof Error ? err.message : "Failed to assign schedules";
    } finally {
      isLoading = false;
    }
  }

  function handleCancel() {
    onCancel();
  }
</script>

<div class="max-w-4xl mx-auto space-y-6">
  <Card>
    <CardHeader>
      <CardTitle class="flex items-center gap-2">
        <UsersIcon class="w-5 h-5" />
        Assign Schedules to Employees
      </CardTitle>
      <CardDescription>
        Assign work schedules to employees with effective dates
      </CardDescription>
    </CardHeader>
    <CardContent class="space-y-6">
      {#if error}
        <div class="p-4 bg-red-50 border border-red-200 rounded-md">
          <div class="text-red-800 font-medium">Error</div>
          <div class="text-red-600 text-sm">{error}</div>
        </div>
      {/if}

      <!-- Global Effective Date -->
      <div class="space-y-2">
        <Label for="effectiveDate">Default Effective Date</Label>
        <Input 
          id="effectiveDate"
          type="date" 
          bind:value={effectiveDate}
          class="max-w-xs"
        />
        <p class="text-sm text-gray-500">
          This date will be used for new assignments. You can override individual dates below.
        </p>
      </div>

      <!-- Assignments -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-medium">Employee Assignments</h3>
            <p class="text-sm text-gray-500">Assign schedules to employees</p>
          </div>
          <Button variant="outline" size="sm" on:click={addAssignment}>
            <PlusIcon class="w-4 h-4 mr-2" />
            Add Assignment
          </Button>
        </div>

        {#if assignments.length === 0}
          <div class="text-center py-8 text-gray-500">
            <UsersIcon class="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No assignments defined</p>
            <Button variant="outline" size="sm" on:click={addAssignment} class="mt-2">
              <PlusIcon class="w-4 h-4 mr-2" />
              Add First Assignment
            </Button>
          </div>
        {:else}
          <div class="space-y-4">
            {#each assignments as assignment, index (index)}
              <Card>
                <CardContent class="pt-4">
                  <div class="flex items-center justify-between mb-4">
                    <h4 class="font-medium">Assignment {index + 1}</h4>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      on:click={() => removeAssignment(index)}
                      class="text-red-600 hover:text-red-700"
                    >
                      <TrashIcon class="w-4 h-4" />
                    </Button>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="space-y-2">
                      <Label>Employee</Label>
                      <Select.Root 
                        type="single" 
                        value={assignment.employeeId}
                        onValueChange={(value) => updateAssignment(index, 'employeeId', value)}
                      >
                        <Select.Trigger>
                          {assignment.employeeId ? getEmployeeName(assignment.employeeId) : 'Select employee'}
                        </Select.Trigger>
                        <Select.Content>
                          <Select.Group>
                            <Select.Label>Employees</Select.Label>
                            {#each employees as employee (employee.id)}
                              <Select.Item value={employee.id} label={`${employee.firstName} ${employee.lastName}`}>
                                {employee.firstName} {employee.lastName}
                                {#if employee.email}
                                  <span class="text-gray-500 text-xs ml-2">({employee.email})</span>
                                {/if}
                              </Select.Item>
                            {/each}
                          </Select.Group>
                        </Select.Content>
                      </Select.Root>
                    </div>

                    <div class="space-y-2">
                      <Label>Schedule</Label>
                      <Select.Root 
                        type="single" 
                        value={assignment.scheduleId}
                        onValueChange={(value) => updateAssignment(index, 'scheduleId', value)}
                      >
                        <Select.Trigger>
                          {assignment.scheduleId ? getScheduleName(assignment.scheduleId) : 'Select schedule'}
                        </Select.Trigger>
                        <Select.Content>
                          <Select.Group>
                            <Select.Label>Active Schedules</Select.Label>
                            {#each schedules as schedule (schedule.id)}
                              <Select.Item value={schedule.id} label={schedule.name}>
                                <div class="flex items-center gap-2">
                                  <span>{schedule.name}</span>
                                  <Badge variant="outline" class="text-xs">
                                    {schedule.scheduleType}
                                  </Badge>
                                </div>
                              </Select.Item>
                            {/each}
                          </Select.Group>
                        </Select.Content>
                      </Select.Root>
                    </div>

                    <div class="space-y-2">
                      <Label>Effective Date</Label>
                      <Input 
                        type="date" 
                        bind:value={assignment.effectiveDate}
                        on:change={() => updateAssignment(index, 'effectiveDate', assignment.effectiveDate)}
                      />
                    </div>
                  </div>

                  {#if assignment.employeeId && assignment.scheduleId}
                    <div class="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                      <div class="text-sm text-blue-800">
                        <strong>{getEmployeeName(assignment.employeeId)}</strong> will be assigned to 
                        <strong> {getScheduleName(assignment.scheduleId)}</strong> 
                        effective <strong>{new Date(assignment.effectiveDate).toLocaleDateString()}</strong>
                      </div>
                    </div>
                  {/if}
                </CardContent>
              </Card>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Summary -->
      {#if assignments.length > 0}
        <div class="p-4 bg-gray-50 border border-gray-200 rounded-md">
          <h4 class="font-medium mb-2">Assignment Summary</h4>
          <div class="text-sm text-gray-600">
            <p>• {assignments.length} employee(s) will be assigned to schedules</p>
            <p>• Effective dates range from {new Date(Math.min(...assignments.map(a => new Date(a.effectiveDate).getTime()))).toLocaleDateString()} to {new Date(Math.max(...assignments.map(a => new Date(a.effectiveDate).getTime()))).toLocaleDateString()}</p>
            <p>• {new Set(assignments.map(a => a.scheduleId)).size} unique schedule(s) will be assigned</p>
          </div>
        </div>
      {/if}

      <!-- Action Buttons -->
      <div class="flex justify-end gap-4 pt-6 border-t">
        <Button variant="outline" on:click={handleCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button on:click={handleSubmit} disabled={isLoading || assignments.length === 0}>
          {#if isLoading}
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          {:else}
            <UsersIcon class="w-4 h-4 mr-2" />
          {/if}
          Assign Schedules ({assignments.length})
        </Button>
      </div>
    </CardContent>
  </Card>
</div>
