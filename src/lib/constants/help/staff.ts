import type { HelpContent } from './types';

export const staff: HelpContent = {
  title: 'Staff Management Help',
  content: `# Staff Management

The Staff section provides comprehensive workforce management tools to help you organize, schedule, and maintain your team effectively.

## Available Features

### Employee Management
- **Employee Profiles**: View and manage detailed employee information
- **Advanced Filtering**: Filter by status, cost centre, and search terms
- **Bulk Operations**: Import multiple employees and manage them efficiently
- **Role Management**: Assign and manage employee roles and permissions

### Availability & Leave
- **Availability Patterns**: Set and manage employee availability preferences
- **Leave Management**: Handle leave requests, approvals, and tracking
- **Conflict Detection**: Identify scheduling conflicts due to leave or unavailability

### Cost Centre Allocation
- **Team Organization**: Assign employees to cost centres for better resource management
- **Budget Tracking**: Monitor labour costs by cost centre
- **Hierarchical Structure**: Manage complex organizational structures

### Performance & Analytics
- **Employee Metrics**: Track performance indicators and scheduling statistics
- **Compliance Monitoring**: Ensure adherence to labour laws and company policies
- **Reporting**: Generate comprehensive reports for workforce insights

Use the navigation tabs to access different staff management functions based on your current needs.`,
  links: [
    { text: 'Staff management guide', url: '/docs/staff' },
    { text: 'Employee management', url: '/docs/features/employees.md' },
    { text: 'Leave management', url: '/docs/features/leave-availability/README.md' }
  ]
}; 