import type { HelpContent } from './types';

export const employees: HelpContent = {
  title: 'Employees Help',
  content: `# Employee Management

Manage your workforce efficiently with comprehensive employee tools and filtering capabilities. This page provides everything you need to view, add, and manage your team members.

## Actions You Can Take

**Quick Navigation:**
- [Add Employee](#add-employee)
- [Search & Filter](#search-filter)
- [View Employee Details](#view-employee-details)
- [Delete Employee](#delete-employee)

### Add Employee

1. Click the "Add Employee" button to create a new team member
2. Fill in required information: name, email, role, and cost centre assignment
3. Set employee status (Active/Terminated) and add any qualifications
4. Save to immediately add them to your employee list

### Search & Filter

1. **Search Bar**: Type to search across first name, last name, email, and role fields
2. **Status Filter**: Toggle between "All", "Active", or "Terminated" employees
3. **Cost Centre Filter**: Select specific cost centres to see team assignments
4. **Combined Filters**: Use multiple filters simultaneously for precise results

### View Employee Details

1. Click on any employee row to view their complete profile
2. See personal information, qualifications, cost centre assignments, and availability
3. Access edit and delete options from the detail view
4. View historical data and performance metrics

### Delete Employee

1. Select an employee and click the delete button (admin only)
2. Confirm deletion to permanently remove from the system
3. Terminated employees are preserved for historical records

## What's Next

**For New Users:**
- Start by adding your first few employees using the "Add Employee" button
- Assign employees to cost centres to organize your team structure
- Set up employee qualifications to ensure proper scheduling

**For Growing Teams:**
- Use the bulk import feature to add multiple employees at once
- Review and update employee information regularly
- Monitor cost centre assignments to ensure proper team distribution

**For Advanced Management:**
- Export employee data for external reporting
- Set up availability patterns for scheduling
- Configure employee qualifications for compliance requirements

## Quick Tips

- Use pagination (10 employees per page) to navigate large teams
- Clear all filters to see your complete employee list
- Employee names are automatically sorted alphabetically
- Changes reflect immediately without page refresh`,
  links: [
    { text: 'Adding new employees', url: '/docs/employees/add' },
    { text: 'Bulk import guide', url: '/docs/employees/import' },
    { text: 'Filtering guide', url: '/docs/features/employee-filtering-guide.md' },
    { text: 'Cost centre management', url: '/docs/features/cost-centres/README.md' }
  ]
}; 