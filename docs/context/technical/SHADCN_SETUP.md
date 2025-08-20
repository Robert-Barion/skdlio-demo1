# shadcn-svelte Setup

This project has been configured with shadcn-svelte, a component library built on top of Tailwind CSS and Svelte.

## What's Been Installed

- **shadcn-svelte**: The main component library
- **bits-ui**: Headless UI primitives for Svelte
- **clsx**: Utility for constructing className strings
- **tailwind-merge**: Utility for merging Tailwind CSS classes

## Configuration Files

### `components.json`
This file contains the configuration for shadcn-svelte:
- Style: Default
- Base color: Slate
- Import aliases configured for easy component imports

### `tailwind.config.js`
Updated with shadcn-svelte color variables and animations.

### `src/app.css`
Updated with CSS custom properties for theming (light/dark mode support).

### `src/lib/utils.ts`
Contains the `cn()` utility function for combining class names.

## Available Components

### Button Component
Located at `src/lib/components/ui/button.svelte`

**Variants:**
- `default` - Primary button
- `destructive` - Red button for dangerous actions
- `outline` - Bordered button
- `secondary` - Secondary button
- `ghost` - Transparent button
- `link` - Link-style button

**Sizes:**
- `default` - Standard size
- `sm` - Small
- `lg` - Large
- `icon` - Square button for icons

**Usage:**
```svelte
<script>
  import { Button } from '$lib/components/ui';
</script>

<Button variant="default" size="lg">
  Click me
</Button>

<Button variant="outline" size="sm">
  Secondary Action
</Button>

<Button variant="destructive">
  Delete
</Button>
```

## Adding More Components

To add more shadcn-svelte components, you can:

1. **Use the CLI** (when network issues are resolved):
   ```bash
   npx shadcn-svelte@1.0.0-next.10 add button
   npx shadcn-svelte@1.0.0-next.10 add input
   npx shadcn-svelte@1.0.0-next.10 add card
   ```

2. **Manual Installation**: Copy components from the [shadcn-svelte documentation](https://tw3.shadcn-svelte.com/docs) and place them in `src/lib/components/ui/`.

## Theming

The project supports both light and dark modes through CSS custom properties. The theme can be controlled by adding/removing the `dark` class on the `<html>` element.

## Example Usage in LoginForm

The `LoginForm.svelte` component has been updated to demonstrate the Button component with different variants and proper theming.

## Next Steps

1. Add more components as needed (Input, Card, Dialog, etc.)
2. Customize the color scheme in `src/app.css`
3. Add dark mode toggle functionality
4. Create more complex UI patterns using the available components

## Resources

- [shadcn-svelte Documentation](https://tw3.shadcn-svelte.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Svelte Documentation](https://svelte.dev/docs)
