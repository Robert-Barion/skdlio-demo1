import type { HelpContent } from './types';

export const calendar: HelpContent = {
  title: 'Calendar Help',
  content: `# Calendar Views

The calendar is your primary scheduling interface. You can:

- Switch between Week, Month, and Team views
- Toggle between Draft and Published modes
- Drag and drop to create or modify shifts
- View conflicts and compliance issues
- Use AI suggestions to optimize your schedule

Click on any shift to view or edit its details.`,
  links: [
    { text: 'Calendar view tutorial', url: '/docs/calendar' },
    { text: 'Using AI scheduling', url: '/docs/ai-scheduling' }
  ]
}; 