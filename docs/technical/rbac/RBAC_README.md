# RBAC System Documentation

## Overview

The Role-Based Access Control (RBAC) system in SKDL.io provides comprehensive security and access management for the multi-tenant SaaS platform. This documentation covers all aspects of the RBAC implementation, from high-level concepts to detailed implementation guides.

## Quick Start

### For Developers
1. Read the [RBAC Overview](./RBAC_OVERVIEW.md) to understand the system architecture
2. Check the [Usage Examples](./RBAC_USAGE_EXAMPLES.md) for practical implementation patterns
3. Reference the [API Reference](./RBAC_API_REFERENCE.md) for technical details
4. Follow the [Best Practices](./RBAC_BEST_PRACTICES.md) for secure implementation

### For Administrators
1. Review the [Permission Reference](./RBAC_PERMISSION_REFERENCE.md) for available permissions
2. Check the [Implementation Guide](./RBAC_IMPLEMENTATION.md) for setup instructions
3. Follow the [Best Practices](./RBAC_BEST_PRACTICES.md) for security guidelines

### For End Users
1. Check the [Overview](./RBAC_OVERVIEW.md) to understand how permissions work
2. Review the [Usage Examples](./RBAC_USAGE_EXAMPLES.md) for common scenarios

## Recent Updates

### Latest Changes (January 2025)
- **Client-Side RBAC Service**: Added secure client-side permission checking via API calls
- **Build Error Fix**: Resolved server-side code leakage to client by creating separate client service
- **Reactive Stores**: Implemented Svelte stores for real-time permission updates
- **Caching**: Added 5-minute client-side cache for performance optimization
- **Helper Functions**: Added convenient functions for permission checking in components
- **Security Enhancement**: Separated server-side and client-side RBAC services for better security

### Migration Notes
- **RouteGuard Component**: Updated to use client-side RBAC service
- **Component Usage**: Import `checkPermission` from `$lib/services/client-rbac.js`
- **Initialization**: Call `clientRbacService.initializeUserAccess()` in layout or early component lifecycle
- **Error Handling**: Added proper error handling for API failures
- **Service Separation**: Use server-side service for API endpoints, client-side service for components

### Breaking Changes
- **Import Paths**: Updated import paths for RBAC services
- **Service Methods**: Some methods moved to client-side service
- **Build Requirements**: Server-side code no longer bundled for client

## Documentation Structure

### Core Documentation
- **[RBAC Overview](./RBAC_OVERVIEW.md)** - System architecture and key concepts
- **[RBAC Implementation](./RBAC_IMPLEMENTATION.md)** - Detailed implementation guide (includes client-side service)
- **[RBAC Supabase Refactor](./RBAC_SUPABASE_REFACTOR.md)** - Performance and security improvements

### Reference Documentation
- **[API Reference](./RBAC_API_REFERENCE.md)** - Complete API documentation and client-side service reference
- **[Permission Reference](./RBAC_PERMISSION_REFERENCE.md)** - All available permissions
- **[Usage Examples](./RBAC_USAGE_EXAMPLES.md)** - Practical implementation examples (includes client-side patterns)

### Guidelines and Best Practices
- **[Best Practices](./RBAC_BEST_PRACTICES.md)** - Security, performance, and maintainability guidelines (includes client-side best practices)

## System Architecture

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

The RBAC system uses two distinct services for different contexts:

#### Server-Side RBAC Service
- **File**: `src/lib/services/rbac.ts`
- **Purpose**: Secure server-side permission checking
- **Usage**: API endpoints, server functions, Edge Functions
- **Security**: Direct database access with service role

#### Client-Side RBAC Service
- **File**: `src/lib/services/client-rbac.ts`
- **Purpose**: Frontend permission checking via API calls
- **Usage**: Svelte components, route guards, navigation
- **Security**: No server-side secrets exposed to browser
- **Features**: Caching, reactive stores, helper functions

## Key Features

### 🔐 Security
- **Multi-tenant isolation** - Complete data separation between tenants
- **Row Level Security (RLS)** - Database-level access control
- **JWT-based authentication** - Secure token-based authentication
- **Audit trail** - Complete logging of all access attempts

### ⚡ Performance
- **Client-side caching** - 5-minute cache for user permissions
- **Database functions** - Optimized permission checks
- **Edge functions** - Scalable serverless permission validation
- **Batch operations** - Efficient bulk permission checks

### 🛠️ Developer Experience
- **TypeScript support** - Full type safety for permissions and roles
- **Reusable components** - Pre-built permission-aware UI components
- **Comprehensive testing** - Unit and integration test coverage
- **Clear error messages** - Detailed feedback for permission issues

## Quick Examples

### Route Protection
```svelte
<RouteGuard 
  requiredPermissions={['rosters:read']} 
  requiredRoles={['roster_manager']}
>
  <div>Protected roster content</div>
</RouteGuard>
```

### Component-Level Protection
```svelte
<script>
  import { checkPermission } from '$lib/services/client-rbac.js';
</script>

{#if checkPermission('employees:update')}
  <Button on:click={editEmployee}>Edit Employee</Button>
{/if}
```

### Server-Side Validation
```typescript
import { rbacService } from '$lib/services/rbac.js';

const canCreate = await rbacService.hasPermission(
  user.id, 
  tenantId, 
  'rosters:create'
);

if (!canCreate) {
  throw error(403, 'Forbidden: Cannot create rosters');
}
```

### Client-Side Initialization
```typescript
import { clientRbacService } from '$lib/services/client-rbac.js';

// Initialize user access in layout or component
await clientRbacService.initializeUserAccess(userId, tenantId);
```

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

## Remaining RBAC Implementations

### **1. Route-Level RBAC Integration** (High Priority)
**Status**: ❌ Not implemented
**Files to update**: All route pages in `/src/routes/app/`

**Missing implementations**:
- **Route Protection**: No routes are currently protected with `RouteGuard` components
- **Server-Side Permission Checks**: No `+page.server.js/ts` files implement permission validation
- **Navigation Filtering**: Sidebar navigation doesn't filter based on user permissions

**Routes that need RBAC protection**:
- `/app/roster` - Requires `rosters:read` permission
- `/app/employees` - Requires `employees:read` permission  
- `/app/schedules` - Requires `schedules:read` permission
- `/app/timesheets/*` - Requires `timesheets:read` permission
- `/app/reports` - Requires `reports:read` permission
- `/app/settings` - Requires `settings:read` permission
- `/app/cost-centres` - Requires `cost_centres:read` permission

### **2. Navigation Menu RBAC Filtering** (High Priority)
**Status**: ❌ Not implemented
**File**: `/src/lib/stores/navigation.ts`

**Missing implementations**:
- Navigation items don't check user permissions before displaying
- No integration with `clientRBACService` for permission-based filtering
- Sidebar shows all menu items regardless of user access

### **3. Component-Level RBAC Protection** (Medium Priority)
**Status**: ❌ Not implemented
**Files**: All component files in `/src/routes/app/`

**Missing implementations**:
- No permission checks for action buttons (Add, Edit, Delete)
- No conditional rendering based on user permissions
- No role-based UI elements

### **4. Server-Side Permission Validation** (High Priority)
**Status**: ❌ Not implemented
**Files**: All `+page.server.js/ts` files

**Missing implementations**:
- No permission validation in server load functions
- No data filtering based on user permissions
- No error handling for unauthorized access

### **5. API Endpoint RBAC Protection** (Medium Priority)
**Status**: ❌ Not implemented
**Files**: All API endpoints in `/src/routes/api/`

**Missing implementations**:
- No permission checks in API handlers
- No role-based access control for API operations
- No audit logging for API access

### **6. User Management Interface** (Low Priority)
**Status**: ❌ Not implemented
**Files**: Need to create new files

**Missing implementations**:
- Role assignment interface
- Permission management UI
- User role administration

## Implementation Priority Order

### **Phase 1: Core Route Protection** (Immediate)
1. **Add RouteGuard to all app routes**
2. **Implement server-side permission checks in +page.server files**
3. **Add navigation filtering based on permissions**

### **Phase 2: Component-Level Security** (Next)
1. **Add permission checks to action buttons**
2. **Implement conditional rendering based on roles**
3. **Add role-based UI elements**

### **Phase 3: Advanced Features** (Later)
1. **API endpoint protection**
2. **User management interface**
3. **Advanced permission conditions**

## Quick Implementation Guide

### **For Route Protection**:
```svelte
<!-- Add to each route page -->
<script lang="ts" runes>
  import RouteGuard from '$lib/components/auth/RouteGuard.svelte';
</script>

<RouteGuard requiredPermissions={['rosters:read']}>
  <!-- Existing page content -->
</RouteGuard>
```

### **For Server-Side Checks**:
```typescript
// Add to +page.server.js/ts files
import { rbacService } from '$lib/services/rbac.js';

export const load = async ({ locals }) => {
  const user = locals.user;
  const tenantId = locals.tenantId;
  
  const canRead = await rbacService.hasPermission(user.id, tenantId, 'rosters:read');
  if (!canRead) {
    throw error(403, 'Forbidden');
  }
  
  return { /* data */ };
};
```

### **For Navigation Filtering**:
```typescript
// Update navigation.ts to filter based on permissions
import { checkPermission } from '$lib/services/client-rbac.js';

// Filter navigation items based on user permissions
const filteredItems = items.filter(item => {
  return !item.permissions || item.permissions.every(p => checkPermission(p));
});
```

## Getting Help

### Common Issues
1. **Permissions not loading** - Check if user has tenant context
2. **Cache issues** - Clear cache or wait for TTL
3. **RLS policy errors** - Check user tenant context and role assignments

### Debug Commands
```typescript
// Check user permissions
const permissions = await rbacService.getUserPermissions(userId, tenantId);

// Check specific permission
const hasPermission = await rbacService.hasPermission(userId, tenantId, 'rosters:create');

// Clear cache
clientRBACService.clearCache();
```

### Support Resources
- **Documentation**: Complete documentation in `/docs/technical/`
- **Examples**: Code examples in `/src/routes/app/rbac-demo/`
- **Testing**: Test suite in `/src/test/`
- **API Reference**: Edge function documentation
- **Community**: GitHub issues and discussions

## Contributing

### Adding New Permissions
1. Add permission to [Permission Reference](./RBAC_PERMISSION_REFERENCE.md)
2. Update TypeScript types in `/src/lib/types/rbac.ts`
3. Add to database migration
4. Update role assignments
5. Test thoroughly

### Adding New Roles
1. Define role in database migration
2. Update TypeScript types
3. Assign appropriate permissions
4. Update documentation
5. Test role functionality

### Code Standards
- Follow TypeScript best practices
- Use proper error handling
- Implement comprehensive testing
- Document all changes
- Follow security guidelines

## Security Considerations

### Critical Security Points
1. **Always validate on both client and server** - Client-side checks are for UX only
2. **Use principle of least privilege** - Grant minimal required permissions
3. **Implement proper data scope filtering** - Don't expose unnecessary data
4. **Validate all input parameters** - Never trust user input
5. **Use Row Level Security (RLS)** - Database-level protection

### Security Checklist
- [ ] All routes protected with appropriate permissions
- [ ] All API endpoints validate permissions server-side
- [ ] Data scope filtering implemented
- [ ] Input validation in place
- [ ] RLS policies configured
- [ ] Audit logging enabled
- [ ] Error messages don't leak sensitive information
- [ ] Cache invalidation on permission changes

## Performance Guidelines

### Optimization Tips
- Use client-side caching for UI permission checks
- Batch permission checks when possible
- Use database functions for complex queries
- Monitor permission check performance
- Implement proper indexing

### Monitoring Metrics
- Permission check response times
- Cache hit/miss ratios
- Permission denial rates
- API endpoint usage
- Error rates

## Compliance and Auditing

### Audit Requirements
- All permission checks logged
- Role assignments tracked
- Access attempts recorded
- Changes documented with reasons
- Regular permission audits

### Compliance Features
- Complete audit trail
- Role-based access control
- Data scope filtering
- Secure authentication
- Regular security reviews

## Future Enhancements

### Planned Features
- Dynamic permission conditions
- Time-based permissions
- Permission inheritance
- Advanced caching (Redis)
- Permission analytics
- Automated role suggestions

### Scalability Improvements
- Horizontal scaling support
- Global feature flags
- Feature flag inheritance
- Advanced dependency resolution

## Version History

### v1.0 - Initial Release
- Basic RBAC implementation
- Core permissions and roles
- Route protection
- Database functions

### v1.1 - Performance Improvements
- Client-side caching
- Edge functions
- Optimized database queries
- Enhanced error handling

### v1.2 - Security Enhancements
- Row Level Security (RLS)
- Audit logging
- Input validation
- Security best practices

### v1.3 - Developer Experience
- TypeScript improvements
- Reusable components
- Comprehensive documentation
- Testing framework

## License

This RBAC system is part of the SKDL.io platform and follows the same licensing terms as the main application.

---

**Need help?** Check the [Usage Examples](./RBAC_USAGE_EXAMPLES.md) for practical guidance or refer to the [API Reference](./RBAC_API_REFERENCE.md) for technical details.
