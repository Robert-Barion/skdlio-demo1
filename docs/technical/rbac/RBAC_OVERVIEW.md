# RBAC System Overview

## What is RBAC?

Role-Based Access Control (RBAC) is a security model that restricts system access based on the roles of individual users within an organization. In SKDL.io, RBAC ensures that users can only access features and data appropriate to their role and responsibilities.

## System Architecture

### Core Components

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│                 │    │                 │    │                 │
│ • RouteGuard    │◄──►│ • RBAC Service  │◄──►│ • Roles Table   │
│ • Navigation    │    │ • Edge Functions│    │ • Permissions   │
│ • Components    │    │ • API Endpoints │    │ • User Roles    │
│ • Client RBAC   │    │ • Middleware    │    │ • RLS Policies  │
│ • Reactive      │    │                 │    │                 │
│   Stores        │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Service Architecture

The RBAC system uses two distinct services:

#### Server-Side RBAC Service (`src/lib/services/rbac.ts`)
- **Purpose**: Secure server-side permission checking
- **Usage**: API endpoints, server functions, Edge Functions
- **Access**: Direct database access with service role
- **Security**: Contains sensitive database credentials

#### Client-Side RBAC Service (`src/lib/services/client-rbac.ts`)
- **Purpose**: Frontend permission checking via API calls
- **Usage**: Svelte components, route guards, navigation
- **Access**: HTTP requests to RBAC API endpoints
- **Security**: No server-side secrets exposed to browser
- **Features**: Caching, reactive stores, helper functions

### Data Flow

#### Server-Side Flow
1. **User Authentication** → JWT token with user context
2. **Permission Check** → Database functions with caching
3. **Access Decision** → Allow/deny based on roles/permissions
4. **API Response** → Secure data or error response

#### Client-Side Flow
1. **User Login** → Initialize client-side RBAC service
2. **Permission Fetch** → API calls to RBAC endpoints
3. **Store Update** → Reactive stores updated with permissions
4. **UI Rendering** → Conditional content based on access
5. **Cache Management** → 5-minute cache for performance

## Key Concepts

### Roles
Roles represent job functions or responsibilities within an organization:

- **System Admin** - Platform-level administration
- **Tenant Owner** - Organization-level management
- **Business Owner** - Strategic oversight and financial management
- **Roster Manager** - Scheduling and team management
- **Payroll Manager** - Payroll processing and timesheet management
- **Line Manager** - Team supervision and shift management
- **Employee** - Self-service and personal schedule management

### Permissions
Permissions define specific actions users can perform:

- **Format**: `resource:action` (e.g., `rosters:create`, `employees:read`)
- **Granularity**: Fine-grained control over specific operations
- **Inheritance**: Roles inherit permissions from parent roles

### Resources
Resources represent system modules or data types:

- `dashboard` - Dashboard access and analytics
- `rosters` - Roster management and scheduling
- `employees` - Employee data and management
- `payroll` - Payroll operations and processing
- `timesheets` - Time tracking and approval
- `leave` - Leave requests and management
- `cost_centres` - Cost centre and budget management
- `reports` - Reporting and analytics
- `settings` - System configuration
- `users` - User management
- `roles` - Role management
- `feature_flags` - Feature flag management
- `audit` - Audit logs and compliance
- `notifications` - Notification management
- `integrations` - Third-party integrations

### Actions
Actions define what can be done with resources:

- `create` - Create new records
- `read` - View records and data
- `update` - Modify existing records
- `delete` - Remove records
- `publish` - Publish content (rosters, reports)
- `approve` - Approve requests and changes
- `export` - Export data and reports
- `configure` - Configure settings and options
- `manage` - Full management access

## Multi-Tenant Security

### Tenant Isolation
- Each tenant has isolated data and permissions
- Users can only access data within their tenant
- Role assignments are tenant-specific
- Cross-tenant access is prevented

### Row Level Security (RLS)
Database-level security policies ensure:
- Users can only see roles in their tenant
- Users can only see their own role assignments
- System admins can manage all roles
- Tenant owners can manage roles in their tenant

## Performance Features

### Caching Strategy
- **Client-side**: 5-minute cache for user permissions/roles
- **Database**: Function-level caching for repeated queries
- **Edge**: Response caching for frequently accessed data
- **Automatic invalidation**: Cache cleared when roles change

### Optimized Queries
- Database functions for complex permission checks
- Indexed queries for fast lookups
- Batch operations for multiple checks
- Connection pooling for scalability

## Security Features

### Authentication Integration
- JWT-based authentication
- Token validation on every request
- Automatic session management
- Secure token storage

### Authorization Layers
1. **Route Protection** - Page-level access control
2. **Component Protection** - UI element visibility
3. **API Protection** - Server-side permission validation
4. **Data Protection** - Database-level RLS policies

### Audit Trail
- All permission checks are logged
- Role assignments are tracked
- Access attempts are recorded
- Compliance reporting available

## Implementation Status

### ✅ Completed
- Database schema and migrations
- Core RBAC service implementation
- Client-side RBAC service with caching
- RouteGuard component
- Database functions for performance
- Edge functions for scalability
- TypeScript types and interfaces
- Basic role definitions

### 🔄 In Progress
- Route-level RBAC integration
- Navigation menu filtering
- UI component-level protection
- User management interface

### 📋 Planned
- Role management interface
- Advanced permission conditions
- Performance monitoring
- Comprehensive testing
- Documentation and training

## Benefits

### For Administrators
- **Granular Control**: Fine-grained permission management
- **Role Templates**: Predefined roles for common job functions
- **Audit Trail**: Complete visibility into access patterns
- **Compliance**: Built-in compliance and reporting features

### For Users
- **Clear Access**: Users only see what they need
- **Consistent Experience**: Role-based UI customization
- **Self-Service**: Appropriate self-service capabilities
- **Security**: Protected from unauthorized access

### For Developers
- **Type Safety**: Full TypeScript support
- **Performance**: Optimized queries and caching
- **Scalability**: Built for multi-tenant architecture
- **Maintainability**: Clean, documented codebase

## Getting Started

### For Developers
1. Read the [RBAC Implementation Guide](./RBAC_IMPLEMENTATION.md)
2. Review the [API Reference](./RBAC_API_REFERENCE.md)
3. Check the [Usage Examples](./RBAC_USAGE_EXAMPLES.md)
4. Follow the [Best Practices](./RBAC_BEST_PRACTICES.md)

### For Administrators
1. Review the [Role Management Guide](./RBAC_ROLE_MANAGEMENT.md)
2. Check the [Permission Reference](./RBAC_PERMISSION_REFERENCE.md)
3. Read the [Security Guidelines](./RBAC_SECURITY_GUIDELINES.md)

### For End Users
1. Check the [User Guide](./RBAC_USER_GUIDE.md)
2. Review the [FAQ](./RBAC_FAQ.md)

## Support and Resources

- **Documentation**: Complete documentation in `/docs/technical/`
- **Examples**: Code examples in `/src/routes/app/rbac-demo/`
- **Testing**: Test suite in `/src/test/`
- **API Reference**: Edge function documentation
- **Community**: GitHub issues and discussions
