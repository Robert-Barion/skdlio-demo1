<script lang="ts" runes>
  import { Button } from "$lib/components/ui/index";
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "$lib/components/ui/index";
  import { Badge } from "$lib/components/ui/index";
  import { ClockIcon, CalendarIcon, UsersIcon, EditIcon, ArrowLeftIcon } from "lucide-svelte";
  import type { Schedule } from "$lib/types/schedules.js";

  const { schedule, onEdit, onBack } = $props<{
    schedule: Schedule;
    onEdit: () => void;
    onBack: () => void;
  }>();

  const daysOfWeek = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
  ];

  function getDayLabel(dayOfWeek: number): string {
    return daysOfWeek[dayOfWeek] || "Unknown";
  }

  function formatTime(time: string): string {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }

  function formatDuration(startTime: string, endTime: string): string {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  }

  function getWorkingDays(): string[] {
    if (!schedule.shifts) return [];
    
    const workingDays = schedule.shifts
      .filter(shift => shift.isWorkingDay)
      .map(shift => getDayLabel(shift.dayOfWeek));
    
    return [...new Set(workingDays)]; // Remove duplicates
  }

  function getTotalWorkingHours(): number {
    if (!schedule.shifts) return 0;
    
    return schedule.shifts
      .filter(shift => shift.isWorkingDay)
      .reduce((total, shift) => {
        const start = new Date(`2000-01-01T${shift.startTime}`);
        const end = new Date(`2000-01-01T${shift.endTime}`);
        const diffMs = end.getTime() - start.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);
        return total + diffHours;
      }, 0);
  }

  function getTotalBreakTime(): number {
    if (!schedule.shifts) return 0;
    
    return schedule.shifts
      .filter(shift => shift.isWorkingDay)
      .reduce((total, shift) => total + (shift.breakDuration || 0), 0);
  }
</script>

<div class="max-w-4xl mx-auto space-y-6">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <Button variant="outline" onclick={onBack}>
      <ArrowLeftIcon class="w-4 h-4 mr-2" />
      Back to Schedules
    </Button>
    <Button onclick={onEdit}>
      <EditIcon class="w-4 h-4 mr-2" />
      Edit Schedule
    </Button>
  </div>

  <!-- Schedule Overview -->
  <Card>
    <CardHeader>
      <div class="flex items-start justify-between">
        <div>
          <CardTitle class="text-2xl">{schedule.name}</CardTitle>
          {#if schedule.description}
            <CardDescription class="mt-2">{schedule.description}</CardDescription>
          {/if}
        </div>
        <div class="flex gap-2">
          <Badge variant={schedule.isActive ? "default" : "secondary"}>
            {schedule.isActive ? "Active" : "Inactive"}
          </Badge>
          {#if schedule.isDefault}
            <Badge variant="outline">Default</Badge>
          {/if}
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="flex items-center gap-3">
          <CalendarIcon class="w-5 h-5 text-gray-500" />
          <div>
            <div class="font-medium">Schedule Type</div>
            <div class="text-sm text-gray-500 capitalize">{schedule.scheduleType}</div>
          </div>
        </div>
        
        <div class="flex items-center gap-3">
          <ClockIcon class="w-5 h-5 text-gray-500" />
          <div>
            <div class="font-medium">Working Hours</div>
            <div class="text-sm text-gray-500">{getTotalWorkingHours().toFixed(1)}h per week</div>
          </div>
        </div>
        
        <div class="flex items-center gap-3">
          <UsersIcon class="w-5 h-5 text-gray-500" />
          <div>
            <div class="font-medium">Assigned Employees</div>
            <div class="text-sm text-gray-500">{schedule.employeeCount || 0} employees</div>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>

  <!-- Working Days Summary -->
  <Card>
    <CardHeader>
      <CardTitle>Working Days</CardTitle>
      <CardDescription>Days when employees are scheduled to work</CardDescription>
    </CardHeader>
    <CardContent>
      {#if getWorkingDays().length > 0}
        <div class="flex flex-wrap gap-2">
          {#each getWorkingDays() as day}
            <Badge variant="outline">{day}</Badge>
          {/each}
        </div>
        <div class="mt-4 text-sm text-gray-500">
          Total working hours: {getTotalWorkingHours().toFixed(1)}h per week
          {#if getTotalBreakTime() > 0}
            • Total break time: {getTotalBreakTime()} minutes
          {/if}
        </div>
      {:else}
        <div class="text-center py-4 text-gray-500">
          No working days defined
        </div>
      {/if}
    </CardContent>
  </Card>

  <!-- Shifts Detail -->
  <Card>
    <CardHeader>
      <CardTitle>Shift Details</CardTitle>
      <CardDescription>Detailed breakdown of working hours by day</CardDescription>
    </CardHeader>
    <CardContent>
      {#if schedule.shifts && schedule.shifts.length > 0}
        <div class="space-y-4">
          {#each schedule.shifts as shift}
            <div class="flex items-center justify-between p-4 border rounded-lg {shift.isWorkingDay ? 'bg-gray-50' : 'bg-gray-100'}">
              <div class="flex items-center gap-4">
                <div class="w-20 text-sm font-medium">
                  {getDayLabel(shift.dayOfWeek)}
                </div>
                
                {#if shift.isWorkingDay}
                  <div class="flex items-center gap-2">
                    <ClockIcon class="w-4 h-4 text-gray-500" />
                    <span class="text-sm">
                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                    </span>
                    <span class="text-xs text-gray-500">
                      ({formatDuration(shift.startTime, shift.endTime)})
                    </span>
                  </div>
                  
                  {#if shift.breakDuration > 0}
                    <div class="text-xs text-gray-500">
                      Break: {shift.breakDuration} minutes
                    </div>
                  {/if}
                {:else}
                  <div class="text-sm text-gray-500">Non-working day</div>
                {/if}
              </div>
              
              <Badge variant={shift.isWorkingDay ? "default" : "secondary"}>
                {shift.isWorkingDay ? "Working" : "Off"}
              </Badge>
            </div>
          {/each}
        </div>
      {:else}
        <div class="text-center py-8 text-gray-500">
          <ClockIcon class="w-12 h-12 mx-auto mb-2 text-gray-300" />
          <p>No shifts defined for this schedule</p>
        </div>
      {/if}
    </CardContent>
  </Card>

  <!-- Schedule Information -->
  <Card>
    <CardHeader>
      <CardTitle>Schedule Information</CardTitle>
    </CardHeader>
    <CardContent>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <div class="font-medium text-gray-700">Created</div>
          <div class="text-gray-500">
            {new Date(schedule.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
        
        <div>
          <div class="font-medium text-gray-700">Last Updated</div>
          <div class="text-gray-500">
            {new Date(schedule.updatedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
        
        {#if schedule.createdBy}
          <div>
            <div class="font-medium text-gray-700">Created By</div>
            <div class="text-gray-500">User ID: {schedule.createdBy}</div>
          </div>
        {/if}
        
        <div>
          <div class="font-medium text-gray-700">Schedule ID</div>
          <div class="text-gray-500 font-mono text-xs">{schedule.id}</div>
        </div>
      </div>
    </CardContent>
  </Card>
</div>
