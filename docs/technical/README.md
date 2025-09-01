# Technical Documentation

This folder contains technical implementation details, architecture guides, and development resources for the SKDL platform.

## Architecture & Setup
- [Local Development](./LOCAL_DEVELOPMENT.md) - Setting up your development environment
- [Multi-Tenant SaaS Template](./MULTI_TENANT_SAAS_TEMPLATE.md) - Multi-tenant architecture overview
- [Docker Setup](./DOCKER_README.md) - Containerized development environment
- [Supabase Setup](../context/technical/SUPABASE_SETUP.md) - Database and backend configuration
- [shadcn-svelte Setup](../context/technical/SHADCN_SETUP.md) - UI component library setup

## Feature Implementation
- [Feature Flag Implementation](./FEATURE_FLAG_IMPLEMENTATION.md) - Feature flag system implementation
- [Feature Flag Linear Plan](./FEATURE_FLAG_LINEAR_PLAN.md) - Feature flag development roadmap
- [Cost Centres Implementation](./cost-centres-implementation.md) - Technical implementation guide for Cost Centres
- [Cost Centres API Reference](./cost-centres-api-reference.md) - Complete API documentation for Cost Centres

## Testing & Quality
- [Testing Strategy](./TESTING_STRATEGY.md) - Testing approach and best practices

## Security & Access Control
- [RBAC Overview](./rbac/RBAC_OVERVIEW.md) - Role-based access control system
- [RBAC Implementation](./rbac/RBAC_IMPLEMENTATION.md) - Technical implementation details (includes client-side service)
- [RBAC API Reference](./rbac/RBAC_API_REFERENCE.md) - API endpoints and client-side service reference
- [RBAC Best Practices](./rbac/RBAC_BEST_PRACTICES.md) - Security best practices for both client and server
- [RBAC Usage Examples](./rbac/RBAC_USAGE_EXAMPLES.md) - Practical implementation examples
- [RBAC Permission Reference](./rbac/RBAC_PERMISSION_REFERENCE.md) - Complete permission matrix
- [RBAC Supabase Refactor](./rbac/RBAC_SUPABASE_REFACTOR.md) - Database refactoring guide

## Development Resources

### Getting Started
1. Read the [Local Development](./LOCAL_DEVELOPMENT.md) guide
2. Set up your [Docker environment](./DOCKER_README.md)
3. Configure [Supabase](../context/technical/SUPABASE_SETUP.md)
4. Review the [Testing Strategy](./TESTING_STRATEGY.md)

### Feature Development
- Follow the [Feature Flag Implementation](./FEATURE_FLAG_IMPLEMENTATION.md) for new features
- Use the [Multi-Tenant SaaS Template](./MULTI_TENANT_SAAS_TEMPLATE.md) for architecture decisions
- Implement [RBAC](./rbac/RBAC_OVERVIEW.md) for access control

### API Development
- Follow RESTful conventions
- Include comprehensive error handling
- Implement proper validation
- Add authentication and authorization
- Document endpoints thoroughly

## Contributing

When contributing to the technical documentation:

1. **Keep it current** - Update docs when implementing new features
2. **Be comprehensive** - Include setup steps, examples, and troubleshooting
3. **Use clear examples** - Provide code samples and configuration examples
4. **Cross-reference** - Link to related documentation
5. **Test instructions** - Verify all setup and usage instructions work

## Support

For technical questions or issues:
- Check the relevant documentation first
- Review the [Testing Strategy](./TESTING_STRATEGY.md) for debugging
- Consult the [RBAC documentation](./rbac/RBAC_README.md) for access control issues
- Refer to [Supabase documentation](../context/technical/SUPABASE_SETUP.md) for database questions
