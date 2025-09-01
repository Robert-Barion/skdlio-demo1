# Testing Guide for Developers

This guide helps you write, run, and maintain tests for the SKDLio project. Whether you're new to testing or an experienced developer, you'll find practical examples and best practices here.

## Quick Start

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (recommended for development)
npm run test:watch

# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration

# Run tests with coverage report
npm run test:coverage

# Run tests with UI (visual interface)
npm run test:ui
```

### Test File Naming

- **Unit tests**: `filename.test.ts` (next to source file)
- **API tests**: `__tests__/filename.spec.ts` (in `__tests__` folder)
- **Integration tests**: `src/test/integration/filename.test.ts`

## Writing Your First Test

### Testing a Utility Function

Let's say you have a utility function in `src/lib/utils/calculator.ts`:

```typescript
export function add(a: number, b: number): number {
  return a + b;
}

export function divide(a: number, b: number): number {
  if (b === 0) {
    throw new Error('Cannot divide by zero');
  }
  return a / b;
}
```

Create a test file `src/lib/utils/calculator.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { add, divide } from './calculator';

describe('Calculator', () => {
  describe('add', () => {
    it('should add two positive numbers', () => {
      expect(add(2, 3)).toBe(5);
    });

    it('should handle negative numbers', () => {
      expect(add(-1, 5)).toBe(4);
    });

    it('should handle zero', () => {
      expect(add(0, 7)).toBe(7);
    });
  });

  describe('divide', () => {
    it('should divide two numbers', () => {
      expect(divide(10, 2)).toBe(5);
    });

    it('should throw error when dividing by zero', () => {
      expect(() => divide(10, 0)).toThrow('Cannot divide by zero');
    });
  });
});
```

### Testing a Service Class

For a service class like `src/lib/services/UserService.ts`:

```typescript
export class UserService {
  async getUser(id: string) {
    // API call logic
  }

  async createUser(userData: any) {
    // Create user logic
  }
}
```

Create `src/lib/services/UserService.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UserService } from './UserService';

// Mock external dependencies
vi.mock('$lib/supabase/client', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(),
      insert: vi.fn()
    }))
  }
}));

describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    vi.clearAllMocks();
    userService = new UserService();
  });

  it('should get user by id', async () => {
    const mockUser = { id: '1', name: 'John Doe' };
    const mockSupabase = await import('$lib/supabase/client');
    
    mockSupabase.supabase.from.mockReturnValue({
      select: vi.fn().mockResolvedValue({ data: mockUser, error: null })
    });

    const result = await userService.getUser('1');
    expect(result).toEqual(mockUser);
  });
});
```

## Testing Svelte Components

Due to Svelte 5 compatibility issues, we use a **logic-focused testing approach** instead of rendering components directly.

### Testing Component Logic

Instead of testing component rendering, test the component's logic:

```typescript
// src/lib/components/UserProfile/UserProfile.logic.ts
export class UserProfileLogic {
  constructor(private userStore: any) {}

  getUserDisplayName(user: any): string {
    if (!user) return 'Guest';
    return user.displayName || user.email || 'Unknown User';
  }

  canEditProfile(user: any): boolean {
    return user && user.permissions?.includes('edit_profile');
  }
}
```

Test file `src/lib/components/UserProfile/UserProfile.logic.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { UserProfileLogic } from './UserProfile.logic';

describe('UserProfileLogic', () => {
  let logic: UserProfileLogic;
  let mockUserStore: any;

  beforeEach(() => {
    mockUserStore = { subscribe: vi.fn() };
    logic = new UserProfileLogic(mockUserStore);
  });

  describe('getUserDisplayName', () => {
    it('should return display name when available', () => {
      const user = { displayName: 'John Doe', email: 'john@example.com' };
      expect(logic.getUserDisplayName(user)).toBe('John Doe');
    });

    it('should fallback to email when no display name', () => {
      const user = { email: 'john@example.com' };
      expect(logic.getUserDisplayName(user)).toBe('john@example.com');
    });

    it('should return Guest for null user', () => {
      expect(logic.getUserDisplayName(null)).toBe('Guest');
    });
  });

  describe('canEditProfile', () => {
    it('should return true for user with edit permission', () => {
      const user = { permissions: ['edit_profile'] };
      expect(logic.canEditProfile(user)).toBe(true);
    });

    it('should return false for user without permission', () => {
      const user = { permissions: ['view_profile'] };
      expect(logic.canEditProfile(user)).toBe(false);
    });
  });
});
```

## Testing API Endpoints

### Testing SvelteKit API Routes

For an API endpoint `src/routes/api/users/+server.ts`:

```typescript
import { json } from '@sveltejs/kit';
import { supabaseAdmin } from '$lib/supabase/server';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('*');

    if (error) throw error;

    return json({ success: true, data });
  } catch (error) {
    return json({ success: false, error: error.message }, { status: 500 });
  }
}
```

Create test file `src/routes/api/users/__tests__/server.spec.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '../+server';

// Mock Supabase
vi.mock('$lib/supabase/server', () => ({
  supabaseAdmin: {
    from: vi.fn(() => ({
      select: vi.fn()
    }))
  }
}));

describe('GET /api/users', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return users when successful', async () => {
    const mockUsers = [{ id: '1', name: 'John' }];
    const mockSupabase = await import('$lib/supabase/server');
    
    mockSupabase.supabaseAdmin.from.mockReturnValue({
      select: vi.fn().mockResolvedValue({ data: mockUsers, error: null })
    });

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toEqual(mockUsers);
  });

  it('should handle database errors', async () => {
    const mockSupabase = await import('$lib/supabase/server');
    
    mockSupabase.supabaseAdmin.from.mockReturnValue({
      select: vi.fn().mockResolvedValue({ 
        data: null, 
        error: { message: 'Database error' } 
      })
    });

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Database error');
  });
});
```

## Testing Integration Flows

### Testing Authentication Flow

Create `src/test/integration/auth-flow.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { AuthService } from '$lib/supabase/auth.client';

vi.mock('$lib/supabase/client');

describe('Authentication Flow Integration', () => {
  it('should handle complete login flow', async () => {
    // Test login
    const loginResult = await AuthService.signIn('test@example.com', 'password');
    expect(loginResult).toBeDefined();

    // Test session persistence
    const session = await AuthService.getCurrentSession();
    expect(session).toBeDefined();

    // Test logout
    const logoutResult = await AuthService.signOut();
    expect(logoutResult).toBeDefined();
  });

  it('should handle authentication errors gracefully', async () => {
    try {
      await AuthService.signIn('invalid@example.com', 'wrongpassword');
    } catch (error) {
      expect(error.message).toContain('Invalid login credentials');
    }
  });
});
```

## Using Test Utilities

### Creating Mock Data

Use the test helpers in `src/test/utils/test-helpers.ts`:

```typescript
import { createMockUser, createMockStore } from '$test/utils/test-helpers';

describe('User Component', () => {
  it('should display user information', () => {
    const mockUser = createMockUser({
      name: 'John Doe',
      email: 'john@example.com'
    });

    const mockStore = createMockStore(mockUser);
    
    // Test with mock data
    expect(mockUser.name).toBe('John Doe');
    expect(mockUser.email).toBe('john@example.com');
  });
});
```

### Waiting for Async Operations

```typescript
import { waitFor } from '$test/utils/test-helpers';

it('should update after async operation', async () => {
  // Trigger async operation
  component.triggerAsyncAction();

  // Wait for condition to be met
  await waitFor(() => {
    return component.isLoading === false;
  });

  expect(component.data).toBeDefined();
});
```

## Common Testing Patterns

### Testing Error Handling

```typescript
it('should handle network errors', async () => {
  // Mock network failure
  vi.spyOn(global, 'fetch').mockRejectedValue(new Error('Network error'));

  try {
    await service.fetchData();
  } catch (error) {
    expect(error.message).toBe('Network error');
  }
});
```

### Testing Loading States

```typescript
it('should show loading state during API call', async () => {
  const service = new DataService();
  
  // Start async operation
  const promise = service.fetchData();
  
  // Check loading state
  expect(service.isLoading).toBe(true);
  
  // Wait for completion
  await promise;
  
  // Check final state
  expect(service.isLoading).toBe(false);
});
```

### Testing Form Validation

```typescript
it('should validate required fields', () => {
  const form = new UserForm();
  
  // Test empty form
  const emptyResult = form.validate();
  expect(emptyResult.isValid).toBe(false);
  expect(emptyResult.errors.email).toBe('Email is required');
  
  // Test valid form
  form.setData({ email: 'test@example.com', name: 'John' });
  const validResult = form.validate();
  expect(validResult.isValid).toBe(true);
});
```

## Debugging Tests

### Common Issues and Solutions

**1. Mock not working:**
```typescript
// ❌ Wrong - mock after import
import { MyService } from './MyService';
vi.mock('./MyService'); // Too late!

// ✅ Correct - mock before import
vi.mock('./MyService');
import { MyService } from './MyService';
```

**2. Async test failing:**
```typescript
// ❌ Wrong - no await
it('should handle async', () => {
  const result = service.asyncMethod();
  expect(result).toBeDefined(); // result is a Promise!
});

// ✅ Correct - use await
it('should handle async', async () => {
  const result = await service.asyncMethod();
  expect(result).toBeDefined();
});
```

**3. Component test not working:**
```typescript
// ❌ Wrong - trying to render Svelte 5 component
render(Sidebar); // Causes lifecycle_function_unavailable error

// ✅ Correct - test component logic
const logic = new SidebarLogic();
const items = logic.getNavigationItems();
expect(items).toBeDefined();
```

### Debug Commands

```bash
# Run specific test with verbose output
npm test -- --reporter=verbose src/lib/utils/calculator.test.ts

# Run tests in watch mode with UI
npm run test:ui

# Run tests with coverage for specific file
npm run test:coverage -- src/lib/utils/calculator.test.ts
```

## Best Practices

### Test Organization

1. **Group related tests** with `describe` blocks
2. **Use descriptive test names** that explain the behavior
3. **Follow AAA pattern**: Arrange, Act, Assert
4. **Keep tests independent** - don't rely on other tests

```typescript
describe('UserService', () => {
  describe('createUser', () => {
    it('should create user with valid data', async () => {
      // Arrange
      const userData = { name: 'John', email: 'john@example.com' };
      
      // Act
      const result = await userService.createUser(userData);
      
      // Assert
      expect(result.id).toBeDefined();
      expect(result.name).toBe('John');
    });
  });
});
```

### Test Data Management

1. **Use factories** for creating test data
2. **Clean up** after tests
3. **Use realistic data** that matches production
4. **Avoid hardcoded values** in assertions

```typescript
// ✅ Good - use factory
const user = createMockUser({ name: 'John' });

// ❌ Bad - hardcoded data
const user = { id: '123', name: 'John', email: 'test@test.com' };
```

### Mocking Guidelines

1. **Mock external dependencies** (APIs, databases)
2. **Mock heavy operations** (file I/O, network calls)
3. **Use consistent mocking patterns**
4. **Document mock behavior**

```typescript
// ✅ Good - mock external dependency
vi.mock('$lib/supabase/client', () => ({
  supabase: { auth: { signInWithPassword: vi.fn() } }
}));

// ❌ Bad - mock internal logic
vi.mock('./internalHelper', () => ({
  helper: vi.fn()
}));
```

## Getting Help

### Resources

- **Testing Strategy**: See `docs/technical/TESTING_STRATEGY.md`
- **Vitest Documentation**: https://vitest.dev/
- **Testing Library**: https://testing-library.com/
- **Svelte Testing**: https://testing-library.com/docs/svelte-testing-library/intro/

### Common Questions

**Q: Why can't I render Svelte components directly?**
A: Svelte 5 runes are incompatible with jsdom. Use logic testing instead.

**Q: How do I test async operations?**
A: Use `async/await` and `waitFor` utility for complex async scenarios.

**Q: Where should I put my test files?**
A: Co-locate with source files for unit tests, use `__tests__` for API tests.

**Q: How do I mock Supabase?**
A: Mock the client module and provide mock responses for your test scenarios.

## Conclusion

This testing approach ensures reliable, maintainable tests while working around Svelte 5 compatibility challenges. Focus on testing business logic and behavior rather than implementation details, and use the provided utilities to make your tests more robust and readable.
