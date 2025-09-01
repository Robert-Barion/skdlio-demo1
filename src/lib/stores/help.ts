import { derived, writable } from 'svelte/store';
import { browser } from '$app/environment';
import { page } from '$app/stores';

// Create a writable store for the help panel state
export const helpOpen = writable(false);

// Derive the current help topic from the page URL
// Use a safe default for SSR
export const currentTopic = browser
  ? derived(page, ($page) => {
      const path = $page.url.pathname;
      return pathToHelpTopic(path);
    })
  : writable('general');

// Helper function to convert a path to a help topic key
function pathToHelpTopic(path: string): string {
  // Remove trailing slash if present
  if (path.endsWith('/')) {
    path = path.slice(0, -1);
  }
  
  // Handle special cases
  if (path === '') return 'home';
  if (path.startsWith('/dashboard')) return 'dashboard';
  if (path.startsWith('/calendar')) return 'calendar';
  if (path.startsWith('/staff/employees')) return 'employees';

  if (path.startsWith('/settings/cost-centres')) return 'cost-centres';
  if (path.startsWith('/staff')) return 'staff';
  if (path.startsWith('/settings')) return 'settings';
  
  // Default to a generic help topic
  return 'general';
}

// Helper functions to control the help panel
export function openHelp(): void {
  helpOpen.set(true);
}

export function closeHelp(): void {
  helpOpen.set(false);
}

export function toggleHelp(): void {
  helpOpen.update(state => !state);
}