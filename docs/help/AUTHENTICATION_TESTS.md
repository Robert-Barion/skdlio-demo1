# Authentication Test Suite

This document describes the comprehensive test suite for the authentication system in SKDLio.

## 🧪 Test Coverage

### 1. **LoginForm Component Tests** (`src/lib/components/auth/LoginForm.test.ts`)

Tests the client-side login form functionality:

- ✅ **Form Rendering**: Verifies all form elements are present
- ✅ **Loading States**: Tests form disabled state during authentication
- ✅ **Form Validation**: 
  - Required fields validation
  - Email format validation
- ✅ **Authentication Flow**:
  - Successful login with redirect
  - Error handling for various scenarios
- ✅ **User Experience**:
  - Password visibility toggle
  - Forgot password link
  - Toast notifications

### 2. **Server-Side Hook Tests** (`src/hooks.server.test.ts`)

Tests the server-side authentication handling:

- ✅ **Cookie Processing**: 
  - No cookies scenario
  - Empty cookies scenario
  - Multiple cookies scenario
- ✅ **JWT Token Handling**:
  - Valid token processing
  - Expired token rejection
  - Invalid token handling
  - Missing required fields
- ✅ **User Extraction**: 
  - Proper user data extraction from tokens
  - User metadata handling

### 3. **AuthService Tests** (`src/lib/supabase/auth.client.test.ts`)

Tests the authentication service methods:

- ✅ **Sign In**: Success and error scenarios
- ✅ **Sign Up**: User registration with metadata
- ✅ **Sign Out**: Session termination
- ✅ **User Management**:
  - Get current user
  - Get current session
  - Update password
  - Update profile
- ✅ **Password Reset**: Email sending functionality

### 4. **Route Protection Tests** (`src/routes/app/+layout.server.test.ts`)

Tests the protected route functionality:

- ✅ **Access Control**:
  - Authenticated user access
  - Unauthenticated user redirect
  - Multiple route protection
- ✅ **User Data**: 
  - Proper user data passing
  - Metadata handling

## 🚀 Running Tests

### Run All Tests
```bash
npm test
```

### Run Authentication Tests Only
```bash
npm run test:auth
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Specific Test File
```bash
npm test src/lib/components/auth/LoginForm.test.ts
```

## 📊 Test Results

The test suite provides comprehensive coverage of:

- **Client-side authentication flow**
- **Server-side session management**
- **Route protection mechanisms**
- **Error handling scenarios**
- **User experience features**

## 🔧 Test Configuration

### Vitest Configuration (`vitest.config.ts`)
- Uses jsdom environment for DOM testing
- Includes SvelteKit plugin
- Configures global test setup

### Test Setup (`src/test/setup.ts`)
- Mocks SvelteKit modules
- Mocks Supabase client
- Mocks toast notifications
- Configures global test utilities

## 🎯 Test Scenarios

### Authentication Flow
1. **User enters credentials** → Form validation
2. **Authentication request** → Loading state
3. **Success response** → Toast notification + redirect
4. **Error response** → Error toast + form reset

### Route Protection
1. **Authenticated user** → Access granted
2. **Unauthenticated user** → Redirect to login
3. **Expired session** → Redirect to login

### Error Handling
- Invalid credentials
- Email not confirmed
- Too many requests
- Network errors
- Token expiration

## 🛠️ Adding New Tests

### Component Tests
```typescript
import { render, screen, fireEvent } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import YourComponent from './YourComponent.svelte';

describe('YourComponent', () => {
  it('should render correctly', () => {
    render(YourComponent);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });
});
```

### Service Tests
```typescript
import { describe, it, expect, vi } from 'vitest';
import { YourService } from './your-service.js';

vi.mock('./dependencies.js');

describe('YourService', () => {
  it('should handle success case', async () => {
    // Test implementation
  });
});
```

## 📈 Test Metrics

- **Total Test Files**: 4
- **Test Categories**: 
  - Component Tests: 1
  - Service Tests: 1
  - Integration Tests: 2
- **Coverage Areas**: 
  - Client-side authentication
  - Server-side session management
  - Route protection
  - Error handling

## 🔍 Debugging Tests

### Common Issues
1. **Mock not working**: Check import paths in setup.ts
2. **Component not rendering**: Verify jsdom environment
3. **Async test failing**: Use `waitFor` for async operations

### Debug Commands
```bash
# Run tests with verbose output
npm test -- --reporter=verbose

# Run specific test with debug
npm test -- --reporter=verbose src/lib/components/auth/LoginForm.test.ts
```

## 📝 Best Practices

1. **Test Isolation**: Each test should be independent
2. **Mock Dependencies**: Mock external services and APIs
3. **Clear Assertions**: Use descriptive test names and assertions
4. **Error Scenarios**: Test both success and failure cases
5. **User Experience**: Test loading states and error messages

## 🎉 Success Criteria

Tests are considered successful when:
- ✅ All test files pass
- ✅ No console errors or warnings
- ✅ Authentication flow works end-to-end
- ✅ Route protection functions correctly
- ✅ Error handling works as expected
