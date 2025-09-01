# Universal Filter Component Guide

## Overview

The Universal Filter Component is a comprehensive filtering solution designed for enterprise applications. It follows the UX patterns outlined in the [Pencil & Paper Filter UX Design Patterns](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering) article and integrates seamlessly with Supabase.

## Features

- **Filter Bar Layout**: Horizontal filter bar with batch filtering
- **Multiple Filter Types**: Text, select, multi-select, date, date-range, number, number-range, boolean, search
- **URL Parameter Sync**: Filter state is synchronized with URL parameters for bookmarkable/shareable views
- **Supabase Integration**: Built-in utilities for building Supabase queries
- **Batch Filtering**: Apply all filters at once with a single "Apply" button
- **Active Filter Display**: Visual representation of active filters with easy removal
- **Responsive Design**: Works on all screen sizes
- **Accessibility**: Full keyboard navigation and screen reader support

## Components

### FilterBar
The main filter component that orchestrates all filtering functionality.

### FilterInput
Individual filter input component supporting all filter types.

### FilterDropdown
Compact dropdown version for the filter bar.

## Filter Types

### Text/Search
```typescript
{
  id: 'name',
  type: 'text',
  label: 'Name',
  placeholder: 'Enter name...',
  width: 'md'
}
```

### Select
```typescript
{
  id: 'status',
  type: 'select',
  label: 'Status',
  options: [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' }
  ],
  clearable: true,
  width: 'md'
}
```

### Multi-Select
```typescript
{
  id: 'categories',
  type: 'multi-select',
  label: 'Categories',
  options: [
    { value: 'tech', label: 'Technology' },
    { value: 'finance', label: 'Finance' }
  ],
  width: 'lg'
}
```

### Boolean
```typescript
{
  id: 'isActive',
  type: 'boolean',
  label: 'Active Only',
  width: 'sm'
}
```

### Date
```typescript
{
  id: 'createdDate',
  type: 'date',
  label: 'Created Date',
  width: 'md'
}
```

### Date Range
```typescript
{
  id: 'dateRange',
  type: 'date-range',
  label: 'Date Range',
  width: 'lg'
}
```

### Number
```typescript
{
  id: 'amount',
  type: 'number',
  label: 'Amount',
  min: 0,
  max: 1000,
  step: 1,
  width: 'md'
}
```

### Number Range
```typescript
{
  id: 'budgetRange',
  type: 'number-range',
  label: 'Budget Range',
  min: 0,
  max: 10000,
  width: 'lg'
}
```

## Basic Usage

### Simple Implementation
```svelte
<script lang="ts" runes>
  import { FilterBar } from '$lib/components/ui/index';
  import type { FilterConfig, FilterState } from '$lib/types/filters';

  const filters: FilterConfig[] = [
    {
      id: 'status',
      type: 'select',
      label: 'Status',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' }
      ]
    }
  ];

  let filterState: FilterState = { filters: [] };

  function handleApply(filters: FilterState) {
    console.log('Applying filters:', filters);
    // Apply filters to your data
  }

  function handleClear() {
    console.log('Clearing filters');
    // Clear filtered data
  }

  function handleReset() {
    console.log('Resetting filters');
    // Reset to default state
  }
</script>

<FilterBar
  {filters}
  value={filterState}
  onApply={handleApply}
  onClear={handleClear}
  onReset={handleReset}
/>
```

### With URL Parameters
```svelte
<script lang="ts" runes>
  import { FilterBar } from '$lib/components/ui/index';
  import { useComponentFilters } from '$lib/hooks/useFilters';
  import { FILTER_PRESETS } from '$lib/types/filters';

  const { filters, handleApply, handleClear, handleReset } = useComponentFilters(
    (filters) => {
      // Apply filters and update URL
      applyFilters(filters);
    },
    () => {
      // Clear data
      clearData();
    },
    () => {
      // Reset data
      resetData();
    }
  );
</script>

<FilterBar
  filters={FILTER_PRESETS.schedule}
  value={$filters}
  onApply={handleApply}
  onClear={handleClear}
  onReset={handleReset}
/>
```

## Supabase Integration

### Building Queries
```typescript
import { buildSupabaseQuery } from '$lib/types/filters';
import { supabase } from '$lib/supabase/client';

function getFilteredData(filters: FilterState) {
  const baseQuery = supabase.from('schedules').select('*');
  
  const query = buildSupabaseQuery(
    baseQuery,
    filters.filters,
    filters.search,
    filters.sortBy,
    filters.sortOrder
  );

  return query;
}
```

### Using the Hook
```typescript
import { useFilters } from '$lib/hooks/useFilters';

const { buildSupabaseQuery } = useFilters();

async function loadData() {
  const baseQuery = supabase.from('schedules').select('*');
  const query = await buildSupabaseQuery(baseQuery);
  const { data, error } = await query;
  return data;
}
```

## Filter Presets

The component includes predefined filter configurations for common use cases:

### Employee Filters
```typescript
import { FILTER_PRESETS } from '$lib/types/filters';

const employeeFilters = FILTER_PRESETS.employee;
```

### Schedule Filters
```typescript
const scheduleFilters = FILTER_PRESETS.schedule;
```

### Cost Centre Filters
```typescript
const costCentreFilters = FILTER_PRESETS.costCentre;
```

## Advanced Configuration

### Custom Filter Operators
```typescript
{
  id: 'name',
  type: 'text',
  label: 'Name',
  operator: 'contains', // equals, not-equals, contains, starts-with, etc.
  width: 'md'
}
```

### Filter Widths
- `sm`: 128px
- `md`: 192px
- `lg`: 256px
- `xl`: 320px
- `full`: 100%

### Variants
- `default`: Standard filter bar
- `compact`: Compact version with expandable filters
- `expanded`: Always expanded filters

## URL Parameter Format

The component automatically syncs filter state with URL parameters:

```
/schedules?search=morning&filters=%5B%7B%22id%22%3A%22status%22%2C%22value%22%3A%22active%22%7D%5D&sortBy=name&sortOrder=asc&page=1&limit=10
```

### Parameter Breakdown
- `search`: Search term
- `filters`: JSON-encoded array of filter objects
- `sortBy`: Sort field
- `sortOrder`: Sort direction (asc/desc)
- `page`: Page number
- `limit`: Items per page

## Accessibility

The component follows WCAG 2.1 guidelines:

- Full keyboard navigation
- Screen reader support
- Proper ARIA labels
- Focus management
- High contrast support

## Performance Considerations

- **Debounced Search**: Search input is debounced to prevent excessive API calls
- **Batch Filtering**: All filters are applied at once to reduce API calls
- **Lazy Loading**: Filter options can be loaded on demand
- **Memoization**: Filter state is memoized to prevent unnecessary re-renders

## Best Practices

### 1. Filter Order
Order filters by importance and frequency of use:
```typescript
const filters = [
  // Most important/frequently used first
  { id: 'status', type: 'select', label: 'Status' },
  { id: 'search', type: 'search', label: 'Search' },
  // Less important filters last
  { id: 'dateRange', type: 'date-range', label: 'Date Range' }
];
```

### 2. Filter Labels
Use clear, concise labels that match your data:
```typescript
// Good
{ label: 'Employee Status' }

// Avoid
{ label: 'Filter by employee status' }
```

### 3. Default Values
Provide sensible defaults for better UX:
```typescript
{
  id: 'isActive',
  type: 'boolean',
  label: 'Active Only',
  defaultValue: true
}
```

### 4. Error Handling
Always handle filter errors gracefully:
```typescript
function handleApply(filters: FilterState) {
  try {
    applyFilters(filters);
  } catch (error) {
    console.error('Filter error:', error);
    // Show user-friendly error message
  }
}
```

## Migration Guide

### From Existing Filter Components

1. **Replace individual filter inputs** with FilterBar
2. **Update filter configurations** to use the new format
3. **Replace filter logic** with the provided utilities
4. **Update URL handling** to use the built-in URL sync

### Example Migration
```typescript
// Before
const [searchTerm, setSearchTerm] = useState('');
const [statusFilter, setStatusFilter] = useState('');

// After
const { filters, handleApply } = useComponentFilters();
```

## Troubleshooting

### Common Issues

1. **Filters not applying**: Check that filter IDs match your data structure
2. **URL not updating**: Ensure you're using the hook's apply function
3. **Performance issues**: Consider using debounced search and batch filtering
4. **Accessibility issues**: Verify all filters have proper labels and ARIA attributes

### Debug Mode
Enable debug logging:
```typescript
const { filters } = useComponentFilters();

// Subscribe to filter changes for debugging
filters.subscribe(filters => {
  console.log('Filter state changed:', filters);
});
```

## API Reference

### FilterBar Props
```typescript
interface FilterBarProps {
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
```

### FilterState
```typescript
interface FilterState {
  filters: FilterValue[];
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
```

### FilterValue
```typescript
interface FilterValue {
  id: string;
  value: any;
  operator?: FilterOperator;
  label?: string;
}
```

## Examples

See the demo page at `/test-filters` for complete examples of all filter types and configurations.
