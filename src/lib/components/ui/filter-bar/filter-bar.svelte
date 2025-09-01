<script lang="ts" runes>
  import { createEventDispatcher } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Card, CardContent } from '$lib/components/ui/card';
  import { Badge } from '$lib/components/ui/badge';
  import { 
    Search, 
    Filter, 
    X, 
    RotateCcw, 
    ChevronDown, 
    ChevronUp,
    Plus,
    Calendar,
    Hash,
    ToggleLeft,
    List
  } from 'lucide-svelte';
  import { cn } from '$lib/utils';
  import type { 
    FilterBarProps, 
    FilterState, 
    FilterValue, 
    FilterConfig 
  } from '$lib/types/filters';
  import FilterInput from './filter-input.svelte';
  import FilterDropdown from './filter-dropdown.svelte';

  const dispatch = createEventDispatcher<{
    apply: FilterState;
    clear: void;
    reset: void;
    change: FilterState;
  }>();

  let {
    filters = [],
    value = { filters: [] },
    onApply,
    onClear,
    onReset,
    loading = false,
    disabled = false,
    variant = 'default',
    showSearch = true,
    showSort = false,
    showPagination = false,
    searchPlaceholder = 'Search...',
    applyButtonText = 'Apply Filters',
    clearButtonText = 'Clear',
    resetButtonText = 'Reset',
    class: className = ''
  }: FilterBarProps = $props();

  // Local state
  let isExpanded = $state(false);
  let localFilters = $state<FilterState>({ ...value });
  let searchTerm = $state(value.search || '');
  let sortBy = $state(value.sortBy || '');
  let sortOrder = $state<'asc' | 'desc'>(value.sortOrder || 'desc');

  // Computed values
  const activeFiltersCount = $derived(
    localFilters.filters.filter(f => 
      f.value !== null && f.value !== undefined && f.value !== ''
    ).length + (searchTerm ? 1 : 0)
  );

  const hasChanges = $derived(
    JSON.stringify(localFilters) !== JSON.stringify(value) ||
    searchTerm !== value.search ||
    sortBy !== value.sortBy ||
    sortOrder !== value.sortOrder
  );

  // Methods
  function handleFilterChange(filterId: string, filterValue: any, operator?: string) {
    const existingIndex = localFilters.filters.findIndex(f => f.id === filterId);
    
    if (existingIndex >= 0) {
      if (filterValue === null || filterValue === undefined || filterValue === '') {
        localFilters.filters = localFilters.filters.filter(f => f.id !== filterId);
      } else {
        localFilters.filters[existingIndex] = {
          ...localFilters.filters[existingIndex],
          value: filterValue,
          operator
        };
        localFilters.filters = [...localFilters.filters];
      }
    } else if (filterValue !== null && filterValue !== undefined && filterValue !== '') {
      localFilters.filters = [
        ...localFilters.filters,
        { id: filterId, value: filterValue, operator }
      ];
    }

    dispatch('change', localFilters);
  }

  function handleSearchChange(value: string) {
    searchTerm = value;
    localFilters.search = value || undefined;
    dispatch('change', localFilters);
  }

  function handleSortChange(field: string) {
    if (sortBy === field) {
      sortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      sortBy = field;
      sortOrder = 'desc';
    }
    localFilters.sortBy = sortBy;
    localFilters.sortOrder = sortOrder;
    dispatch('change', localFilters);
  }

  function handleApply() {
    const finalFilters: FilterState = {
      ...localFilters,
      search: searchTerm || undefined,
      sortBy: sortBy || undefined,
      sortOrder: sortOrder
    };
    
    dispatch('apply', finalFilters);
    if (onApply) {
      onApply(finalFilters);
    }
  }

  function handleClear() {
    localFilters = { filters: [] };
    searchTerm = '';
    sortBy = '';
    sortOrder = 'desc';
    dispatch('clear');
    if (onClear) {
      onClear();
    }
  }

  function handleReset() {
    localFilters = { filters: [] };
    searchTerm = '';
    sortBy = '';
    sortOrder = 'desc';
    dispatch('reset');
    if (onReset) {
      onReset();
    }
  }

  function removeFilter(filterId: string) {
    localFilters.filters = localFilters.filters.filter(f => f.id !== filterId);
    dispatch('change', localFilters);
  }

  function getFilterLabel(filterId: string): string {
    const filter = filters.find(f => f.id === filterId);
    return filter?.label || filterId;
  }

  function getFilterValue(filter: FilterValue): string {
    const config = filters.find(f => f.id === filter.id);
    if (!config) return String(filter.value);

    switch (config.type) {
      case 'select':
      case 'multi-select':
        if (Array.isArray(filter.value)) {
          return filter.value.map(v => {
            const option = config.options?.find(o => o.value === v);
            return option?.label || v;
          }).join(', ');
        } else {
          const option = config.options?.find(o => o.value === filter.value);
          return option?.label || String(filter.value);
        }
      case 'boolean':
        return filter.value ? 'Yes' : 'No';
      case 'date':
      case 'date-range':
        if (Array.isArray(filter.value)) {
          return `${filter.value[0]} - ${filter.value[1]}`;
        }
        return String(filter.value);
      case 'number':
      case 'number-range':
        if (Array.isArray(filter.value)) {
          return `${filter.value[0]} - ${filter.value[1]}`;
        }
        return String(filter.value);
      default:
        return String(filter.value);
    }
  }
</script>

<div class={cn('w-full', className)}>
  <Card class={cn(
    'border-0 shadow-sm',
    variant === 'compact' ? 'p-2' : 'p-4'
  )}>
    <CardContent class={cn(
      'p-0',
      variant === 'compact' ? 'space-y-2' : 'space-y-4'
    )}>
      <!-- Main Filter Bar -->
      <div class="flex items-center gap-3 flex-wrap">
        <!-- Search Input -->
        {#if showSearch}
          <div class="relative flex-1 min-w-[200px]">
            <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder={searchPlaceholder}
              bind:value={searchTerm}
              on:input={() => handleSearchChange(searchTerm)}
              class="pl-10"
              disabled={disabled}
            />
          </div>
        {/if}

        <!-- Filter Dropdowns -->
        <div class="flex items-center gap-2 flex-wrap">
          {#each filters as filter (filter.id)}
            <FilterDropdown
              {filter}
              value={localFilters.filters.find(f => f.id === filter.id)?.value}
              onValueChange={(value, operator) => handleFilterChange(filter.id, value, operator)}
              disabled={disabled}
            />
          {/each}
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-2">
          {#if hasChanges}
            <Button
              size="sm"
              onclick={handleApply}
              disabled={disabled || loading}
            >
              {#if loading}
                <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              {/if}
              {applyButtonText}
            </Button>
          {/if}

          {#if activeFiltersCount > 0}
            <Button
              variant="outline"
              size="sm"
              onclick={handleClear}
              disabled={disabled}
            >
              <X class="h-4 w-4 mr-1" />
              {clearButtonText}
            </Button>
          {/if}

          <Button
            variant="ghost"
            size="sm"
            onclick={handleReset}
            disabled={disabled}
          >
            <RotateCcw class="h-4 w-4 mr-1" />
            {resetButtonText}
          </Button>

          {#if variant === 'default' && filters.length > 3}
            <Button
              variant="ghost"
              size="sm"
              onclick={() => isExpanded = !isExpanded}
            >
              {#if isExpanded}
                <ChevronUp class="h-4 w-4" />
              {:else}
                <ChevronDown class="h-4 w-4" />
              {/if}
            </Button>
          {/if}
        </div>
      </div>

      <!-- Active Filters Display -->
      {#if activeFiltersCount > 0}
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-sm text-muted-foreground">Active filters:</span>
          
          {#if searchTerm}
            <Badge variant="secondary" class="gap-1">
              Search: {searchTerm}
              <button
                class="ml-1 hover:bg-muted rounded-full p-0.5"
                onclick={() => handleSearchChange('')}
                disabled={disabled}
              >
                <X class="h-3 w-3" />
              </button>
            </Badge>
          {/if}

          {#each localFilters.filters.filter(f => f.value !== null && f.value !== undefined && f.value !== '') as filter (filter.id)}
            <Badge variant="secondary" class="gap-1">
              {getFilterLabel(filter.id)}: {getFilterValue(filter)}
              <button
                class="ml-1 hover:bg-muted rounded-full p-0.5"
                onclick={() => removeFilter(filter.id)}
                disabled={disabled}
              >
                <X class="h-3 w-3" />
              </button>
            </Badge>
          {/each}
        </div>
      {/if}

      <!-- Expanded Filters (for compact mode) -->
      {#if variant === 'compact' && isExpanded}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t">
          {#each filters as filter (filter.id)}
            <FilterInput
              {filter}
              value={localFilters.filters.find(f => f.id === filter.id)?.value}
              onValueChange={(value, operator) => handleFilterChange(filter.id, value, operator)}
              disabled={disabled}
            />
          {/each}
        </div>
      {/if}
    </CardContent>
  </Card>
</div>
