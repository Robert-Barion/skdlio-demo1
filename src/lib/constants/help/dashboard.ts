import type { HelpContent } from './types';

export const dashboard: HelpContent = {
  title: 'Dashboard Help',
  content: `# Dashboard Overview

Your dashboard provides a comprehensive view of your workforce and scheduling status. You can:

- View key metrics and performance indicators
- Monitor compliance and scheduling conflicts
- Access quick actions for common tasks
- Navigate to different sections of the application

Use the dashboard to get a quick overview of your current workforce status.`,
  links: [
    { text: 'Dashboard tutorial', url: '/docs/dashboard' },
    { text: 'Understanding metrics', url: '/docs/metrics' }
  ]
}; 