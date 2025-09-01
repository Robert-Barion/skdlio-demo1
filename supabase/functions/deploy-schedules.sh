#!/bin/bash

# Deploy Schedules Edge Functions
# This script deploys all schedule-related Edge Functions to Supabase

set -e

echo "🚀 Deploying Schedules Edge Functions..."

# Function to deploy a single Edge Function
deploy_function() {
    local function_name=$1
    echo "📦 Deploying $function_name..."
    
    if [ -d "supabase/functions/$function_name" ]; then
        supabase functions deploy $function_name --project-ref $SUPABASE_PROJECT_ID
        echo "✅ $function_name deployed successfully"
    else
        echo "❌ Function directory not found: supabase/functions/$function_name"
        exit 1
    fi
}

# Check if SUPABASE_PROJECT_ID is set
if [ -z "$SUPABASE_PROJECT_ID" ]; then
    echo "❌ Error: SUPABASE_PROJECT_ID environment variable is not set"
    echo "Please set it to your Supabase project ID"
    exit 1
fi

# Deploy all schedule functions
echo "📋 Deploying schedule functions..."

deploy_function "schedules-get-all"
deploy_function "schedules-create"
deploy_function "schedules-update"
deploy_function "schedules-delete"
deploy_function "employee-schedules-assign"
deploy_function "employee-schedules-get"
deploy_function "schedules-industry-templates"

echo "🎉 All schedule functions deployed successfully!"

# Verify deployments
echo "🔍 Verifying deployments..."
supabase functions list --project-ref $SUPABASE_PROJECT_ID | grep schedules

echo "✅ Schedule functions deployment complete!"
