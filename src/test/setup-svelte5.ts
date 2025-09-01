import { vi } from 'vitest';

// Enhanced browser environment for Svelte 5
const mockWindow = {
  ...global.window,
  // Enhanced matchMedia for responsive components
  matchMedia: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
  
  // Enhanced ResizeObserver for layout-aware components
  ResizeObserver: vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  })),
  
  // Enhanced IntersectionObserver for visibility-aware components
  IntersectionObserver: vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  })),
  
  // Enhanced requestAnimationFrame for animations
  requestAnimationFrame: vi.fn((callback) => {
    setTimeout(callback, 0);
    return 1;
  }),
  
  // Enhanced cancelAnimationFrame
  cancelAnimationFrame: vi.fn(),
  
  // Enhanced getComputedStyle for CSS-in-JS
  getComputedStyle: vi.fn(() => ({
    getPropertyValue: vi.fn(() => ''),
  })),
  
  // Enhanced addEventListener for event handling
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  
  // Enhanced dispatchEvent for custom events
  dispatchEvent: vi.fn(),
};

// Replace global window with enhanced mock
Object.defineProperty(global, 'window', {
  value: mockWindow,
  writable: true
});

// Mock Svelte 5 specific features
vi.mock('svelte', async () => {
  const actual = await vi.importActual('svelte');
  return {
    ...actual,
    // Mock onMount to work in test environment
    onMount: vi.fn((callback) => {
      // Execute callback immediately in test environment
      if (typeof callback === 'function') {
        callback();
      }
      return {
        destroy: vi.fn()
      };
    }),
    // Mock onDestroy
    onDestroy: vi.fn((callback) => {
      return {
        destroy: vi.fn()
      };
    }),
    // Mock beforeUpdate
    beforeUpdate: vi.fn((callback) => {
      return {
        destroy: vi.fn()
      };
    }),
    // Mock afterUpdate
    afterUpdate: vi.fn((callback) => {
      return {
        destroy: vi.fn()
      };
    }),
    // Mock tick for async operations
    tick: vi.fn(() => Promise.resolve()),
    // Mock flushSync for synchronous updates
    flushSync: vi.fn((fn) => fn()),
  };
});

// Mock SvelteKit modules with enhanced functionality
vi.mock('$app/navigation', () => ({
  goto: vi.fn(),
  invalidateAll: vi.fn(),
  preloadData: vi.fn(),
  preloadCode: vi.fn(),
  beforeNavigate: vi.fn(),
  afterNavigate: vi.fn()
}));

vi.mock('$app/stores', () => ({
  page: { 
    subscribe: vi.fn((fn) => {
      fn({ data: { tenantId: 'test-tenant' } });
      return { unsubscribe: vi.fn() };
    })
  },
  navigating: { 
    subscribe: vi.fn((fn) => {
      fn(null);
      return { unsubscribe: vi.fn() };
    })
  },
  updated: { 
    subscribe: vi.fn((fn) => {
      fn(false);
      return { unsubscribe: vi.fn() };
    })
  }
}));

vi.mock('$app/environment', () => ({
  browser: true,
  dev: true,
  building: false,
  version: 'test'
}));

// Mock UI components that use Svelte 5 features
vi.mock('$lib/components/ui/sidebar/index.js', () => ({
  Root: { render: vi.fn() },
  Header: { render: vi.fn() },
  Content: { render: vi.fn() },
  Menu: { render: vi.fn() },
  MenuItem: { render: vi.fn() },
  MenuButton: { render: vi.fn() },
  MenuSub: { render: vi.fn() },
  MenuSubItem: { render: vi.fn() },
  MenuSubButton: { render: vi.fn() },
  MenuBadge: { render: vi.fn() },
  Footer: { render: vi.fn() },
  Rail: { render: vi.fn() }
}));

vi.mock('$lib/components/ui/collapsible/index.js', () => ({
  Root: { render: vi.fn() },
  Trigger: { render: vi.fn() },
  Content: { render: vi.fn() }
}));

vi.mock('$lib/components/ui/dropdown-menu/index.js', () => ({
  Root: { render: vi.fn() },
  Trigger: { render: vi.fn() },
  Content: { render: vi.fn() },
  Label: { render: vi.fn() },
  Item: { render: vi.fn() },
  Separator: { render: vi.fn() }
}));

// Mock stores with proper reactivity
vi.mock('$lib/stores/navigation', () => ({
  sidebarNavigationItems: {
    subscribe: vi.fn((fn) => {
      fn([
        {
          name: 'Dashboard',
          href: '/dashboard',
          icon: vi.fn(() => 'DashboardIcon'),
          permissions: ['read:dashboard'],
          roles: ['user']
        }
      ]);
      return { unsubscribe: vi.fn() };
    })
  },
  expandedMenus: {
    subscribe: vi.fn((fn) => {
      fn(new Set());
      return { unsubscribe: vi.fn() };
    })
  },
  toggleMenuExpansion: vi.fn()
}));

vi.mock('$lib/stores/auth', () => ({
  userStore: {
    subscribe: vi.fn((fn) => {
      fn({
        id: 'user-123',
        email: 'test@example.com',
        tenant_id: 'tenant-123',
        profile: { email: 'test@example.com' }
      });
      return { unsubscribe: vi.fn() };
    })
  }
}));

vi.mock('$lib/services/client-rbac.js', () => ({
  clientRBACService: {
    initializeUserAccess: vi.fn().mockResolvedValue(undefined)
  },
  userPermissionsStore: {
    subscribe: vi.fn((fn) => {
      fn(['read:dashboard', 'read:settings']);
      return { unsubscribe: vi.fn() };
    })
  },
  userRolesStore: {
    subscribe: vi.fn((fn) => {
      fn(['user', 'admin']);
      return { unsubscribe: vi.fn() };
    })
  }
}));

// Mock other dependencies
vi.mock('svelte-sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn()
  }
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      getUser: vi.fn(),
      getSession: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      updateUser: vi.fn()
    }
  }))
}));

vi.mock('@layerstack/svelte-stores', () => ({
  matchMedia: vi.fn(() => ({
    subscribe: vi.fn(() => ({ unsubscribe: vi.fn() }))
  })),
  matchMediaWidth: vi.fn(() => ({
    subscribe: vi.fn(() => ({ unsubscribe: vi.fn() }))
  }))
}));

// Enhanced console mocking
global.console = {
  ...console,
  log: vi.fn(),
  debug: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn()
};
