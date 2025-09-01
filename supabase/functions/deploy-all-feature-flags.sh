#!/bin/bash

# Feature Flags Edge Functions Deployment Script
# This script deploys all feature flag related Edge Functions to Supabase

set -e

echo "🚀 Starting Feature Flags Edge Functions Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    print_error "Supabase CLI is not installed. Please install it first."
    exit 1
fi

# Check if we're in a Supabase project
if [ ! -f "supabase/config.toml" ]; then
    print_error "Not in a Supabase project directory. Please run this from the project root."
    exit 1
fi

# Function to deploy a single Edge Function
deploy_function() {
    local function_name=$1
    local function_path="supabase/functions/$function_name"
    
    if [ ! -d "$function_path" ]; then
        print_warning "Function $function_name not found at $function_path, skipping..."
        return 1
    fi
    
    print_status "Deploying $function_name..."
    
    if supabase functions deploy "$function_name" --no-verify-jwt; then
        print_success "$function_name deployed successfully"
        return 0
    else
        print_error "Failed to deploy $function_name"
        return 1
    fi
}

# Function to test a deployed Edge Function
test_function() {
    local function_name=$1
    local test_url="https://$(supabase status --output json | jq -r '.api.url')/functions/v1/$function_name"
    
    print_status "Testing $function_name at $test_url..."
    
    # Test with a simple health check
    if curl -s -f "$test_url" > /dev/null 2>&1; then
        print_success "$function_name is responding"
        return 0
    else
        print_warning "$function_name is not responding (this might be expected for functions that require authentication)"
        return 1
    fi
}

# List of feature flag Edge Functions to deploy
FEATURE_FLAG_FUNCTIONS=(
    "feature-flags-get-state"
    "feature-flags-check-module"
    "feature-flags-update"
)

# Deploy all feature flag functions
print_status "Deploying ${#FEATURE_FLAG_FUNCTIONS[@]} feature flag Edge Functions..."

deployed_count=0
failed_count=0

for function in "${FEATURE_FLAG_FUNCTIONS[@]}"; do
    if deploy_function "$function"; then
        ((deployed_count++))
        
        # Test the deployed function
        test_function "$function"
    else
        ((failed_count++))
    fi
done

# Summary
echo ""
echo "📊 Deployment Summary:"
echo "======================"
print_success "Successfully deployed: $deployed_count functions"
if [ $failed_count -gt 0 ]; then
    print_error "Failed to deploy: $failed_count functions"
fi

# Check if all functions were deployed successfully
if [ $failed_count -eq 0 ]; then
    print_success "All feature flag Edge Functions deployed successfully! 🎉"
    
    echo ""
    echo "🔗 Function URLs:"
    echo "================="
    local api_url=$(supabase status --output json | jq -r '.api.url')
    for function in "${FEATURE_FLAG_FUNCTIONS[@]}"; do
        echo "  $function: https://$api_url/functions/v1/$function"
    done
    
    echo ""
    echo "📝 Next Steps:"
    echo "=============="
    echo "1. Test the functions with proper authentication"
    echo "2. Update your application to use the new Edge Functions"
    echo "3. Monitor function performance and logs"
    echo "4. Set up alerts for function failures"
    
else
    print_error "Some functions failed to deploy. Please check the errors above."
    exit 1
fi

echo ""
print_status "Deployment completed at $(date)"
