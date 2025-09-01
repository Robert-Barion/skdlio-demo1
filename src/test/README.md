# Testing Guide

This document outlines the testing strategy and structure for the SvelteKit application.

## Test Structure

### Co-located Tests (Recommended)
Tests are placed next to the code they test for better discoverability and maintenance:

```
src/
├── lib/
│   ├── components/
│   │   └── layout/
│   │       ├── Sidebar.svelte
│   │       └── Sidebar.test.ts          # Component tests
│   ├── utils/
│   │   ├── validators.ts
│   │   └── validators.test.ts           # Utility tests
│   └── services/
│       ├── auth.service.ts
│       └── auth.service.test.ts         # Service tests
├── routes/
│   └── api/
│       └── users/
│           ├── +server.ts
│           └── +server.test.ts          # API endpoint tests
└── test/
    ├── setup.ts                         # Global test setup
    ├── utils/                           # Test utilities
    ├── integration/                     # Integration tests
    └── e2e/                             # End-to-end tests
```

### Centralized Tests
Complex integration and E2E tests are kept in a dedicated test directory:

```
src/test/
├── integration/
│   ├── auth-flow.test.ts
│   └── user-management.test.ts
├── e2e/
│   ├── critical-flows.spec.ts
│   └── accessibility.spec.ts
└── utils/
    └── test-helpers.ts
```

## Test Types

### 1. Unit Tests
- **Location**: Co-located with source code
- **Purpose**: Test individual functions, components, or utilities
- **Tools**: Vitest + @testing-library/svelte
- **Example**: `src/lib/utils/validators.test.ts`

### 2. Component Tests
- **Location**: Co-located with components
- **Purpose**: Test component rendering, interactions, and state
- **Tools**: Vitest + @testing-library/svelte
- **Example**: `src/lib/components/layout/Sidebar.test.ts`

### 3. API Endpoint Tests
- **Location**: Co-located with API routes
- **Purpose**: Test server-side logic and responses
- **Tools**: Vitest
- **Example**: `src/routes/api/test-supabase/+server.test.ts`

### 4. Integration Tests
- **Location**: `src/test/integration/`
- **Purpose**: Test interactions between multiple components/services
- **Tools**: Vitest + @testing-library/svelte
- **Example**: `src/test/integration/auth-flow.test.ts`

### 5. E2E Tests
- **Location**: `src/test/e2e/`
- **Purpose**: Test complete user workflows
- **Tools**: Playwright (recommended) or Cypress
- **Example**: `src/test/e2e/critical-flows.spec.ts`

## Running Tests

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

## Test Patterns

### Component Testing
```typescript
import { render, screen, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import MyComponent from './MyComponent.svelte';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(MyComponent);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('should handle user interactions', async () => {
    render(MyComponent);
    const button = screen.getByRole('button');
    await fireEvent.click(button);
    expect(screen.getByText('Clicked!')).toBeInTheDocument();
  });
});
```

### API Endpoint Testing
```typescript
import { describe, it, expect, vi } from 'vitest';
import { GET } from './+server';

describe('GET /api/endpoint', () => {
  it('should return success response', async () => {
    const response = await GET();
    const body = await response.json();
    
    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
  });
});
```

### Store Testing
```typescript
import { describe, it, expect } from 'vitest';
import { createMockStore } from '../test/utils/test-helpers';

describe('Store', () => {
  it('should update value', () => {
    const store = createMockStore(0);
    store.set(1);
    expect(store.get()).toBe(1);
  });
});
```

## Mocking Guidelines

### SvelteKit Modules
Use the provided mock helpers in `src/test/utils/test-helpers.ts`:

```typescript
import { mockSvelteKitModules } from '../test/utils/test-helpers';

beforeEach(() => {
  mockSvelteKitModules();
});
```

### External Services
Mock external services like Supabase:

```typescript
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signInWithPassword: vi.fn(),
      signOut: vi.fn()
    }
  }))
}));
```

### Components
Mock child components when testing parent components:

```typescript
vi.mock('$lib/components/Child.svelte', () => ({
  default: { render: vi.fn() }
}));
```

## Test Data

### Factories
Use test data factories for consistent test data:

```typescript
import { createMockUser } from '../test/utils/test-helpers';

const user = createMockUser({ email: 'test@example.com' });
```

### Fixtures
Store complex test data in fixture files:

```typescript
// src/test/fixtures/users.ts
export const mockUsers = [
  { id: '1', name: 'John' },
  { id: '2', name: 'Jane' }
];
```

## Best Practices

### 1. Test Organization
- Group related tests using `describe` blocks
- Use descriptive test names that explain the behavior
- Keep tests focused and atomic

### 2. Assertions
- Use specific assertions (`toBe`, `toContain`, etc.)
- Test both positive and negative cases
- Include edge cases and error conditions

### 3. Async Testing
- Use `async/await` for asynchronous operations
- Use `waitFor` utility for DOM updates
- Handle promises correctly

### 4. Coverage
- Aim for 70% code coverage minimum
- Focus on critical business logic
- Don't test implementation details

### 5. Performance
- Keep tests fast and focused
- Use mocks for external dependencies
- Avoid testing framework internals

## Common Patterns

### Testing Forms
```typescript
import { fillForm, submitForm } from '../test/utils/test-helpers';

it('should handle form submission', async () => {
  render(LoginForm);
  const form = screen.getByRole('form');
  
  await fillForm(form, {
    email: 'test@example.com',
    password: 'password123'
  });
  
  await submitForm(form);
  expect(screen.getByText('Success')).toBeInTheDocument();
});
```

### Testing Error States
```typescript
it('should handle errors gracefully', async () => {
  vi.mocked(supabase.auth.signInWithPassword).mockRejectedValue(
    new Error('Invalid credentials')
  );
  
  render(LoginForm);
  // ... form submission
  
  expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
});
```

### Testing Loading States
```typescript
it('should show loading state', async () => {
  render(DataTable);
  
  expect(screen.getByText('Loading...')).toBeInTheDocument();
  
  await waitFor(() => {
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });
});
```

## Troubleshooting

### Common Issues

1. **Component not rendering**: Check if all dependencies are mocked
2. **Async operations failing**: Use `waitFor` or proper async/await
3. **Store subscriptions**: Ensure stores are properly mocked
4. **Import errors**: Check path aliases and module resolution

### Debug Tips

- Use `console.log` in tests (muted by default)
- Run tests with `--reporter=verbose` for more details
- Use `vitest --ui` for interactive debugging
- Check test coverage reports for uncovered code

## Continuous Integration

Tests are automatically run in CI/CD pipelines:

- Unit tests run on every commit
- Integration tests run on pull requests
- E2E tests run on staging deployments
- Coverage reports are generated and tracked

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library Svelte](https://testing-library.com/docs/svelte-testing-library/intro/)
- [SvelteKit Testing](https://kit.svelte.dev/docs/testing)
- [Playwright Documentation](https://playwright.dev/)
