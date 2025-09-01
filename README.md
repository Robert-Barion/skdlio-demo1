---
name: Multi-Tenant SaaS Template
slug: multi-tenant-saas-sveltekit
description: Comprehensive SvelteKit template for building multi-tenant SaaS applications with Supabase and Vercel.
framework: Svelte
useCase: SaaS Template
css: Tailwind
database: Postgres
deployUrl: https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyour-username%2Fskdlio-vercel-app&project-name=multi-tenant-saas&repository-name=multi-tenant-saas&demo-title=Multi-Tenant%20SaaS%20Template&demo-description=Comprehensive%20SvelteKit%20template%20for%20building%20multi-tenant%20SaaS%20applications%20with%20Supabase%20and%20Vercel.&demo-url=https%3A%2F%2Fyour-demo-url.com%2F&demo-image=https%3A%2F%2Fyour-demo-url.com%2Fopengraph-image.png&products=%5B%7B%22type%22%3A%22integration%22%2C%22group%22%3A%22postgres%22%7D%5D
demoUrl: https://your-demo-url.com/
relatedTemplates:
  - postgres-starter
  - postgres-prisma
  - postgres-kysely
---

# Multi-Tenant SaaS Template

A comprehensive **Vercel + SvelteKit + Supabase** template for building multi-tenant SaaS applications with automated tenant provisioning, authentication, and scalable architecture.

## 🚀 Features

- **Multi-Tenant Architecture** - Schema-per-tenant isolation with shared management
- **Automated Provisioning** - Create tenants with templates and custom configurations
- **Supabase Integration** - Full authentication, database, and real-time features
- **Vercel Deployment** - Optimized for serverless with edge functions
- **TypeScript Support** - Full type safety across the stack
- **UI Components** - Pre-built forms and components using shadcn/ui
- **Security** - Row Level Security (RLS) and tenant isolation

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   SvelteKit     │    │    Supabase     │    │     Vercel      │
│   Frontend      │◄──►│   Database      │◄──►│   Deployment    │
│                 │    │   + Auth        │    │   + Edge        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Tenant UI      │    │ Tenant Schemas  │    │  API Routes     │
│  Components     │    │  + RLS          │    │  + Functions    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### 1. Setup

```bash
# Clone and install
git clone <your-repo-url>
cd skdlio-vercel-app
pnpm install

# Environment setup
cp env.example .env.local
# Edit .env.local with your Supabase credentials
```

### 2. Local Development

```bash
# Start Supabase
supabase start --exclude edge-runtime

# Apply migrations
supabase db push

# Start development server
pnpm dev
```

### 3. Deploy to Vercel

```bash
# Deploy
vercel

# Configure environment variables in Vercel dashboard
```

## 📖 Documentation

- **[Multi-Tenant SaaS Guide](docs/MULTI_TENANT_SAAS_TEMPLATE.md)** - Complete setup and usage guide
- **[Supabase Setup](docs/context/technical/SUPABASE_SETUP.md)** - Local development setup
- **[Business Context](docs/context/business/)** - Business requirements and analysis

## 🔧 Core Components

### Tenant Provisioning

```javascript
import { ProvisioningService } from '$lib/supabase/provisioning.js'

// Create a new tenant
const result = await ProvisioningService.createTenant({
  name: 'Acme Corporation',
  slug: 'acme-corp',
  ownerEmail: 'admin@acme.com',
  ownerPassword: 'securepassword',
  ownerName: 'John Doe',
  plan: 'enterprise'
})
```

### Authentication

```javascript
import { AuthService } from '$lib/supabase/auth.js'

// Sign up with tenant
await AuthService.signUp(email, password, {
  fullName: 'John Doe',
  tenantId: 'tenant-uuid'
})
```

### Database Operations

```javascript
import { TenantDatabase } from '$lib/supabase/server.js'

// Tenant-specific queries
const tenantDb = new TenantDatabase(tenantId)
const users = await tenantDb.client
  .from('tenant_123.users')
  .select('*')
```

## 🎯 API Endpoints

- `POST /api/provisioning/create-tenant` - Create new tenant
- `GET /api/provisioning/tenants` - List all tenants  
- `GET /api/provisioning/[tenantId]` - Get tenant status
- `PATCH /api/provisioning/[tenantId]` - Update tenant

## 🗄️ Database Schema

- **tenants** - Main tenant information
- **tenant_users** - User-tenant relationships
- **organizations** - Tenant organizations
- **tenant_templates** - Provisioning templates
- **tenant_events** - Audit log

Each tenant gets isolated schema: `tenant_<uuid>`

## 🔒 Security

- **Row Level Security (RLS)** - Tenant data isolation
- **Authentication** - Supabase Auth with tenant access control
- **Authorization** - Role-based permissions per tenant
- **API Security** - Validated endpoints with proper error handling

## 🎨 UI Components

Pre-built components for common SaaS patterns:

- `TenantProvisioningForm` - Complete tenant creation form
- Authentication forms (login, signup, password reset)
- Dashboard components
- shadcn/ui integration

## 🚀 Deployment

Optimized for Vercel with:

- Serverless functions with proper timeouts
- Edge network for global performance
- Automatic environment variable management
- Database connection pooling for serverless

## 📈 Scaling

- **Multi-tenant isolation** - Schema-per-tenant for data separation
- **Connection pooling** - Optimized for serverless environments
- **Caching strategies** - Redis-ready architecture
- **Monitoring** - Built-in logging and metrics

## 🛠️ Customization

### Adding Templates

```sql
INSERT INTO tenant_templates (name, description, sql_schema, seed_data) 
VALUES ('custom', 'Custom template', 'CREATE TABLE...', '[]');
```

### Extending Schema

```javascript
// Add to TenantDatabase.createTenantTables()
await this.client.rpc('execute_sql', {
  sql: `CREATE TABLE IF NOT EXISTS ${schemaName}.custom_table (...)`
})
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

---

**Built with ❤️ using SvelteKit, Supabase, and Vercel**

*Perfect for building scalable SaaS applications with automated tenant provisioning*
