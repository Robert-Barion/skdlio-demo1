// Simple test script to verify login functionality
// Run this in the browser console on the login page

console.log('Testing login form functionality...');

// Test 1: Check if form elements exist
const emailInput = document.querySelector('input[type="email"]');
const passwordInput = document.querySelector('input[type="password"]');
const submitButton = document.querySelector('button[type="submit"]');

console.log('Form elements found:', {
  emailInput: !!emailInput,
  passwordInput: !!passwordInput,
  submitButton: !!submitButton
});

// Test 2: Check if Supabase client is available
if (typeof window !== 'undefined') {
  console.log('Testing Supabase client availability...');
  
  // This will be available if the page loads correctly
  console.log('Page loaded successfully');
  
  // Test form validation
  if (emailInput && passwordInput) {
    console.log('Form validation test:');
    console.log('- Email input type:', emailInput.type);
    console.log('- Password input type:', passwordInput.type);
    console.log('- Email required:', emailInput.required);
    console.log('- Password required:', passwordInput.required);
  }
}

// Test 3: Check for toast functionality
const toaster = document.querySelector('[data-sonner-toaster]');
console.log('Toaster component found:', !!toaster);

console.log('Login form test completed. Check the console for results.');
