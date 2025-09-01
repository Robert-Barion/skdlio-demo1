<script lang="ts" runes>
  import { Button } from '$lib/components/ui/button';
  import { Badge } from '$lib/components/ui/badge';
  import { Popover, PopoverContent, PopoverTrigger } from '$lib/components/ui/popover';
  import { ChevronDown, Filter } from 'lucide-svelte';
  import { cn } from '$lib/utils';
  import type { FilterConfig } from '$lib/types/filters';
  import FilterInput from './filter-input.svelte';

  let {
    filter,
    value,
    onValueChange,
    disabled = false
  }: {
    filter: FilterConfig;
    value: any;
    onValueChange: (value: any, operator?: string) => void;
    disabled?: boolean;
  } = $props();

  // Local state
  let isOpen = $state(false);

  // Computed
  const hasValue = $derived(
    value !== null && 
    value !== undefined && 
    value !== '' && 
    !(Array.isArray(value) && value.length === 0)
  );

  const displayValue = $derived(() => {
    if (!hasValue) return filter.label;

    switch (filter.type) {
      case 'select':
        const option = filter.options?.find(o => o.value === value);
        return option?.label || String(value);
      
      case 'multi-select':
        if (Array.isArray(value)) {
          return value.map(v => {
            const option = filter.options?.find(o => o.value === v);
            return option?.label || v;
          }).join(', ');
        }
        return String(value);
      
      case 'boolean':
        return value ? 'Yes' : 'No';
      
      case 'date':
        return value.toLocaleDateString();
      
      case 'date-range':
        return `${value[0].toLocaleDateString()} - ${value[1].toLocaleDateString()}`;
      
      case 'number':
      case 'number-range':
        if (Array.isArray(value)) {
          return `${value[0]} - ${value[1]}`;
        }
        return String(value);
      
      default:
        return String(value);
    }
  });

  function handleClear() {
    onValueChange(null);
    isOpen = false;
  }
</script>

<Popover bind:open={isOpen}>
  <PopoverTrigger asChild>
    <Button
      variant={hasValue ? "default" : "outline"}
      size="sm"
      class={cn(
        'justify-between gap-2',
        hasValue && 'bg-primary text-primary-foreground'
      )}
      disabled={disabled}
    >
      <Filter class="h-4 w-4" />
      <span class="truncate max-w-[120px]">{displayValue}</span>
      {#if hasValue}
        <Badge variant="secondary" class="ml-1 h-5 px-1 text-xs">
          {filter.type === 'multi-select' && Array.isArray(value) ? value.length : '1'}
        </Badge>
      {/if}
      <ChevronDown class="h-4 w-4 opacity-50" />
    </Button>
  </PopoverTrigger>
  <PopoverContent class="w-80 p-4" align="start">
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h4 class="font-medium">{filter.label}</h4>
        {#if hasValue}
          <Button
            variant="ghost"
            size="sm"
            onclick={handleClear}
            disabled={disabled}
          >
            Clear
          </Button>
        {/if}
      </div>
      
      <FilterInput
        {filter}
        {value}
        {onValueChange}
        {disabled}
      />
    </div>
  </PopoverContent>
</Popover>
