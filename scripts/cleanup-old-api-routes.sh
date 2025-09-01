#!/bin/bash

# Cleanup Old SvelteKit API Routes Script
# This script removes old API routes after successful Edge Function migration

set -e

echo "🧹 Starting cleanup of old SvelteKit API routes..."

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

# Check if we're in the project root
if [ ! -f "package.json" ]; then
    print_error "Not in project root directory. Please run this from the project root."
    exit 1
fi

# Function to backup a file before deletion
backup_file() {
    local file_path=$1
    local backup_path="${file_path}.backup.$(date +%Y%m%d_%H%M%S)"
    
    if [ -f "$file_path" ]; then
        cp "$file_path" "$backup_path"
        print_status "Backed up $file_path to $backup_path"
        return 0
    else
        print_warning "File $file_path not found, skipping backup"
        return 1
    fi
}

# Function to remove a file with backup
remove_file() {
    local file_path=$1
    local description=$2
    
    if [ -f "$file_path" ]; then
        print_status "Removing $description: $file_path"
        if backup_file "$file_path"; then
            rm "$file_path"
            print_success "Removed $file_path"
        else
            rm "$file_path"
            print_success "Removed $file_path (no backup needed)"
        fi
    else
        print_warning "$description not found: $file_path"
    fi
}

# Function to remove a directory with backup
remove_directory() {
    local dir_path=$1
    local description=$2
    
    if [ -d "$dir_path" ]; then
        print_status "Removing $description: $dir_path"
        local backup_path="${dir_path}.backup.$(date +%Y%m%d_%H%M%S)"
        cp -r "$dir_path" "$backup_path"
        print_status "Backed up $dir_path to $backup_path"
        rm -rf "$dir_path"
        print_success "Removed $dir_path"
    else
        print_warning "$description not found: $dir_path"
    fi
}

# List of old SvelteKit API routes to remove
OLD_API_ROUTES=(
    "src/routes/api/feature-flags/[tenantId]/+server.ts"
    "src/routes/api/modules/+server.ts"
)

# List of old test files to remove
OLD_TEST_FILES=(
    "src/test-feature-flags.js"
    "tests/test-auth.js"
    "tests/test-login.js"
)

# List of old test pages to remove
OLD_TEST_PAGES=(
    "src/routes/test-feature-flags/+page.svelte"
    "src/routes/test-feature-flags-service/+page.svelte"
    "src/routes/test-rbac-integration/+page.svelte"
)

# List of old directories to remove
OLD_DIRECTORIES=(
    "src/routes/test-feature-flags"
    "src/routes/test-feature-flags-service"
    "src/routes/test-rbac-integration"
)

print_status "Starting cleanup process..."

# Remove old API routes
print_status "Removing old SvelteKit API routes..."
for route in "${OLD_API_ROUTES[@]}"; do
    remove_file "$route" "old API route"
done

# Remove old test files
print_status "Removing old test files..."
for test_file in "${OLD_TEST_FILES[@]}"; do
    remove_file "$test_file" "old test file"
done

# Remove old test pages
print_status "Removing old test pages..."
for test_page in "${OLD_TEST_PAGES[@]}"; do
    remove_file "$test_page" "old test page"
done

# Remove old directories
print_status "Removing old test directories..."
for directory in "${OLD_DIRECTORIES[@]}"; do
    remove_directory "$directory" "old test directory"
done

# Update package.json scripts if needed
print_status "Checking package.json for old scripts..."
if [ -f "package.json" ]; then
    # Remove old test scripts if they exist
    if grep -q '"test:auth"' package.json; then
        print_status "Removing old test:auth script from package.json"
        # This would require more complex JSON manipulation
        print_warning "Please manually remove 'test:auth' script from package.json"
    fi
    
    if grep -q '"test:login"' package.json; then
        print_status "Removing old test:login script from package.json"
        print_warning "Please manually remove 'test:login' script from package.json"
    fi
fi

# Clean up any empty directories
print_status "Cleaning up empty directories..."
find src/routes -type d -empty -delete 2>/dev/null || true
find src -type d -empty -delete 2>/dev/null || true

# Update imports in remaining files
print_status "Checking for references to removed files..."
if grep -r "test-feature-flags" src/ 2>/dev/null; then
    print_warning "Found references to removed test files. Please update imports manually."
fi

if grep -r "test-rbac-integration" src/ 2>/dev/null; then
    print_warning "Found references to removed RBAC test files. Please update imports manually."
fi

# Summary
echo ""
echo "📊 Cleanup Summary:"
echo "==================="
print_success "Old SvelteKit API routes removed"
print_success "Old test files removed"
print_success "Old test pages removed"
print_success "Empty directories cleaned up"

echo ""
echo "📝 Next Steps:"
echo "=============="
echo "1. Verify the application still builds correctly"
echo "2. Run tests to ensure nothing is broken"
echo "3. Update any remaining imports or references"
echo "4. Commit the changes to version control"
echo "5. Update documentation to reflect the new architecture"

echo ""
print_status "Cleanup completed at $(date)"

# Create a summary file
cat > cleanup-summary-$(date +%Y%m%d_%H%M%S).txt << EOF
Feature Flag API Cleanup Summary
================================

Date: $(date)
User: $(whoami)

Files Removed:
$(for route in "${OLD_API_ROUTES[@]}"; do echo "- $route"; done)

Test Files Removed:
$(for test_file in "${OLD_TEST_FILES[@]}"; do echo "- $test_file"; done)

Test Pages Removed:
$(for test_page in "${OLD_TEST_PAGES[@]}"; do echo "- $test_page"; done)

Directories Removed:
$(for directory in "${OLD_DIRECTORIES[@]}"; do echo "- $directory"; done)

Backup files created with .backup.YYYYMMDD_HHMMSS extension

Next Steps:
1. Verify application builds correctly
2. Run tests to ensure functionality
3. Update any remaining references
4. Commit changes to version control
5. Update documentation

EOF

print_success "Cleanup summary saved to cleanup-summary-$(date +%Y%m%d_%H%M%S).txt"
