<script lang="ts">
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Switch } from '$lib/components/ui/switch';
  import { Calendar } from '$lib/components/ui/calendar';
  import { Popover, PopoverContent, PopoverTrigger } from '$lib/components/ui/popover';
  import { Button } from '$lib/components/ui/button';
  import { Badge } from '$lib/components/ui/badge';
  import * as Select from '$lib/components/ui/select';
  import { 
    CalendarIcon, 
    ChevronDown, 
    X,
    Hash,
    ToggleLeft,
    List
  } from 'lucide-svelte';
  import { cn } from '$lib/utils';
  import type { FilterConfig, FilterOption } from '$lib/types/filters';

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
  let localValue = $state(value);

  // Computed
  const widthClass = $derived({
    'sm': 'w-32',
    'md': 'w-48',
    'lg': 'w-64',
    'xl': 'w-80',
    'full': 'w-full'
  }[filter.width || 'md']);

  // Methods
  function handleValueChange(newValue: any) {
    localValue = newValue;
    onValueChange(newValue, filter.operator);
  }

  function handleClear() {
    localValue = null;
    onValueChange(null);
  }

  function formatDate(date: Date): string {
    return date.toLocaleDateString();
  }

  function formatDateRange(dates: [Date, Date]): string {
    return `${formatDate(dates[0])} - ${formatDate(dates[1])}`;
  }

  function getDisplayValue(): string {
    if (localValue === null || localValue === undefined || localValue === '') {
      return filter.placeholder || filter.label;
    }

    switch (filter.type) {
      case 'select':
        const option = filter.options?.find(o => o.value === localValue);
        return option?.label || String(localValue);
      
      case 'multi-select':
        if (Array.isArray(localValue)) {
          return localValue.map(v => {
            const option = filter.options?.find(o => o.value === v);
            return option?.label || v;
          }).join(', ');
        }
        return String(localValue);
      
      case 'boolean':
        return localValue ? 'Yes' : 'No';
      
      case 'date':
        return formatDate(localValue);
      
      case 'date-range':
        return formatDateRange(localValue);
      
      case 'number':
      case 'number-range':
        if (Array.isArray(localValue)) {
          return `${localValue[0]} - ${localValue[1]}`;
        }
        return String(localValue);
      
      default:
        return String(localValue);
    }
  }

  // Computed input type for conditional rendering
  const inputType = $derived(filter.type);
</script>

<div class="space-y-2">
  <Label class="text-sm font-medium">{filter.label}</Label>
  <div class="flex items-center gap-2">
    <!-- Text/Search Input -->
    {#if inputType === 'text' || inputType === 'search'}
      <Input
        type="text"
        placeholder={filter.placeholder}
        bind:value={localValue}
        oninput={() => handleValueChange(localValue)}
        class={widthClass}
        disabled={disabled}
      />
    <!-- Number Input -->
    {:else if inputType === 'number'}
      <Input
        type="number"
        placeholder={filter.placeholder}
        bind:value={localValue}
        oninput={() => handleValueChange(localValue)}
        min={filter.min}
        max={filter.max}
        step={filter.step}
        class={widthClass}
        disabled={disabled}
      />
    <!-- Select Input -->
    {:else if inputType === 'select'}
      <Select.Root 
        type="single"
        value={localValue} 
        onValueChange={handleValueChange}
        disabled={disabled}
      >
        <Select.Trigger class={cn(widthClass)}>
          {localValue || filter.placeholder}
        </Select.Trigger>
        <Select.Content>
          {#if filter.clearable}
            <Select.Item value="">Clear</Select.Item>
          {/if}
          {#each filter.options || [] as option (option.value)}
            <Select.Item 
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </Select.Item>
          {/each}
        </Select.Content>
      </Select.Root>
    <!-- Boolean Input -->
    {:else if inputType === 'boolean'}
      <div class="flex items-center space-x-2">
        <Switch
          checked={localValue || false}
          onCheckedChange={handleValueChange}
          disabled={disabled}
        />
        <Label class="text-sm">{filter.label}</Label>
      </div>
    <!-- Default Text Input -->
    {:else}
      <Input
        type="text"
        placeholder={filter.placeholder}
        bind:value={localValue}
        oninput={() => handleValueChange(localValue)}
        class={widthClass}
        disabled={disabled}
      />
    {/if}
    
    {#if localValue && filter.clearable}
      <Button
        variant="ghost"
        size="sm"
        onclick={handleClear}
        disabled={disabled}
        class="h-8 w-8 p-0"
      >
        <X class="h-4 w-4" />
      </Button>
    {/if}
  </div>
</div>
