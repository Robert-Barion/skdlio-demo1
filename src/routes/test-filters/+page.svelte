<script lang="ts" runes>
  import { onMount } from 'svelte';
  import Header from "$lib/components/layout/Header.svelte";
  import { FilterBar } from "$lib/components/ui/index";
  import { Card, CardContent, CardHeader, CardTitle } from "$lib/components/ui/index";
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "$lib/components/ui/index";
  import { Badge } from "$lib/components/ui/index";
  import { useFilters, useComponentFilters } from "$lib/hooks/useFilters";
  import { FILTER_PRESETS } from "$lib/types/filters";
  import type { FilterState, FilterConfig } from "$lib/types/filters";

  // Sample data
  const sampleSchedules = [
    {
      id: '1',
      name: 'Morning Shift',
      description: 'Early morning schedule',
      scheduleType: 'weekly',
      isActive: true,
      isDefault: false,
      employeeCount: 5,
      createdAt: '2024-01-15'
    },
    {
      id: '2',
      name: 'Evening Shift',
      description: 'Late evening schedule',
      scheduleType: 'weekly',
      isActive: true,
      isDefault: true,
      employeeCount: 8,
      createdAt: '2024-01-10'
    },
    {
      id: '3',
      name: 'Weekend Schedule',
      description: 'Weekend only schedule',
      scheduleType: 'biweekly',
      isActive: false,
      isDefault: false,
      employeeCount: 3,
      createdAt: '2024-01-20'
    },
    {
      id: '4',
      name: 'Monthly Rotation',
      description: 'Monthly rotating schedule',
      scheduleType: 'monthly',
      isActive: true,
      isDefault: false,
      employeeCount: 12,
      createdAt: '2024-01-05'
    }
  ];

  // Filter configurations
  const scheduleFilters: FilterConfig[] = [
    {
      id: 'scheduleType',
      type: 'select',
      label: 'Schedule Type',
      placeholder: 'Select type',
      options: [
        { value: 'weekly', label: 'Weekly' },
        { value: 'biweekly', label: 'Bi-weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'custom', label: 'Custom' }
      ],
      width: 'md',
      clearable: true
    },
    {
      id: 'isActive',
      type: 'boolean',
      label: 'Active Only',
      width: 'sm'
    },
    {
      id: 'isDefault',
      type: 'boolean',
      label: 'Default Only',
      width: 'sm'
    },
    {
      id: 'employeeCount',
      type: 'number-range',
      label: 'Employee Count',
      placeholder: 'Min - Max',
      min: 0,
      max: 50,
      width: 'lg'
    },
    {
      id: 'createdDate',
      type: 'date-range',
      label: 'Created Date Range',
      width: 'lg'
    }
  ];

  // State
  let currentFilters = $state<FilterState>({ filters: [] });
  let filteredData = $state(sampleSchedules);
  let isLoading = $state(false);

  // Use the filter hook
  const { filters, setFilter, setSearch, handleApply, handleClear, handleReset } = useComponentFilters(
    (filters) => {
      console.log('Filters applied:', filters);
      applyFilters(filters);
    },
    () => {
      console.log('Filters cleared');
      filteredData = sampleSchedules;
    },
    () => {
      console.log('Filters reset');
      filteredData = sampleSchedules;
    }
  );

  // Methods
  function applyFilters(filters: FilterState) {
    isLoading = true;
    
    // Simulate API call delay
    setTimeout(() => {
      let filtered = [...sampleSchedules];

      // Apply search
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(schedule =>
          schedule.name.toLowerCase().includes(searchLower) ||
          schedule.description.toLowerCase().includes(searchLower)
        );
      }

      // Apply filters
      filters.filters.forEach(filter => {
        switch (filter.id) {
          case 'scheduleType':
            if (filter.value) {
              filtered = filtered.filter(schedule => schedule.scheduleType === filter.value);
            }
            break;
          case 'isActive':
            if (filter.value !== null && filter.value !== undefined) {
              filtered = filtered.filter(schedule => schedule.isActive === filter.value);
            }
            break;
          case 'isDefault':
            if (filter.value !== null && filter.value !== undefined) {
              filtered = filtered.filter(schedule => schedule.isDefault === filter.value);
            }
            break;
          case 'employeeCount':
            if (Array.isArray(filter.value) && filter.value.length === 2) {
              const [min, max] = filter.value;
              filtered = filtered.filter(schedule => {
                if (min !== null && schedule.employeeCount < min) return false;
                if (max !== null && schedule.employeeCount > max) return false;
                return true;
              });
            }
            break;
          case 'createdDate':
            if (Array.isArray(filter.value) && filter.value.length === 2) {
              const [startDate, endDate] = filter.value;
              filtered = filtered.filter(schedule => {
                const createdDate = new Date(schedule.createdAt);
                if (startDate && createdDate < startDate) return false;
                if (endDate && createdDate > endDate) return false;
                return true;
              });
            }
            break;
        }
      });

      filteredData = filtered;
      isLoading = false;
    }, 500);
  }

  function handleFilterChange(filters: FilterState) {
    currentFilters = filters;
  }

  function handleFilterApply(filters: FilterState) {
    console.log('Applying filters:', filters);
    applyFilters(filters);
  }

  function handleFilterClear() {
    console.log('Clearing filters');
    filteredData = sampleSchedules;
  }

  function handleFilterReset() {
    console.log('Resetting filters');
    filteredData = sampleSchedules;
  }
</script>

<svelte:head>
  <title>Filter Component Demo | SKDLio</title>
</svelte:head>

<div class="max-w-7xl mx-auto space-y-6">
  <Header 
    title="Universal Filter Component Demo" 
    description="Testing the new filter component with different configurations" 
    textSize="h2" 
  />

  <!-- Filter Bar Demo -->
  <Card>
    <CardHeader>
      <CardTitle>Schedule Filters</CardTitle>
    </CardHeader>
    <CardContent>
      <FilterBar
        filters={scheduleFilters}
        value={currentFilters}
        onApply={handleFilterApply}
        onClear={handleFilterClear}
        onReset={handleFilterReset}
        loading={isLoading}
        searchPlaceholder="Search schedules..."
        applyButtonText="Apply Filters"
        clearButtonText="Clear All"
        resetButtonText="Reset"
        class="mb-6"
      />

      <!-- Results Summary -->
      <div class="flex items-center justify-between mb-4">
        <div class="text-sm text-muted-foreground">
          Showing {filteredData.length} of {sampleSchedules.length} schedules
        </div>
        {#if isLoading}
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
            Loading...
          </div>
        {/if}
      </div>

      <!-- Results Table -->
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Default</TableHead>
            <TableHead>Employees</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {#each filteredData as schedule (schedule.id)}
            <TableRow>
              <TableCell>
                <div>
                  <div class="font-medium">{schedule.name}</div>
                  <div class="text-sm text-muted-foreground">{schedule.description}</div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" class="capitalize">
                  {schedule.scheduleType}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={schedule.isActive ? "default" : "secondary"}>
                  {schedule.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={schedule.isDefault ? "default" : "outline"}>
                  {schedule.isDefault ? "Default" : "Custom"}
                </Badge>
              </TableCell>
              <TableCell>{schedule.employeeCount}</TableCell>
              <TableCell>{new Date(schedule.createdAt).toLocaleDateString()}</TableCell>
            </TableRow>
          {/each}
        </TableBody>
      </Table>

      {#if filteredData.length === 0 && !isLoading}
        <div class="text-center py-8 text-muted-foreground">
          No schedules found matching your filters.
        </div>
      {/if}
    </CardContent>
  </Card>

  <!-- Filter Presets Demo -->
  <Card>
    <CardHeader>
      <CardTitle>Filter Presets</CardTitle>
    </CardHeader>
    <CardContent>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="space-y-2">
          <h4 class="font-medium">Employee Filters</h4>
          <pre class="text-xs bg-muted p-2 rounded overflow-auto">
{JSON.stringify(FILTER_PRESETS.employee, null, 2)}
          </pre>
        </div>
        
        <div class="space-y-2">
          <h4 class="font-medium">Schedule Filters</h4>
          <pre class="text-xs bg-muted p-2 rounded overflow-auto">
{JSON.stringify(FILTER_PRESETS.schedule, null, 2)}
          </pre>
        </div>
        
        <div class="space-y-2">
          <h4 class="font-medium">Cost Centre Filters</h4>
          <pre class="text-xs bg-muted p-2 rounded overflow-auto">
{JSON.stringify(FILTER_PRESETS.costCentre, null, 2)}
          </pre>
        </div>
      </div>
    </CardContent>
  </Card>

  <!-- Usage Examples -->
  <Card>
    <CardHeader>
      <CardTitle>Usage Examples</CardTitle>
    </CardHeader>
    <CardContent>
      <div class="space-y-4">
        <div>
          <h4 class="font-medium mb-2">Basic Usage</h4>
          <pre class="text-xs bg-muted p-2 rounded overflow-auto">
{`<FilterBar
  filters={scheduleFilters}
  onApply={handleApply}
  onClear={handleClear}
  onReset={handleReset}
/>`}
          </pre>
        </div>
        
        <div>
          <h4 class="font-medium mb-2">With URL Parameters</h4>
          <pre class="text-xs bg-muted p-2 rounded overflow-auto">
{`const { filters, handleApply, handleClear, handleReset } = useComponentFilters(
  (filters) => applyFilters(filters),
  () => clearData(),
  () => resetData()
);`}
          </pre>
        </div>
        
        <div>
          <h4 class="font-medium mb-2">Supabase Integration</h4>
          <pre class="text-xs bg-muted p-2 rounded overflow-auto">
{`import { buildSupabaseQuery } from '$lib/types/filters';

const query = buildSupabaseQuery(
  supabase.from('schedules'),
  filters.filters,
  filters.search,
  filters.sortBy,
  filters.sortOrder
);`}
          </pre>
        </div>
      </div>
    </CardContent>
  </Card>
</div>
