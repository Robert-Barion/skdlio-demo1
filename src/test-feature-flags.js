// Simple test script for ClientFeatureFlagService
// Run with: node src/test-feature-flags.js

import { ClientFeatureFlagService } from './lib/api/feature-flags/ClientFeatureFlagService.js';

async function testFeatureFlags() {
  console.log('🧪 Testing ClientFeatureFlagService...');
  
  try {
    // Create service instance (no tenant ID needed - will auto-detect)
    const service = new ClientFeatureFlagService();
    
    console.log('✅ Service created successfully');
    
    // Test auto-detection of tenant ID
    const tenantId = await service.autoDetectTenantId();
    console.log('🔍 Auto-detected tenant ID:', tenantId);
    
    // Test feature flag check
    const isEnabled = await service.isFeatureEnabled('people');
    console.log('📊 Feature "people" enabled:', isEnabled);
    
    // Test getting feature state
    const featureState = await service.getTenantFeatureState();
    console.log('📋 Feature state:', featureState);
    
    console.log('✅ All tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testFeatureFlags();
