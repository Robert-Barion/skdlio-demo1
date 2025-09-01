# Local Development Setup

This guide will help you set up the local development environment with Supabase. The application is built exclusively using Supabase services - no traditional backend servers or frameworks.

## Prerequisites

1. **Node.js** (v18 or higher)
2. **pnpm** (recommended) or npm
3. **Supabase CLI** - Install with: `npm install -g supabase`

## Quick Start

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd skdlio-vercel-app
   pnpm install
   ```

2. **Start local Supabase:**
   ```bash
   pnpm supabase:start
   ```

3. **Verify your `.env.local` file exists** (it should contain local Supabase configuration)

4. **Start the development server:**
   ```bash
   pnpm dev
   ```

5. **Or start both together:**
   ```bash
   pnpm dev:full
   ```

## Local Supabase Services

When running locally, Supabase provides the following services:

- **API**: http://127.0.0.1:54321
- **Studio (Dashboard)**: http://127.0.0.1:54323
- **Database**: postgresql://postgres:postgres@127.0.0.1:54322/postgres
- **Email Testing**: http://127.0.0.1:54324

## 🏗️ Supabase-Only Architecture

### Service Selection Guidelines

**Use Supabase Database (PostgreSQL) for:**
- All CRUD operations (Create, Read, Update, Delete)
- Data relationships, joins, and complex queries
- Real-time subscriptions and live data updates
- Data validation and constraints at the database level
- Simple business logic that can be expressed in SQL
- Row Level Security (RLS) policies for access control
- Database functions and triggers for data integrity
- Stored procedures for complex business logic

**Use Supabase Edge Functions for:**
- Complex business logic that can't be expressed in SQL
- External API integrations and webhooks
- File processing, image manipulation, and document generation
- Operations requiring service role access or elevated privileges
- Background processing and scheduled tasks
- Payment processing and third-party integrations
- Authentication flows requiring custom logic
- Operations that need to interact with multiple external services
- Data processing that requires significant computation
- Operations that need to maintain state or session information

**Use Supabase RPC (Remote Procedure Calls) for:**
- Complex queries that can't be expressed with client methods
- Business logic that should be executed at the database level
- Operations requiring multiple database operations in a transaction
- Performance-critical operations that benefit from database-level execution
- Operations that need to return complex data structures

**Use SvelteKit server functions for:**
- Data fetching for server-side rendering
- Form actions that call Supabase client methods
- Server-side operations without elevated privileges

## Environment Configuration

The app uses a `.env.local` file for local development configuration. This file contains all the necessary Supabase credentials for local development and is automatically loaded by SvelteKit.

The `.env.local` file includes:
- Local Supabase URL and keys
- Database connection string
- Application configuration
- S3 storage settings for local development

### Local Credentials (Auto-configured)

- **URL**: http://127.0.0.1:54321
- **Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0`
- **Service Role Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nk0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU`

## Useful Commands

### Supabase Management
```bash
# Start Supabase services
pnpm supabase:start

# Stop Supabase services
pnpm supabase:stop

# Check Supabase status
pnpm supabase:status

# Reset database (clears all data)
pnpm supabase:reset

# Open Supabase Studio
pnpm supabase:studio

# Deploy Edge Functions (production)
supabase functions deploy

# Serve Edge Functions locally
supabase functions serve
```

### Development
```bash
# Start development server
pnpm dev

# Start both Supabase and dev server
pnpm dev:full

# Build for production
pnpm build

# Type checking
pnpm check
```

## Database Migrations

The app includes database migrations in `supabase/migrations/`. To apply migrations:

```bash
# Apply all migrations
supabase db reset

# Or apply specific migration
supabase db push
```

## Multi-tenant Setup

The app is designed as a multi-tenant SaaS application with schema isolation:

- **Schema isolation**: Each tenant gets its own schema (`tenant_{tenantId}`)
- **Template system**: Industry-specific templates for tenant schemas
- **Provisioning**: Tenant creation handled by separate provisioning service
- **Domain routing**: `{tenant}.skdl.io` → tenant-specific workspace

### Architecture
- **This app**: Multi-tenant SaaS application (tenant workspaces)
- **Provisioning app**: Separate service for onboarding and tenant creation
- **Communication**: API calls between apps for tenant validation
- **Backend**: Exclusively Supabase Database Functions and Edge Functions

## Troubleshooting

### Supabase won't start
```bash
# Check if ports are in use
lsof -i :54321
lsof -i :54322
lsof -i :54323

# Kill processes if needed
kill -9 <PID>
```

### Database connection issues
```bash
# Reset Supabase completely
supabase stop
supabase start --reset
```

### Migration issues
```bash
# Reset database and reapply migrations
supabase db reset
```

### Edge Functions issues
```bash
# Check Edge Function logs
supabase functions logs

# Redeploy Edge Functions
supabase functions deploy
```

## Production Deployment

For production deployment:

1. Set up a Supabase project at https://supabase.com
2. Configure environment variables in your deployment platform
3. The app will automatically use production credentials
4. Deploy Edge Functions to Supabase

Required environment variables for production:
- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_JWT_SECRET`
- `POSTGRES_URL`

## Development Workflow

1. **Start local environment**: `pnpm dev:full`
2. **Make changes** to your code
3. **Test locally** using Supabase Studio
4. **Create migrations** if database changes are needed
5. **Test Edge Functions** locally if applicable
6. **Commit and push** your changes
7. **Deploy** to production

## 🎯 Benefits of Supabase-Only Architecture

1. **Simplified Development**: No traditional backend servers to manage
2. **Production Parity**: Same database engine and features as production
3. **Built-in Security**: Row Level Security and authentication out of the box
4. **Automatic Scaling**: Leverages Supabase infrastructure
5. **Real-time Features**: Built-in subscriptions and live updates
6. **Offline Development**: No internet required for database operations
7. **Fast Iteration**: No network latency for database queries
8. **Comprehensive Tooling**: Studio, CLI, and development tools included

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [SvelteKit Documentation](https://kit.svelte.dev)
- [Vercel Deployment Guide](https://vercel.com/docs)
- [Edge Functions Guide](https://supabase.com/docs/guides/functions)
- [Database Functions](https://supabase.com/docs/guides/database/functions)
