# Local Supabase Setup

## ✅ Current Status
Your application is now running with a local Supabase database that mirrors the production environment! The application is built exclusively using Supabase services - no traditional backend servers or frameworks.

## 🚀 What's Running

### Local Supabase Services
- **Database**: PostgreSQL running on port 54322
- **API**: REST API running on port 54321
- **Studio**: Web interface running on port 54323
- **Storage**: S3-compatible storage on port 54321
- **Auth**: GoTrue authentication service
- **Edge Functions**: Serverless functions (when deployed)

### Application Architecture
- **Frontend**: SvelteKit app running on http://localhost:5173
- **Database**: Connected to local Supabase PostgreSQL
- **Backend Logic**: Supabase Database Functions and Edge Functions
- **Data**: 3 sample user profiles loaded

## 🔧 Configuration

### Environment Variables
Your `.env.local` file contains:
```
POSTGRES_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
PUBLIC_SUPABASE_URL="http://127.0.0.1:54321"
PUBLIC_SUPABASE_ANON_KEY="your-local-anon-key"
```

### Database Connection
- **Host**: 127.0.0.1
- **Port**: 54322
- **Database**: postgres
- **Username**: postgres
- **Password**: postgres
- **SSL**: Disabled (for local development)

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

## 🛠️ Management Commands

### Start Supabase Services
```bash
supabase start --exclude edge-runtime
```

### Stop Supabase Services
```bash
supabase stop
```

### View Supabase Status
```bash
supabase status
```

### Access Supabase Studio
Open http://127.0.0.1:54323 in your browser

### Connect to Database Directly
```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres"
```

### Edge Functions (Production)
```bash
# Deploy Edge Functions to production
supabase functions deploy

# Serve Edge Functions locally
supabase functions serve
```

## 📊 Database Schema

### Profiles Table
```sql
CREATE TABLE profiles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  image VARCHAR(255),
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Sample Data
- Guillermo Rauch (rauchg@vercel.com)
- Lee Robinson (lee@vercel.com)
- Steven Tey (stey@vercel.com)

## 🔄 Production Deployment

When deploying to production, update your environment variables:

1. **Vercel**: Set `POSTGRES_URL` to your production Supabase database URL
2. **SSL**: Change database connection to `ssl: 'require'` for production
3. **Environment**: Use production Supabase project credentials
4. **Edge Functions**: Deploy to Supabase Edge Functions platform

## 🎯 Benefits of Supabase-Only Architecture

1. **Production Parity**: Same database engine and features as production
2. **Full Stack**: Includes auth, storage, real-time features, and Edge Functions
3. **Offline Development**: No internet required for database operations
4. **Data Isolation**: Separate from production data
5. **Fast Iteration**: No network latency for database queries
6. **Simplified Architecture**: No traditional backend servers to manage
7. **Built-in Security**: Row Level Security and authentication out of the box
8. **Scalability**: Automatic scaling with Supabase infrastructure

## 🚨 Troubleshooting

### If Supabase won't start:
```bash
supabase stop
docker system prune -f
supabase start --exclude edge-runtime
```

### If database connection fails:
1. Check if Supabase is running: `supabase status`
2. Verify port 54322 is available
3. Check `.env.local` configuration

### If SSL errors occur:
- Local development uses `ssl: false`
- Production should use `ssl: 'require'`

### If Edge Functions fail:
- Ensure you're using the correct Supabase project
- Check function logs in Supabase Studio
- Verify environment variables are set correctly

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Edge Functions Guide](https://supabase.com/docs/guides/functions)
- [Database Functions](https://supabase.com/docs/guides/database/functions)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
