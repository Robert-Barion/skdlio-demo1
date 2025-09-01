#!/bin/bash

# Deploy Feature Flag Edge Functions
# This script deploys all feature flag related Edge Functions to Supabase

set -e

echo "🚀 Deploying Feature Flag Edge Functions..."

# Get the project reference from environment or prompt user
PROJECT_REF=${SUPABASE_PROJECT_REF:-}

if [ -z "$PROJECT_REF" ]; then
    echo "Please enter your Supabase project reference:"
    read PROJECT_REF
fi

if [ -z "$PROJECT_REF" ]; then
    echo "❌ No project reference provided. Exiting."
    exit 1
fi

echo "📦 Deploying to project: $PROJECT_REF"

# Deploy feature-flags-get-state
echo "📤 Deploying feature-flags-get-state..."
supabase functions deploy feature-flags-get-state --project-ref $PROJECT_REF

# Deploy feature-flags-check-module
echo "📤 Deploying feature-flags-check-module..."
supabase functions deploy feature-flags-check-module --project-ref $PROJECT_REF

# Deploy feature-flags-update
echo "📤 Deploying feature-flags-update..."
supabase functions deploy feature-flags-update --project-ref $PROJECT_REF

echo "✅ Feature Flag Edge Functions deployed successfully!"
echo ""
echo "📋 Available endpoints:"
echo "  GET  /functions/v1/feature-flags-get-state?tenantId=<id>"
echo "  GET  /functions/v1/feature-flags-check-module?tenantId=<id>&moduleName=<name>"
echo "  POST /functions/v1/feature-flags-update"
echo ""
echo "🔧 Next steps:"
echo "  1. Update ClientFeatureFlagService to use Edge Functions"
echo "  2. Test the new endpoints"
echo "  3. Update documentation"
