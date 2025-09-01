import type { HelpContentMap } from './types';

// Import all help content modules
import { general } from './general';
import { dashboard } from './dashboard';
import { calendar } from './calendar';
import { staff } from './staff';
import { employees } from './employees';
import { leave } from './leave';
import { costCentres } from './cost-centres';
import { settings } from './settings';
import { home } from './home';

// Combine all help content into a single map
export const helpContent: HelpContentMap = {
  general,
  dashboard,
  calendar,
  staff,
  employees,
  leave,
  'cost-centres': costCentres, // Note: using the key with hyphen to match route mapping
  settings,
  home
};

// Re-export types for convenience
export type { HelpContent, HelpContentMap } from './types'; 