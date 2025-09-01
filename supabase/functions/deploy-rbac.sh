#!/bin/bash

# Deploy RBAC Edge Functions
# This script deploys all RBAC-related Edge Functions to Supabase

echo "🚀 Deploying RBAC Edge Functions..."

# Deploy each function
echo "📦 Deploying rbac-get-user-access..."
supabase functions deploy rbac-get-user-access --project-ref $SUPABASE_PROJECT_REF

echo "📦 Deploying rbac-assign-role..."
supabase functions deploy rbac-assign-role --project-ref $SUPABASE_PROJECT_REF

echo "📦 Deploying rbac-check-permission..."
supabase functions deploy rbac-check-permission --project-ref $SUPABASE_PROJECT_REF

echo "✅ RBAC Edge Functions deployed successfully!"

# List deployed functions
echo "📋 Deployed functions:"
supabase functions list --project-ref $SUPABASE_PROJECT_REF
