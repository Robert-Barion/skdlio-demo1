#!/usr/bin/env node

/**
 * Authentication Test Suite Runner
 * 
 * This script runs all authentication-related tests and provides a comprehensive
 * summary of the test results.
 */

import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🧪 Running Authentication Test Suite...\n');

const testFiles = [
  'src/lib/components/auth/LoginForm.test.ts',
  'src/hooks.server.test.ts',
  'src/lib/supabase/auth.client.test.ts',
  'src/routes/app/+layout.server.test.ts'
];

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

for (const testFile of testFiles) {
  console.log(`📋 Running tests for: ${testFile}`);
  
  try {
    const result = execSync(`npm test ${testFile}`, { 
      encoding: 'utf8',
      cwd: join(__dirname, '..')
    });
    
    console.log('✅ Tests passed\n');
    passedTests++;
  } catch (error) {
    console.log('❌ Tests failed');
    console.log(error.stdout || error.message);
    console.log('');
    failedTests++;
  }
  
  totalTests++;
}

console.log('📊 Test Summary');
console.log('==============');
console.log(`Total test files: ${totalTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);
console.log(`Success rate: ${Math.round((passedTests / totalTests) * 100)}%`);

if (failedTests > 0) {
  console.log('\n❌ Some tests failed. Please review the output above.');
  process.exit(1);
} else {
  console.log('\n🎉 All authentication tests passed!');
  console.log('\n✅ Authentication system is working correctly:');
  console.log('   • Login form validation');
  console.log('   • Authentication flow');
  console.log('   • Error handling');
  console.log('   • Server-side session management');
  console.log('   • Route protection');
}
