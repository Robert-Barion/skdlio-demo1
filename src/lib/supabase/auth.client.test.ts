import { describe, it, expect, vi, beforeEach } from 'vitest';
import { supabase } from './client.js';

vi.mock('./client.js', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      getUser: vi.fn(),
      getSession: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      updateUser: vi.fn()
    }
  }
}));

import { AuthService } from './auth.client.js';

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('signIn', () => {
    it('successfully signs in a user', async () => {
      const mockUser = { id: '123', email: 'test@example.com' };
      const mockSession = { user: mockUser, access_token: 'token' };
      
      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      });

      const result = await AuthService.signIn('test@example.com', 'password123');

      expect(vi.mocked(supabase.auth.signInWithPassword)).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      });
      expect(result).toEqual({ user: mockUser, session: mockSession });
    });

    it('throws error on authentication failure', async () => {
      const error = new Error('Invalid credentials');
      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
        data: { user: null, session: null },
        error
      });

      await expect(AuthService.signIn('test@example.com', 'wrongpassword'))
        .rejects.toThrow('Invalid credentials');
    });
  });

  describe('signUp', () => {
    it('successfully signs up a user', async () => {
      const mockUser = { id: '123', email: 'test@example.com' };
      const mockSession = { user: mockUser, access_token: 'token' };
      
      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      });

      const userData = {
        fullName: 'Test User',
        role: 'user',
        tenantId: 'tenant-123'
      };

      const result = await AuthService.signUp('test@example.com', 'password123', userData);

      expect(vi.mocked(supabase.auth.signUp)).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: {
            full_name: 'Test User',
            role: 'user',
            tenant_id: 'tenant-123'
          }
        }
      });
      expect(result).toEqual({ user: mockUser, session: mockSession });
    });

    it('uses default values when userData is not provided', async () => {
      const mockUser = { id: '123', email: 'test@example.com' };
      const mockSession = { user: mockUser, access_token: 'token' };
      
      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      });

      await AuthService.signUp('test@example.com', 'password123');

      expect(vi.mocked(supabase.auth.signUp)).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: {
            full_name: undefined,
            role: 'user',
            tenant_id: undefined
          }
        }
      });
    });
  });

  describe('signOut', () => {
    it('successfully signs out a user', async () => {
      vi.mocked(supabase.auth.signOut).mockResolvedValue({
        error: null
      });

      await AuthService.signOut();

      expect(vi.mocked(supabase.auth.signOut)).toHaveBeenCalled();
    });

    it('throws error on sign out failure', async () => {
      const error = new Error('Sign out failed');
      vi.mocked(supabase.auth.signOut).mockResolvedValue({
        error
      });

      await expect(AuthService.signOut()).rejects.toThrow('Sign out failed');
    });
  });

  describe('getCurrentUser', () => {
    it('returns current user when authenticated', async () => {
      const mockUser = { id: '123', email: 'test@example.com' };
      
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: mockUser },
        error: null
      });

      const result = await AuthService.getCurrentUser();

      expect(vi.mocked(supabase.auth.getUser)).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('throws error when user fetch fails', async () => {
      const error = new Error('Failed to get user');
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: null },
        error
      });

      await expect(AuthService.getCurrentUser()).rejects.toThrow('Failed to get user');
    });
  });

  describe('getCurrentSession', () => {
    it('returns current session when authenticated', async () => {
      const mockUser = { id: '123', email: 'test@example.com' };
      const mockSession = { user: mockUser, access_token: 'token' };
      
      vi.mocked(supabase.auth.getSession).mockResolvedValue({
        data: { session: mockSession },
        error: null
      });

      const result = await AuthService.getCurrentSession();

      expect(vi.mocked(supabase.auth.getSession)).toHaveBeenCalled();
      expect(result).toEqual(mockSession);
    });

    it('throws error when session fetch fails', async () => {
      const error = new Error('Failed to get session');
      vi.mocked(supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
        error
      });

      await expect(AuthService.getCurrentSession()).rejects.toThrow('Failed to get session');
    });
  });

  describe('resetPassword', () => {
    it('successfully sends password reset email', async () => {
      vi.mocked(supabase.auth.resetPasswordForEmail).mockResolvedValue({
        error: null
      });

      await AuthService.resetPassword('test@example.com');

      expect(vi.mocked(supabase.auth.resetPasswordForEmail)).toHaveBeenCalledWith('test@example.com', {
        redirectTo: expect.stringContaining('/auth/reset-password')
      });
    });

    it('throws error on password reset failure', async () => {
      const error = new Error('Failed to send reset email');
      vi.mocked(supabase.auth.resetPasswordForEmail).mockResolvedValue({
        error
      });

      await expect(AuthService.resetPassword('test@example.com'))
        .rejects.toThrow('Failed to send reset email');
    });
  });

  describe('updatePassword', () => {
    it('successfully updates password', async () => {
      vi.mocked(supabase.auth.updateUser).mockResolvedValue({
        error: null
      });

      await AuthService.updatePassword('newpassword123');

      expect(vi.mocked(supabase.auth.updateUser)).toHaveBeenCalledWith({
        password: 'newpassword123'
      });
    });

    it('throws error on password update failure', async () => {
      const error = new Error('Failed to update password');
      vi.mocked(supabase.auth.updateUser).mockResolvedValue({
        error
      });

      await expect(AuthService.updatePassword('newpassword123'))
        .rejects.toThrow('Failed to update password');
    });
  });

  describe('updateProfile', () => {
    it('successfully updates user profile', async () => {
      const mockUser = { id: '123', email: 'test@example.com' };
      const updates = { full_name: 'Updated Name' };
      
      vi.mocked(supabase.auth.updateUser).mockResolvedValue({
        data: { user: mockUser },
        error: null
      });

      const result = await AuthService.updateProfile(updates);

      expect(vi.mocked(supabase.auth.updateUser)).toHaveBeenCalledWith({
        data: updates
      });
      expect(result).toEqual({ user: mockUser });
    });

    it('throws error on profile update failure', async () => {
      const error = new Error('Failed to update profile');
      vi.mocked(supabase.auth.updateUser).mockResolvedValue({
        data: null,
        error
      });

      await expect(AuthService.updateProfile({ full_name: 'New Name' }))
        .rejects.toThrow('Failed to update profile');
    });
  });
});
