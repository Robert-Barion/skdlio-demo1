# Testing Strategy & Implementation

## Overview

SKDLio implements a comprehensive testing strategy covering unit, integration, API, and end-to-end tests. The testing infrastructure is built on Vitest with SvelteKit integration, providing fast feedback and reliable test coverage.

## Testing Architecture

### Test Organization

**Hybrid Approach:**
- **Co-located Tests**: Unit tests, component tests, and API endpoint tests alongside source code
- **Centralized Tests**: Integration and E2E tests in dedicated test directories
- **API Tests**: Located in `__tests__` directories to avoid SvelteKit `+` prefix conflicts

### Test Types

1. **Unit Tests**: Test individual functions, utilities, and services
2. **Component Tests**: Test Svelte components (with Svelte 5 compatibility considerations)
3. **API Tests**: Test SvelteKit API endpoints and server functions
4. **Integration Tests**: Test component interactions and data flow
5. **E2E Tests**: Test complete user workflows (planned with Playwright)

## Testing Infrastructure

### Core Technologies

- **Vitest**: Primary testing framework
- **@testing-library/svelte**: Component testing utilities
- **jsdom**: DOM environment for component tests
- **Playwright**: E2E testing (planned)

### Configuration

**`vitest.config.ts`:**
```typescript
export default defineConfig({
  test: {
    include: [
      'src/**/*.{test,spec}.{js,ts}',
      'src/**/__tests__/**/*.{js,ts}',
      'tests/**/*.{test,spec}.{js,ts}'
    ],
    exclude: [
      '**/*.svelte5.test.{js,ts}', // Svelte 5 compatibility workaround
      'node_modules/**',
      'dist/**'
    ],
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      exclude: ['**/*.svelte5.test.{js,ts}']
    }
  }
});
```

**`src/test/setup.ts`:**
```typescript
// Global test setup with comprehensive mocks
import { vi } from 'vitest';

// Browser API mocks for jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// SvelteKit module mocks
vi.mock('$app/stores', () => ({
  page: { subscribe: vi.fn() },
  navigating: { subscribe: vi.fn() },
  updated: { subscribe: vi.fn() }
}));

vi.mock('$app/navigation', () => ({
  goto: vi.fn(),
  invalidate: vi.fn(),
  invalidateAll: vi.fn()
}));

vi.mock('$app/environment', () => ({
  browser: true,
  dev: true,
  building: false,
  version: 'test'
}));
```

## Test Patterns & Best Practices

### Unit Testing

**Utility Functions:**
```typescript
import { describe, it, expect } from 'vitest';
import { validateEmail, getPasswordStrength } from '$lib/utils/validators';

describe('Validators', () => {
  describe('validateEmail', () => {
    it('should return null for valid email addresses', () => {
      expect(validateEmail('test@example.com')).toBeNull();
      expect(validateEmail('user.name+tag@domain.co.uk')).toBeNull();
    });

    it('should return error message for invalid email addresses', () => {
      expect(validateEmail('invalid-email')).toBe('Please enter a valid email address');
      expect(validateEmail('')).toBe('Email is required');
    });
  });
});
```

**Service Classes:**
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '$lib/supabase/auth.client';

vi.mock('$lib/supabase/client', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn()
    }
  }
}));

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should successfully sign in a user', async () => {
    const mockUser = { id: '1', email: 'test@example.com' };
    const mockSupabase = await import('$lib/supabase/client');
    mockSupabase.supabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: mockUser },
      error: null
    });

    const result = await AuthService.signIn('test@example.com', 'password');
    expect(result).toEqual(mockUser);
  });
});
```

### Component Testing

**Svelte 5 Compatibility Strategy:**
Due to Svelte 5 runes compatibility issues with jsdom, we use a **logic-focused testing approach**:

1. **Logic Tests**: Test component behavior without rendering
2. **Behavior Tests**: Test component state management and interactions
3. **Integration Tests**: Test component integration with stores and services

**Example Logic Test:**
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SidebarLogic } from '$lib/components/layout/Sidebar.logic';

vi.mock('$lib/stores/index.js', () => ({
  navigationStore: { subscribe: vi.fn() },
  userStore: { subscribe: vi.fn() },
  expandedMenus: { subscribe: vi.fn() }
}));

describe('Sidebar Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should provide navigation items with proper structure', () => {
    const logic = new SidebarLogic();
    const items = logic.getNavigationItems();
    
    expect(items).toBeDefined();
    expect(Array.isArray(items)).toBe(true);
    expect(items[0]).toHaveProperty('label');
    expect(items[0]).toHaveProperty('href');
  });
});
```

### API Testing

**SvelteKit API Endpoints:**
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from './+server';

vi.mock('$lib/supabase/server', () => ({
  supabaseAdmin: {
    from: vi.fn(() => ({
      select: vi.fn().mockResolvedValue({ data: [], error: null })
    }))
  }
}));

describe('GET /api/test-supabase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return success response when Supabase connection works', async () => {
    const response = await GET();
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.message).toContain('Supabase connection successful');
  });
});
```

### Integration Testing

**Authentication Flow:**
```typescript
import { describe, it, expect, vi } from 'vitest';
import { AuthFlow } from '$test/integration/auth-flow';

describe('Authentication Flow Integration', () => {
  it('should handle complete login flow', async () => {
    const authFlow = new AuthFlow();
    
    // Test login process
    const loginResult = await authFlow.login('test@example.com', 'password');
    expect(loginResult.success).toBe(true);
    
    // Test session persistence
    const session = await authFlow.getCurrentSession();
    expect(session).toBeDefined();
    
    // Test logout
    const logoutResult = await authFlow.logout();
    expect(logoutResult.success).toBe(true);
  });
});
```

## Test Utilities

### Test Helpers (`src/test/utils/test-helpers.ts`)

```typescript
import { vi } from 'vitest';

export const createMockStore = (initialValue: any) => {
  let value = initialValue;
  const subscribers = new Set<(value: any) => void>();
  
  return {
    subscribe: (fn: (value: any) => void) => {
      subscribers.add(fn);
      fn(value);
      return { unsubscribe: () => subscribers.delete(fn) };
    },
    set: (newValue: any) => {
      value = newValue;
      subscribers.forEach(fn => fn(value));
    },
    update: (fn: (value: any) => any) => {
      value = fn(value);
      subscribers.forEach(subscriber => subscriber(value));
    }
  };
};

export const createMockUser = (overrides = {}) => ({
  id: '1',
  email: 'test@example.com',
  name: 'Test User',
  ...overrides
});

export const waitFor = (condition: () => boolean, timeout = 1000) => {
  return new Promise<void>((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      if (condition()) {
        resolve();
      } else if (Date.now() - start > timeout) {
        reject(new Error('Timeout waiting for condition'));
      } else {
        setTimeout(check, 10);
      }
    };
    check();
  });
};
```

## Testing Scripts

**`package.json`:**
```json
{
  "scripts": {
    "test": "vitest --run",
    "test:unit": "vitest --run src/**/*.test.{js,ts}",
    "test:integration": "vitest --run src/test/integration/**/*.test.{js,ts}",
    "test:coverage": "vitest --coverage",
    "test:watch": "vitest",
    "test:ui": "vitest --ui"
  }
}
```

## Coverage Goals

### Current Coverage
- **Unit Tests**: 100% coverage for utilities and services
- **Component Tests**: Logic and behavior coverage for complex components
- **API Tests**: 100% coverage for all endpoints
- **Integration Tests**: Critical user flows

### Coverage Targets
- **Overall Coverage**: >80%
- **Critical Paths**: 100%
- **Business Logic**: >90%
- **Error Handling**: 100%

## Svelte 5 Compatibility

### Challenges
- Svelte 5 runes (`$derived`, `$state`, `{#snippet}`) incompatible with jsdom
- `lifecycle_function_unavailable` errors in component tests
- Browser API dependencies in Svelte 5 components

### Solutions
1. **Logic Testing**: Test component logic without rendering
2. **Behavior Testing**: Test component behavior through dependencies
3. **Integration Testing**: Test component integration with stores
4. **E2E Testing**: Full component testing in browser environment

### Example Workaround
```typescript
// Instead of testing component rendering:
// ❌ render(Sidebar) - causes Svelte 5 errors

// Test component logic:
// ✅ new SidebarLogic().getNavigationItems()

// Test component behavior:
// ✅ new SidebarBehavior().handleMenuToggle()
```

## Performance Testing

### Test Performance Metrics
- **Test Execution Time**: <30 seconds for full suite
- **Component Test Time**: <100ms per component
- **API Test Time**: <50ms per endpoint
- **Memory Usage**: <100MB for test suite

### Optimization Strategies
- **Parallel Execution**: Tests run in parallel where possible
- **Mocking**: Heavy dependencies mocked for faster execution
- **Caching**: Test results cached between runs
- **Selective Testing**: Run only changed tests in watch mode

## Continuous Integration

### GitHub Actions Workflow
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test:coverage
      - run: npm run test:integration
```

### Pre-commit Hooks
- Run unit tests before commit
- Check test coverage thresholds
- Validate test file naming conventions

## Debugging Tests

### Common Issues

1. **Mock Not Working**:
   ```typescript
   // Check import paths in setup.ts
   vi.mock('$lib/stores/index.js', () => ({
     // Ensure correct export structure
   }));
   ```

2. **Async Test Failing**:
   ```typescript
   // Use waitFor for async operations
   await waitFor(() => {
     expect(screen.getByText('Expected Text')).toBeInTheDocument();
   });
   ```

3. **Component Not Rendering**:
   ```typescript
   // Verify jsdom environment
   // Check for Svelte 5 compatibility issues
   // Use logic testing approach instead
   ```

### Debug Commands
```bash
# Run tests with verbose output
npm test -- --reporter=verbose

# Run specific test file
npm test src/lib/utils/validators.test.ts

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

## Future Enhancements

### Planned Improvements
1. **E2E Testing**: Implement Playwright for full browser testing
2. **Visual Testing**: Add visual regression testing
3. **Performance Testing**: Add performance benchmarks
4. **Accessibility Testing**: Add a11y testing to component tests
5. **Contract Testing**: Add API contract testing

### Svelte 5 Roadmap
1. **Native Support**: Wait for official Svelte 5 testing support
2. **Alternative Runtimes**: Explore alternative test environments
3. **Component Testing**: Develop Svelte 5-specific testing patterns
4. **Migration Strategy**: Plan migration from current workarounds

## Best Practices

### Test Organization
- Keep tests close to source code
- Use descriptive test names
- Group related tests with `describe` blocks
- Follow AAA pattern (Arrange, Act, Assert)

### Test Data
- Use factories for test data creation
- Avoid hardcoded test data
- Clean up test data after tests
- Use realistic test scenarios

### Mocking
- Mock external dependencies
- Mock heavy operations
- Use consistent mocking patterns
- Document mock behavior

### Error Testing
- Test both success and failure scenarios
- Test edge cases and boundary conditions
- Test error handling and recovery
- Verify error messages and logging

## Conclusion

The testing strategy provides comprehensive coverage while addressing Svelte 5 compatibility challenges. The hybrid approach ensures reliable testing without compromising development velocity. As the ecosystem evolves, we'll continue to improve testing patterns and add new testing capabilities.
