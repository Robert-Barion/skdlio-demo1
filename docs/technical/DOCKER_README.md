# Docker Setup for SKDLIO Vercel App

This project now runs entirely in Docker, including the SvelteKit application and Supabase services.

## Quick Start

### Development Mode (with hot reloading)
```bash
# Start everything in development mode
npm run dev

# Or start in detached mode
npm run dev:build

# View logs
npm run dev:logs

# Stop services
npm run dev:stop
```

### Production Mode
```bash
# Start everything in production mode
npm run dev:prod

# Or start in detached mode
npm run dev:prod:build

# Stop services
npm run dev:prod:stop
```

## Services

The Docker setup includes the following services:

- **app**: SvelteKit application (port 5173)
- **kong**: API Gateway (port 54321)
- **auth**: Supabase Auth (port 9999)
- **rest**: PostgREST API (port 3000)
- **realtime**: Supabase Realtime (port 4000)
- **storage**: Supabase Storage (port 5000)
- **db**: PostgreSQL database (port 5432)
- **studio**: Supabase Studio (port 54323)
- **meta**: Postgres Meta (port 8080)
- **mail**: SMTP server (port 2500)

## URLs

- **Application**: http://localhost:5173
- **Supabase Studio**: http://localhost:54323
- **API Gateway**: http://localhost:54321
- **Database**: localhost:5432

## Environment Variables

The Docker setup uses the following environment variables:

- `VITE_SUPABASE_URL`: http://kong:54321
- `VITE_SUPABASE_ANON_KEY`: Default Supabase anon key
- `NODE_ENV`: development/production

## Database

The PostgreSQL database is initialized with:
- Multi-tenant schema
- Row Level Security (RLS) policies
- Basic user and tenant tables

## Volumes

The following volumes are persisted:
- `./supabase/volumes/db`: PostgreSQL data
- `./supabase/volumes/storage`: File storage
- `./supabase/volumes/api`: Kong configuration

## Development vs Production

### Development Mode (`docker-compose.dev.yml`)
- Uses `Dockerfile.dev`
- Hot reloading enabled
- Source code mounted as volume
- Faster rebuilds

### Production Mode (`docker-compose.yml`)
- Uses `Dockerfile`
- Built application
- Optimized for production
- No source code mounting

## Troubleshooting

### Reset Database
```bash
npm run supabase:reset
```

### View Service Status
```bash
npm run supabase:status
```

### View Logs
```bash
npm run dev:logs
```

### Clean Up
```bash
# Stop and remove containers
docker-compose down

# Stop and remove containers + volumes
docker-compose down -v

# Remove all images
docker-compose down --rmi all
```

## Manual Commands

If you need to run commands manually:

```bash
# Start only Supabase services
docker-compose up -d kong auth rest realtime storage db studio meta mail

# Start only the app
docker-compose up -d app

# Rebuild a specific service
docker-compose build app

# Execute commands in running container
docker-compose exec app pnpm install
docker-compose exec db psql -U postgres
```
