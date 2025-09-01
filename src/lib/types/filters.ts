// Universal Filter Types for the application

export type FilterType = 
  | 'text'
  | 'select'
  | 'multi-select'
  | 'date'
  | 'date-range'
  | 'number'
  | 'number-range'
  | 'boolean'
  | 'search';

export type FilterOperator = 
  | 'equals'
  | 'not-equals'
  | 'contains'
  | 'not-contains'
  | 'starts-with'
  | 'ends-with'
  | 'greater-than'
  | 'less-than'
  | 'greater-than-or-equal'
  | 'less-than-or-equal'
  | 'between'
  | 'in'
  | 'not-in'
  | 'is-null'
  | 'is-not-null';

export interface FilterOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: string;
}

export interface FilterConfig {
  id: string;
  type: FilterType;
  label: string;
  placeholder?: string;
  options?: FilterOption[];
  defaultValue?: any;
  required?: boolean;
  disabled?: boolean;
  width?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  operator?: FilterOperator;
  min?: number;
  max?: number;
  step?: number;
  dateFormat?: string;
  showTime?: boolean;
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  order?: number;
}

export interface FilterValue {
  id: string;
  value: any;
  operator?: FilterOperator;
  label?: string;
}

export interface FilterState {
  filters: FilterValue[];
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface FilterBarProps {
  filters: FilterConfig[];
  value?: FilterState;
  onApply?: (filters: FilterState) => void;
  onClear?: () => void;
  onReset?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'compact' | 'expanded';
  showSearch?: boolean;
  showSort?: boolean;
  showPagination?: boolean;
  searchPlaceholder?: string;
  applyButtonText?: string;
  clearButtonText?: string;
  resetButtonText?: string;
  class?: string;
}

export interface SupabaseFilterQuery {
  query: any; // Supabase query builder
  filters: FilterValue[];
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// Filter presets for common use cases
export const FILTER_PRESETS = {
  // Employee filters
  employee: [
    {
      id: 'status',
      type: 'select' as const,
      label: 'Status',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'on-leave', label: 'On Leave' },
        { value: 'terminated', label: 'Terminated' }
      ],
      width: 'md'
    },
    {
      id: 'department',
      type: 'select' as const,
      label: 'Department',
      options: [],
      width: 'md'
    },
    {
      id: 'hireDate',
      type: 'date-range' as const,
      label: 'Hire Date Range',
      width: 'lg'
    }
  ],

  // Schedule filters
  schedule: [
    {
      id: 'scheduleType',
      type: 'select' as const,
      label: 'Schedule Type',
      options: [
        { value: 'weekly', label: 'Weekly' },
        { value: 'biweekly', label: 'Bi-weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'custom', label: 'Custom' }
      ],
      width: 'md'
    },
    {
      id: 'isActive',
      type: 'boolean' as const,
      label: 'Active Only',
      width: 'sm'
    },
    {
      id: 'createdDate',
      type: 'date-range' as const,
      label: 'Created Date Range',
      width: 'lg'
    }
  ],

  // Cost centre filters
  costCentre: [
    {
      id: 'type',
      type: 'select' as const,
      label: 'Type',
      options: [
        { value: 'location', label: 'Location' },
        { value: 'department', label: 'Department' },
        { value: 'project', label: 'Project' },
        { value: 'custom', label: 'Custom' }
      ],
      width: 'md'
    },
    {
      id: 'hasBudget',
      type: 'boolean' as const,
      label: 'Has Budget',
      width: 'sm'
    },
    {
      id: 'budgetRange',
      type: 'number-range' as const,
      label: 'Budget Range',
      width: 'lg'
    }
  ]
} as const;

// Utility functions for building Supabase queries
export function buildSupabaseQuery(
  baseQuery: any,
  filters: FilterValue[],
  search?: string,
  sortBy?: string,
  sortOrder: 'asc' | 'desc' = 'desc'
): any {
  let query = baseQuery;

  // Apply search
  if (search) {
    // This is a simplified search - you might want to make this more sophisticated
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
  }

  // Apply filters
  filters.forEach(filter => {
    const { id, value, operator = 'equals' } = filter;
    
    if (value === null || value === undefined || value === '') {
      return;
    }

    switch (operator) {
      case 'equals':
        query = query.eq(id, value);
        break;
      case 'not-equals':
        query = query.neq(id, value);
        break;
      case 'contains':
        query = query.ilike(id, `%${value}%`);
        break;
      case 'not-contains':
        query = query.not(id, 'ilike', `%${value}%`);
        break;
      case 'starts-with':
        query = query.ilike(id, `${value}%`);
        break;
      case 'ends-with':
        query = query.ilike(id, `%${value}`);
        break;
      case 'greater-than':
        query = query.gt(id, value);
        break;
      case 'less-than':
        query = query.lt(id, value);
        break;
      case 'greater-than-or-equal':
        query = query.gte(id, value);
        break;
      case 'less-than-or-equal':
        query = query.lte(id, value);
        break;
      case 'between':
        if (Array.isArray(value) && value.length === 2) {
          query = query.gte(id, value[0]).lte(id, value[1]);
        }
        break;
      case 'in':
        if (Array.isArray(value)) {
          query = query.in(id, value);
        }
        break;
      case 'not-in':
        if (Array.isArray(value)) {
          query = query.not(id, 'in', value);
        }
        break;
      case 'is-null':
        query = query.is(id, null);
        break;
      case 'is-not-null':
        query = query.not(id, 'is', null);
        break;
    }
  });

  // Apply sorting
  if (sortBy) {
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });
  }

  return query;
}

// Utility function to parse URL parameters into filter state
export function parseUrlFilters(url: URL): FilterState {
  const filters: FilterValue[] = [];
  const searchParams = url.searchParams;

  // Parse search
  const search = searchParams.get('search') || undefined;

  // Parse filters
  const filterParams = searchParams.get('filters');
  if (filterParams) {
    try {
      const parsedFilters = JSON.parse(decodeURIComponent(filterParams));
      filters.push(...parsedFilters);
    } catch (error) {
      console.warn('Failed to parse filter parameters:', error);
    }
  }

  // Parse sorting
  const sortBy = searchParams.get('sortBy') || undefined;
  const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc';

  // Parse pagination
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');

  return {
    filters,
    search,
    sortBy,
    sortOrder,
    page,
    limit
  };
}

// Utility function to build URL parameters from filter state
export function buildUrlParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set('search', filters.search);
  }

  if (filters.filters.length > 0) {
    params.set('filters', encodeURIComponent(JSON.stringify(filters.filters)));
  }

  if (filters.sortBy) {
    params.set('sortBy', filters.sortBy);
    params.set('sortOrder', filters.sortOrder || 'desc');
  }

  if (filters.page && filters.page > 1) {
    params.set('page', filters.page.toString());
  }

  if (filters.limit && filters.limit !== 10) {
    params.set('limit', filters.limit.toString());
  }

  return params;
}
