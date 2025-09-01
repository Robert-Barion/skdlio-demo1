import { vi } from 'vitest';
import type { User } from '@supabase/supabase-js';

// Test data factories
export const createMockUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-123',
  email: 'test@example.com',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  app_metadata: {},
  user_metadata: {
    full_name: 'Test User'
  },
  aud: 'authenticated',
  role: 'authenticated',
  ...overrides
} as User);

export const createMockNavigationItem = (overrides = {}) => ({
  name: 'Test Item',
  href: '/test',
  icon: vi.fn(() => 'TestIcon'),
  permissions: [],
  roles: [],
  ...overrides
});

// Store mock helpers
export const createMockStore = <T>(initialValue: T) => {
  let value = initialValue;
  const subscribers = new Set<(value: T) => void>();

  return {
    subscribe: (fn: (value: T) => void) => {
      subscribers.add(fn);
      fn(value);
      return {
        unsubscribe: () => subscribers.delete(fn)
      };
    },
    set: (newValue: T) => {
      value = newValue;
      subscribers.forEach(fn => fn(value));
    },
    update: (updater: (value: T) => T) => {
      value = updater(value);
      subscribers.forEach(fn => fn(value));
    }
  };
};

// Component test helpers
export const mockSvelteKitModules = () => {
  vi.mock('$app/navigation', () => ({
    goto: vi.fn(),
    invalidateAll: vi.fn(),
    preloadData: vi.fn(),
    preloadCode: vi.fn()
  }));

  vi.mock('$app/stores', () => ({
    page: createMockStore({
      url: new URL('http://localhost:3000'),
      params: {},
      route: { id: null },
      data: {}
    }),
    navigating: createMockStore(null),
    updated: createMockStore({ update: false })
  }));

  vi.mock('$app/environment', () => ({
    browser: false,
    dev: true,
    building: false,
    version: 'test'
  }));
};

// API test helpers
export const createMockRequest = (overrides = {}) => ({
  url: new URL('http://localhost:3000/api/test'),
  method: 'GET',
  headers: new Headers(),
  ...overrides
});

export const createMockResponse = (overrides = {}) => ({
  status: 200,
  headers: new Headers(),
  body: null,
  ...overrides
});

// Async test helpers
export const waitFor = (condition: () => boolean, timeout = 1000): Promise<void> => {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const check = () => {
      if (condition()) {
        resolve();
      } else if (Date.now() - startTime > timeout) {
        reject(new Error('Timeout waiting for condition'));
      } else {
        setTimeout(check, 10);
      }
    };
    
    check();
  });
};

// Error test helpers
export const expectError = (fn: () => any, expectedError: string | RegExp) => {
  expect(() => fn()).toThrow(expectedError);
};

export const expectAsyncError = async (fn: () => Promise<any>, expectedError: string | RegExp) => {
  await expect(fn()).rejects.toThrow(expectedError);
};

// Form test helpers
export const fillForm = async (form: HTMLFormElement, data: Record<string, string>) => {
  for (const [name, value] of Object.entries(data)) {
    const input = form.querySelector(`[name="${name}"]`) as HTMLInputElement;
    if (input) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
};

export const submitForm = async (form: HTMLFormElement) => {
  form.dispatchEvent(new Event('submit', { bubbles: true }));
};

// Accessibility test helpers
export const checkA11y = async (element: HTMLElement) => {
  // Basic accessibility checks
  const images = element.querySelectorAll('img');
  images.forEach(img => {
    expect(img).toHaveAttribute('alt');
  });

  const buttons = element.querySelectorAll('button');
  buttons.forEach(button => {
    expect(button).toHaveAttribute('aria-label', expect.any(String));
  });
};
