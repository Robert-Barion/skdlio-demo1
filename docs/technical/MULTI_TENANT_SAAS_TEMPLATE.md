# Multi-Tenant SaaS Template with Supabase

A comprehensive Vercel + SvelteKit + Supabase template for building multi-tenant SaaS applications with automated tenant provisioning. **Built exclusively using Supabase services - no traditional backend servers or frameworks.**

## 🏗️ Architecture Overview

### Core Components

1. **Multi-Tenant Database Design**
   - Schema-per-tenant isolation
   - Shared tenant management tables
   - Row Level Security (RLS) policies

2. **Provisioning Service**
   - Automated tenant creation
   - Template-based setup
   - User and organization management

3. **Authentication & Authorization**
   - Supabase Auth integration
   - Tenant-based access control
   - Role-based permissions

4. **API Layer**
   - Supabase Database Functions for business logic
   - Supabase Edge Functions for complex operations
   - SvelteKit server functions for data fetching

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Clone the template
git clone <your-repo-url>
cd skdlio-vercel-app

# Install dependencies
pnpm install

# Copy environment variables
cp env.example .env.local
```

### 2. Configure Supabase

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your project URL and API keys

2. **Update Environment Variables**
   ```bash
   # .env.local
   PUBLIC_SUPABASE_URL=your_supabase_project_url
   PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

3. **Run Database Migrations**
   ```bash
   # Start local Supabase
   supabase start --exclude edge-runtime
   
   # Apply migrations
   supabase db push
   ```

### 3. Deploy to Vercel

1. **Connect to Vercel**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel
   ```

2. **Configure Environment Variables in Vercel**
   - Go to your Vercel project settings
   - Add all environment variables from `.env.local`
   - Ensure `NODE_ENV=production`

## 📁 Project Structure

```
src/
├── lib/
│   ├── supabase/
│   │   ├── client.js          # Browser Supabase client
│   │   ├── server.js          # Server-side Supabase client
│   │   ├── auth.js            # Authentication utilities
│   │   └── provisioning.js    # Tenant provisioning service
│   ├── components/
│   │   └── provisioning/
│   │       └── TenantProvisioningForm.svelte
│   └── utils/
│       └── db.js              # Database utilities
├── routes/
│   ├── api/
│   │   └── provisioning/      # Provisioning API endpoints
│   └── app/                   # Tenant-specific routes
└── supabase/
    ├── migrations/
    │   └── 001_create_multi_tenant_schema.sql
    └── functions/             # Edge Functions
        └── tenant-provisioning/
```

## 🔧 Core Features

### 1. Tenant Provisioning

**Create a new tenant:**
```javascript
import { ProvisioningService } from '$lib/supabase/provisioning.js'

const result = await ProvisioningService.createTenant({
  name: 'Acme Corporation',
  slug: 'acme-corp',
  ownerEmail: 'admin@acme.com',
  ownerPassword: 'securepassword',
  ownerName: 'John Doe',
  plan: 'enterprise'
})
```

**Provision with template:**
```javascript
await ProvisioningService.provisionTenantWithTemplate(
  tenantId, 
  'enterprise'
)
```

### 2. Authentication

**Sign up user:**
```javascript
import { AuthService } from '$lib/supabase/auth.js'

await AuthService.signUp(email, password, {
  fullName: 'John Doe',
  tenantId: 'tenant-uuid'
})
```

**Check tenant access:**
```javascript
const hasAccess = await AuthService.checkTenantAccess(
  userId, 
  tenantId
)
```

### 3. Database Operations

**Tenant-specific queries:**
```javascript
import { TenantDatabase } from '$lib/supabase/server.js'

const tenantDb = new TenantDatabase(tenantId)
const users = await tenantDb.client
  .from('tenant_123.users')
  .select('*')
```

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

## 🎯 API Endpoints

### Tenant Management

- `POST /api/provisioning/create-tenant` - Create new tenant
- `GET /api/provisioning/tenants` - List all tenants
- `GET /api/provisioning/[tenantId]` - Get tenant status
- `PATCH /api/provisioning/[tenantId]` - Update tenant

### Example Usage

```bash
# Create tenant
curl -X POST /api/provisioning/create-tenant \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Acme Corp",
    "slug": "acme-corp",
    "ownerEmail": "admin@acme.com",
    "ownerPassword": "password123",
    "ownerName": "John Doe"
  }'

# Get tenant status
curl /api/provisioning/tenant-uuid

# Suspend tenant
curl -X PATCH /api/provisioning/tenant-uuid \
  -H "Content-Type: application/json" \
  -d '{"action": "suspend", "reason": "Payment overdue"}'
```

## 🗄️ Database Schema

### Core Tables

1. **tenants** - Main tenant information
2. **tenant_users** - User-tenant relationships
3. **organizations** - Tenant organizations
4. **tenant_templates** - Provisioning templates
5. **tenant_events** - Audit log

### Tenant Isolation

Each tenant gets its own schema (`tenant_<uuid>`) with:
- `users` - Tenant-specific users
- `projects` - Tenant projects
- `organizations` - Tenant organizations
- Custom tables based on templates

## 🔒 Security Features

### Row Level Security (RLS)

All tables have RLS policies for:
- Tenant data isolation
- User access control
- Admin operations

### Authentication Flow

1. User signs up/in via Supabase Auth
2. User is associated with tenants via `tenant_users` table
3. All requests validate tenant access
4. Database queries are scoped to tenant schema

## 🎨 UI Components

### TenantProvisioningForm

A complete form component for creating new tenants:

```svelte
<script>
  import TenantProvisioningForm from '$lib/components/provisioning/TenantProvisioningForm.svelte'
</script>

<TenantProvisioningForm 
  on:tenantCreated={(event) => console.log('Tenant created:', event.detail)}
  on:cancel={() => navigate('/dashboard')}
/>
```

## 🚀 Deployment

### Vercel Configuration

The template includes optimized Vercel settings:

```json
{
  "buildCommand": "pnpm turbo build",
  "ignoreCommand": "pnpm dlx turbo-ignore",
  "functions": {
    "src/routes/**/*.js": {
      "maxDuration": 30
    }
  }
}
```

### Environment Variables

**Required for production:**
- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

### Edge Functions Deployment

```bash
# Deploy Edge Functions to Supabase
supabase functions deploy

# Deploy specific function
supabase functions deploy tenant-provisioning
```

## 🔄 Development Workflow

### Local Development

```bash
# Start Supabase
supabase start --exclude edge-runtime

# Start development server
pnpm dev

# Run migrations
supabase db push

# Test Edge Functions locally
supabase functions serve
```

### Testing

```bash
# Run tests
pnpm test

# Check types
pnpm check
```

## 📈 Scaling Considerations

### Performance

- **Connection Pooling**: Optimized for serverless
- **Caching**: Implement Redis for frequently accessed data
- **CDN**: Use Vercel's edge network for static assets
- **Database Functions**: Use PostgreSQL functions for complex queries
- **Edge Functions**: Deploy business logic to edge for global performance

### Database

- **Indexing**: Proper indexes on tenant_id and common queries
- **Partitioning**: Consider table partitioning for large tenants
- **Backup**: Automated backups via Supabase
- **RLS Policies**: Efficient tenant isolation at database level

### Monitoring

- **Logging**: Structured logging for tenant operations
- **Metrics**: Track tenant usage and performance
- **Alerts**: Monitor for failed provisioning attempts
- **Supabase Analytics**: Built-in performance monitoring

## 🛠️ Customization

### Adding New Templates

1. **Create template SQL:**
   ```sql
   INSERT INTO tenant_templates (name, description, sql_schema, seed_data) 
   VALUES ('custom', 'Custom template', 'CREATE TABLE...', '[]');
   ```

2. **Use in provisioning:**
   ```javascript
   await ProvisioningService.provisionTenantWithTemplate(
     tenantId, 
     'custom'
   )
   ```

### Extending Tenant Schema

1. **Add to migration:**
   ```sql
   -- In TenantDatabase.createTenantTables()
   CREATE TABLE IF NOT EXISTS ${schemaName}.custom_table (...)
   ```

2. **Update provisioning service:**
   ```javascript
   // Add to TenantDatabase.createTenantTables()
   await this.createCustomTables(schemaName)
   ```

### Adding Edge Functions

1. **Create function:**
   ```bash
   supabase functions new custom-business-logic
   ```

2. **Implement function:**
   ```typescript
   // supabase/functions/custom-business-logic/index.ts
   import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

   serve(async (req) => {
     // Your business logic here
     return new Response(JSON.stringify({ success: true }), {
       headers: { "Content-Type": "application/json" },
     })
   })
   ```

3. **Deploy function:**
   ```bash
   supabase functions deploy custom-business-logic
   ```

## 🎯 Benefits of Supabase-Only Architecture

1. **Simplified Development**: No traditional backend servers to manage
2. **Production Parity**: Same database engine and features as production
3. **Built-in Security**: Row Level Security and authentication out of the box
4. **Automatic Scaling**: Leverages Supabase infrastructure
5. **Real-time Features**: Built-in subscriptions and live updates
6. **Global Performance**: Edge Functions for worldwide deployment
7. **Comprehensive Tooling**: Studio, CLI, and development tools included
8. **Cost Effective**: Pay only for what you use

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- **Documentation**: [Link to docs]
- **Issues**: [GitHub Issues]
- **Discussions**: [GitHub Discussions]

---

**Built with ❤️ using SvelteKit, Supabase, and Vercel**
