import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handle } from './hooks.server.js';

// Mock the dependencies
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn()
}));

describe('hooks.server', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('handles request without cookies', async () => {
    const mockEvent = {
      url: { pathname: '/test' },
      request: {
        headers: {
          get: vi.fn().mockReturnValue(null)
        }
      },
      locals: {}
    };

    const mockResolve = vi.fn().mockResolvedValue({});

    await handle({ event: mockEvent, resolve: mockResolve } as any);

    expect(mockEvent.locals.user).toBeNull();
    expect(mockResolve).toHaveBeenCalledWith(mockEvent);
  });

  it('handles request with empty cookies', async () => {
    const mockEvent = {
      url: { pathname: '/test' },
      request: {
        headers: {
          get: vi.fn().mockReturnValue('')
        }
      },
      locals: {}
    };

    const mockResolve = vi.fn().mockResolvedValue({});

    await handle({ event: mockEvent, resolve: mockResolve } as any);

    expect(mockEvent.locals.user).toBeNull();
    expect(mockResolve).toHaveBeenCalledWith(mockEvent);
  });

  it('handles request with invalid auth token', async () => {
    const mockEvent = {
      url: { pathname: '/test' },
      request: {
        headers: {
          get: vi.fn().mockReturnValue('sb-127-auth-token=invalid-token')
        }
      },
      locals: {}
    };

    const mockResolve = vi.fn().mockResolvedValue({});

    await handle({ event: mockEvent, resolve: mockResolve } as any);

    expect(mockEvent.locals.user).toBeNull();
    expect(mockResolve).toHaveBeenCalledWith(mockEvent);
  });

  it('handles request with expired auth token', async () => {
    // Create an expired JWT token
    const expiredPayload = {
      sub: 'user-123',
      email: 'test@example.com',
      exp: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
      user_metadata: { full_name: 'Test User' }
    };

    const expiredToken = `header.${btoa(JSON.stringify(expiredPayload))}.signature`;
    
    const mockEvent = {
      url: { pathname: '/test' },
      request: {
        headers: {
          get: vi.fn().mockReturnValue(`sb-127-auth-token=${expiredToken}`)
        }
      },
      locals: {}
    };

    const mockResolve = vi.fn().mockResolvedValue({});

    await handle({ event: mockEvent, resolve: mockResolve } as any);

    expect(mockEvent.locals.user).toBeNull();
    expect(mockResolve).toHaveBeenCalledWith(mockEvent);
  });

  it('handles request with valid auth token', async () => {
    // Create a valid JWT token
    const validPayload = {
      sub: 'user-123',
      email: 'test@example.com',
      exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
      user_metadata: { full_name: 'Test User' }
    };

    const validToken = `header.${btoa(JSON.stringify(validPayload))}.signature`;
    
    const mockEvent = {
      url: { pathname: '/test' },
      request: {
        headers: {
          get: vi.fn().mockReturnValue(`sb-127-auth-token=${validToken}`)
        }
      },
      locals: {}
    };

    const mockResolve = vi.fn().mockResolvedValue({});

    await handle({ event: mockEvent, resolve: mockResolve } as any);

    expect(mockEvent.locals.user).toEqual({
      id: 'user-123',
      email: 'test@example.com',
      user_metadata: { full_name: 'Test User' }
    });
    expect(mockResolve).toHaveBeenCalledWith(mockEvent);
  });

  it('handles request with multiple cookies', async () => {
    // Create a valid JWT token
    const validPayload = {
      sub: 'user-123',
      email: 'test@example.com',
      exp: Math.floor(Date.now() / 1000) + 3600,
      user_metadata: { full_name: 'Test User' }
    };

    const validToken = `header.${btoa(JSON.stringify(validPayload))}.signature`;
    
    const mockEvent = {
      url: { pathname: '/test' },
      request: {
        headers: {
          get: vi.fn().mockReturnValue(`other-cookie=value; sb-127-auth-token=${validToken}; another-cookie=value2`)
        }
      },
      locals: {}
    };

    const mockResolve = vi.fn().mockResolvedValue({});

    await handle({ event: mockEvent, resolve: mockResolve } as any);

    expect(mockEvent.locals.user).toEqual({
      id: 'user-123',
      email: 'test@example.com',
      user_metadata: { full_name: 'Test User' }
    });
    expect(mockResolve).toHaveBeenCalledWith(mockEvent);
  });

  it('handles malformed cookie string', async () => {
    const mockEvent = {
      url: { pathname: '/test' },
      request: {
        headers: {
          get: vi.fn().mockReturnValue('malformed-cookie-string-without-equals')
        }
      },
      locals: {}
    };

    const mockResolve = vi.fn().mockResolvedValue({});

    await handle({ event: mockEvent, resolve: mockResolve } as any);

    expect(mockEvent.locals.user).toBeNull();
    expect(mockResolve).toHaveBeenCalledWith(mockEvent);
  });

  it('handles token with missing required fields', async () => {
    // Create a token missing required fields
    const incompletePayload = {
      sub: 'user-123',
      // Missing email and exp
      user_metadata: { full_name: 'Test User' }
    };

    const incompleteToken = `header.${btoa(JSON.stringify(incompletePayload))}.signature`;
    
    const mockEvent = {
      url: { pathname: '/test' },
      request: {
        headers: {
          get: vi.fn().mockReturnValue(`sb-127-auth-token=${incompleteToken}`)
        }
      },
      locals: {}
    };

    const mockResolve = vi.fn().mockResolvedValue({});

    await handle({ event: mockEvent, resolve: mockResolve } as any);

    expect(mockEvent.locals.user).toBeNull();
    expect(mockResolve).toHaveBeenCalledWith(mockEvent);
  });
});
