# Badge Color System

This document describes the centralized badge color system used throughout the SKDL.io application for consistent styling of status, type, and priority badges.

## Overview

The badge color system provides a unified way to style badges across the application with consistent colors and variants. It supports three main categories:

- **Status badges**: Active, inactive, pending, completed, error, warning, info, success
- **Type badges**: Location, role, weekly, biweekly, monthly, custom
- **Priority badges**: High, medium, low, critical

## Usage

### Basic Usage

```typescript
import { getActiveStatusBadgeColor, getCostCentreTypeBadgeColor } from '$lib/types/badge-colors.js';

// Get badge configuration for active/inactive status
const statusBadge = getActiveStatusBadgeColor(isActive);

// Get badge configuration for cost centre type
const typeBadge = getCostCentreTypeBadgeColor('location');
```

### In Svelte Components

```svelte
<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { getActiveStatusBadgeColor } from '$lib/types/badge-colors.js';
</script>

{#if item}
  {@const statusBadge = getActiveStatusBadgeColor(item.isActive)}
  <Badge variant={statusBadge.variant} class={statusBadge.class}>
    {item.isActive ? 'Active' : 'Inactive'}
  </Badge>
{/if}
```

## Available Functions

### Status Functions

- `getStatusBadgeColor(status: keyof StatusBadgeColors)`: Get badge config for any status
- `getActiveStatusBadgeColor(isActive: boolean)`: Get badge config for active/inactive status

### Type Functions

- `getTypeBadgeColor(type: keyof TypeBadgeColors)`: Get badge config for any type
- `getCostCentreTypeBadgeColor(type: 'location' | 'role')`: Get badge config for cost centre types
- `getScheduleTypeBadgeColor(scheduleType: string)`: Get badge config for schedule types

### Priority Functions

- `getPriorityBadgeColor(priority: keyof PriorityBadgeColors)`: Get badge config for any priority

### Type Guards

- `isStatusKey(key: string)`: Check if a string is a valid status key
- `isTypeKey(key: string)`: Check if a string is a valid type key
- `isPriorityKey(key: string)`: Check if a string is a valid priority key

## Color Schemes

### Status Colors

| Status | Variant | Colors |
|--------|---------|--------|
| Active | outline | Green (bg-green-50, text-green-700, border-green-200) |
| Inactive | outline | Red (bg-red-50, text-red-700, border-red-200) |
| Pending | outline | Yellow (bg-yellow-50, text-yellow-700, border-yellow-200) |
| Completed | outline | Blue (bg-blue-50, text-blue-700, border-blue-200) |
| Error | destructive | Red (built-in destructive variant) |
| Warning | outline | Orange (bg-orange-50, text-orange-700, border-orange-200) |
| Info | outline | Blue (bg-blue-50, text-blue-700, border-blue-200) |
| Success | outline | Green (bg-green-50, text-green-700, border-green-200) |

### Type Colors

| Type | Variant | Colors |
|------|---------|--------|
| Location | default | Primary colors (built-in default variant) |
| Role | secondary | Secondary colors (built-in secondary variant) |
| Weekly | outline | Blue (bg-blue-50, text-blue-700, border-blue-200) |
| Biweekly | outline | Purple (bg-purple-50, text-purple-700, border-purple-200) |
| Monthly | outline | Green (bg-green-50, text-green-700, border-green-200) |
| Custom | outline | Orange (bg-orange-50, text-orange-700, border-orange-200) |
| Default | outline | Yellow (bg-yellow-50, text-yellow-700, border-yellow-200) |

### Priority Colors

| Priority | Variant | Colors |
|----------|---------|--------|
| High | destructive | Red (built-in destructive variant) |
| Medium | outline | Yellow (bg-yellow-50, text-yellow-700, border-yellow-200) |
| Low | outline | Gray (bg-gray-50, text-gray-700, border-gray-200) |
| Critical | destructive | Red (bg-red-100, text-red-800, border-red-300) |

## Extending the System

To add new badge types or colors:

1. **Add new types to the interfaces** in `src/lib/types/badge-colors.ts`:
   ```typescript
   export interface StatusBadgeColors {
     // ... existing types
     newStatus: BadgeColorConfig;
   }
   ```

2. **Add the color configuration** to `defaultBadgeColors`:
   ```typescript
   status: {
     // ... existing colors
     newStatus: {
       variant: 'outline',
       class: 'bg-purple-50 text-purple-700 border-purple-200'
     }
   }
   ```

3. **Add utility functions** if needed:
   ```typescript
   export function getNewStatusBadgeColor(): BadgeColorConfig {
     return defaultBadgeColors.status.newStatus;
   }
   ```

4. **Update the main types index** in `src/lib/types/index.ts` to export the new types.

## Best Practices

1. **Always use the centralized functions** instead of hardcoding badge colors
2. **Use type guards** when working with dynamic keys to ensure type safety
3. **Follow the existing color patterns** when adding new badge types
4. **Test new badge configurations** using the provided test suite
5. **Use semantic color names** that match the badge's meaning (e.g., green for success, red for error)

## Testing

The badge color system includes comprehensive tests in `src/lib/types/badge-colors.test.ts`. Run the tests to ensure all functions work correctly:

```bash
npm test -- src/lib/types/badge-colors.test.ts
```

## Migration Guide

When migrating existing badge usage to the new system:

1. **Replace hardcoded variants and classes** with function calls
2. **Update imports** to include the badge color functions
3. **Use the `{@const}` pattern** in Svelte components for better performance
4. **Test the changes** to ensure visual consistency

Example migration:

```svelte
<!-- Before -->
<Badge variant="default" class="bg-green-50 text-green-700 border-green-200">
  Active
</Badge>

<!-- After -->
{@const statusBadge = getActiveStatusBadgeColor(true)}
<Badge variant={statusBadge.variant} class={statusBadge.class}>
  Active
</Badge>
```
