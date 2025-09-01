import { page } from '$app/stores';
import { goto } from '$app/navigation';
import { writable, derived } from 'svelte/store';
import type { FilterState, FilterValue } from '$lib/types/filters';
import { parseUrlFilters, buildUrlParams } from '$lib/types/filters';

export function useFilters(initialFilters: FilterState = { filters: [] }) {
  // Create a writable store for filter state
  const filterStore = writable<FilterState>(initialFilters);
  
  // Subscribe to page store to sync with URL
  const unsubscribe = page.subscribe(($page) => {
    const urlFilters = parseUrlFilters($page.url);
    filterStore.set(urlFilters);
  });

  // Derived store for active filters count
  const activeFiltersCount = derived(filterStore, ($filters) => {
    return $filters.filters.filter(f => 
      f.value !== null && f.value !== undefined && f.value !== ''
    ).length + ($filters.search ? 1 : 0);
  });

  // Methods
  function updateFilters(newFilters: Partial<FilterState>) {
    filterStore.update(current => ({ ...current, ...newFilters }));
  }

  function setFilter(filterId: string, value: any, operator?: string) {
    filterStore.update(current => {
      const existingIndex = current.filters.findIndex(f => f.id === filterId);
      
      if (existingIndex >= 0) {
        if (value === null || value === undefined || value === '') {
          current.filters = current.filters.filter(f => f.id !== filterId);
        } else {
          current.filters[existingIndex] = {
            ...current.filters[existingIndex],
            value,
            operator
          };
        }
      } else if (value !== null && value !== undefined && value !== '') {
        current.filters = [
          ...current.filters,
          { id: filterId, value, operator }
        ];
      }
      
      return { ...current };
    });
  }

  function removeFilter(filterId: string) {
    filterStore.update(current => ({
      ...current,
      filters: current.filters.filter(f => f.id !== filterId)
    }));
  }

  function setSearch(search: string) {
    filterStore.update(current => ({
      ...current,
      search: search || undefined
    }));
  }

  function setSort(sortBy: string, sortOrder: 'asc' | 'desc' = 'desc') {
    filterStore.update(current => ({
      ...current,
      sortBy,
      sortOrder
    }));
  }

  function setPagination(page: number, limit: number = 10) {
    filterStore.update(current => ({
      ...current,
      page,
      limit
    }));
  }

  function clearFilters() {
    filterStore.set({ filters: [] });
  }

  function resetFilters() {
    filterStore.set({ filters: [] });
  }

  // URL synchronization
  function syncToUrl(filters: FilterState) {
    const params = buildUrlParams(filters);
    const url = new URL(window.location.href);
    
    // Clear existing params
    url.search = '';
    
    // Add new params
    params.forEach((value, key) => {
      url.searchParams.set(key, value);
    });
    
    // Navigate to new URL
    goto(url.toString(), { replaceState: true });
  }

  function applyFilters() {
    filterStore.subscribe(filters => {
      syncToUrl(filters);
    })();
  }

  // Supabase integration helper
  async function buildSupabaseQuery(baseQuery: any) {
    return filterStore.subscribe(filters => {
      const { buildSupabaseQuery } = await import('$lib/types/filters');
      return buildSupabaseQuery(
        baseQuery,
        filters.filters,
        filters.search,
        filters.sortBy,
        filters.sortOrder
      );
    })();
  }

  return {
    // Stores
    filters: filterStore,
    activeFiltersCount,
    
    // Methods
    updateFilters,
    setFilter,
    removeFilter,
    setSearch,
    setSort,
    setPagination,
    clearFilters,
    resetFilters,
    applyFilters,
    buildSupabaseQuery,
    
    // Cleanup
    unsubscribe
  };
}

// Hook for component-level filter management
export function useComponentFilters(
  onApply?: (filters: FilterState) => void,
  onClear?: () => void,
  onReset?: () => void
) {
  const { filters, setFilter, setSearch, clearFilters, resetFilters } = useFilters();

  function handleApply() {
    filters.subscribe(currentFilters => {
      if (onApply) {
        onApply(currentFilters);
      }
    })();
  }

  function handleClear() {
    clearFilters();
    if (onClear) {
      onClear();
    }
  }

  function handleReset() {
    resetFilters();
    if (onReset) {
      onReset();
    }
  }

  return {
    filters,
    setFilter,
    setSearch,
    handleApply,
    handleClear,
    handleReset
  };
}
