import type { HelpContent } from './types';

export const leave: HelpContent = {
  title: 'Leave Management Help',
  content: `# Leave Management

Manage employee leave requests and availability. You can:

- Submit and approve leave requests
- View employee availability patterns
- Handle shift swaps and coverage
- Track leave balances and entitlements

Use the calendar view to see how leave affects your scheduling.`,
  links: [
    { text: 'Leave management guide', url: '/docs/leave' },
    { text: 'Availability patterns', url: '/docs/availability' }
  ]
}; 