# Local Supabase Setup

## ✅ Current Status
Your application is now running with a local Supabase database that mirrors the production environment!

## 🚀 What's Running

### Local Supabase Services
- **Database**: PostgreSQL running on port 54322
- **API**: REST API running on port 54321
- **Studio**: Web interface running on port 54323
- **Storage**: S3-compatible storage on port 54321
- **Auth**: GoTrue authentication service

### Application
- **Frontend**: SvelteKit app running on http://localhost:5173
- **Database**: Connected to local Supabase PostgreSQL
- **Data**: 3 sample user profiles loaded

## 🔧 Configuration

### Environment Variables
Your `.env.local` file contains:
```
POSTGRES_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
```

### Database Connection
- **Host**: 127.0.0.1
- **Port**: 54322
- **Database**: postgres
- **Username**: postgres
- **Password**: postgres
- **SSL**: Disabled (for local development)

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

## 🎯 Benefits of Local Supabase

1. **Production Parity**: Same database engine and features as production
2. **Full Stack**: Includes auth, storage, and real-time features
3. **Offline Development**: No internet required for database operations
4. **Data Isolation**: Separate from production data
5. **Fast Iteration**: No network latency for database queries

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
