import { describe, it, expect, vi, beforeEach } from 'vitest';
import { redirect } from '@sveltejs/kit';

// Mock the redirect function
vi.mock('@sveltejs/kit', () => ({
  redirect: vi.fn()
}));

// Mock the load function
const mockLoad = vi.fn();

describe('App Layout Server', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('allows access when user is authenticated', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      user_metadata: { full_name: 'Test User' }
    };

    const mockLocals = { user: mockUser };
    const mockUrl = { pathname: '/app' };

    // Import the load function dynamically
    const { load } = await import('./+layout.server.js');
    
    const result = await load({ locals: mockLocals, url: mockUrl } as any);

    expect(result).toEqual({ user: mockUser });
    expect(redirect).not.toHaveBeenCalled();
  });

  it('redirects to login when user is not authenticated', async () => {
    const mockLocals = { user: null };
    const mockUrl = { pathname: '/app' };

    // Import the load function dynamically
    const { load } = await import('./+layout.server.js');
    
    try {
      await load({ locals: mockLocals, url: mockUrl } as any);
    } catch (error) {
      // Expected to throw redirect
    }

    expect(redirect).toHaveBeenCalledWith(303, '/');
  });

  it('redirects to login when user is undefined', async () => {
    const mockLocals = { user: undefined };
    const mockUrl = { pathname: '/app' };

    // Import the load function dynamically
    const { load } = await import('./+layout.server.js');
    
    try {
      await load({ locals: mockLocals, url: mockUrl } as any);
    } catch (error) {
      // Expected to throw redirect
    }

    expect(redirect).toHaveBeenCalledWith(303, '/');
  });

  it('handles different app routes', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      user_metadata: { full_name: 'Test User' }
    };

    const routes = ['/app', '/app/dashboard', '/app/settings', '/app/profile'];

    // Import the load function dynamically
    const { load } = await import('./+layout.server.js');
    
    for (const route of routes) {
      const mockLocals = { user: mockUser };
      const mockUrl = { pathname: route };

      const result = await load({ locals: mockLocals, url: mockUrl } as any);

      expect(result).toEqual({ user: mockUser });
      expect(redirect).not.toHaveBeenCalled();
    }
  });

  it('provides user data with all required fields', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      user_metadata: { 
        full_name: 'Test User',
        role: 'admin',
        tenant_id: 'tenant-123'
      }
    };

    const mockLocals = { user: mockUser };
    const mockUrl = { pathname: '/app' };

    // Import the load function dynamically
    const { load } = await import('./+layout.server.js');
    
    const result = await load({ locals: mockLocals, url: mockUrl } as any);

    expect(result.user).toEqual(mockUser);
    expect(result.user.id).toBe('user-123');
    expect(result.user.email).toBe('test@example.com');
    expect(result.user.user_metadata.full_name).toBe('Test User');
    expect(result.user.user_metadata.role).toBe('admin');
    expect(result.user.user_metadata.tenant_id).toBe('tenant-123');
  });
});
