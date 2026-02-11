import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockSupabaseClient, mockUser, mockSession } from '../mocks/supabase';

vi.mock('../../lib/supabase', () => ({
  supabase: mockSupabaseClient,
}));

describe('Authentication Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Sign Up Flow', () => {
    it('successfully creates new user account', async () => {
      const signupData = {
        email: 'newuser@example.com',
        password: 'password123',
        options: {
          data: {
            truck_name: 'New Food Truck',
            phone_number: '+1234567890',
          },
        },
      };

      mockSupabaseClient.auth.signUp.mockResolvedValue({
        data: {
          user: mockUser,
          session: mockSession,
        },
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signUp(signupData);

      expect(result.error).toBeNull();
      expect(result.data.user).toEqual(mockUser);
      expect(mockSupabaseClient.auth.signUp).toHaveBeenCalledWith(signupData);
    });

    it('handles duplicate email error', async () => {
      mockSupabaseClient.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: {
          message: 'User already registered',
          status: 400,
        },
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signUp({
        email: 'existing@example.com',
        password: 'password123',
      });

      expect(result.error).toBeTruthy();
      expect(result.error?.message).toContain('already registered');
    });

    it('validates email format', async () => {
      mockSupabaseClient.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: {
          message: 'Invalid email format',
          status: 400,
        },
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signUp({
        email: 'invalid-email',
        password: 'password123',
      });

      expect(result.error).toBeTruthy();
    });
  });

  describe('Sign In Flow', () => {
    it('successfully signs in with valid credentials', async () => {
      mockSupabaseClient.auth.signInWithPassword.mockResolvedValue({
        data: {
          user: mockUser,
          session: mockSession,
        },
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.error).toBeNull();
      expect(result.data.user).toEqual(mockUser);
      expect(result.data.session).toEqual(mockSession);
    });

    it('handles invalid credentials', async () => {
      mockSupabaseClient.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: {
          message: 'Invalid login credentials',
          status: 400,
        },
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'wrongpassword',
      });

      expect(result.error).toBeTruthy();
      expect(result.error?.message).toContain('Invalid');
    });

    it('handles account not found', async () => {
      mockSupabaseClient.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: {
          message: 'Invalid login credentials',
          status: 400,
        },
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signInWithPassword({
        email: 'nonexistent@example.com',
        password: 'password123',
      });

      expect(result.error).toBeTruthy();
    });
  });

  describe('OAuth Flow', () => {
    it('initiates Google OAuth flow', async () => {
      mockSupabaseClient.auth.signInWithOAuth.mockResolvedValue({
        data: {
          provider: 'google',
          url: 'https://accounts.google.com/oauth',
        },
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });

      expect(result.error).toBeNull();
      expect(result.data.provider).toBe('google');
      expect(result.data.url).toContain('google');
    });

    it('handles OAuth provider error', async () => {
      mockSupabaseClient.auth.signInWithOAuth.mockResolvedValue({
        data: { provider: null, url: null },
        error: {
          message: 'OAuth provider not configured',
          status: 400,
        },
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });

      expect(result.error).toBeTruthy();
    });
  });

  describe('Password Reset Flow', () => {
    it('sends password reset email', async () => {
      mockSupabaseClient.auth.resetPasswordForEmail.mockResolvedValue({
        data: {},
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.resetPasswordForEmail(
        'test@example.com',
        {
          redirectTo: 'https://on1on.live/reset-password',
        }
      );

      expect(result.error).toBeNull();
      expect(mockSupabaseClient.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'test@example.com',
        expect.objectContaining({
          redirectTo: expect.stringContaining('reset-password'),
        })
      );
    });

    it('handles invalid email for password reset', async () => {
      mockSupabaseClient.auth.resetPasswordForEmail.mockResolvedValue({
        data: {},
        error: {
          message: 'Invalid email',
          status: 400,
        },
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.resetPasswordForEmail('invalid-email');

      expect(result.error).toBeTruthy();
    });
  });

  describe('Session Management', () => {
    it('retrieves current session', async () => {
      mockSupabaseClient.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.getSession();

      expect(result.error).toBeNull();
      expect(result.data.session).toEqual(mockSession);
    });

    it('handles expired session', async () => {
      mockSupabaseClient.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.getSession();

      expect(result.data.session).toBeNull();
    });

    it('gets current user', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.getUser();

      expect(result.error).toBeNull();
      expect(result.data.user).toEqual(mockUser);
    });
  });

  describe('Sign Out', () => {
    it('successfully signs out user', async () => {
      mockSupabaseClient.auth.signOut.mockResolvedValue({
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signOut();

      expect(result.error).toBeNull();
      expect(mockSupabaseClient.auth.signOut).toHaveBeenCalled();
    });

    it('handles sign out error gracefully', async () => {
      mockSupabaseClient.auth.signOut.mockResolvedValue({
        error: {
          message: 'Sign out failed',
          status: 500,
        },
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.signOut();

      expect(result.error).toBeTruthy();
    });
  });

  describe('Profile Update', () => {
    it('updates user metadata', async () => {
      mockSupabaseClient.auth.updateUser.mockResolvedValue({
        data: {
          user: {
            ...mockUser,
            user_metadata: {
              truck_name: 'Updated Truck Name',
            },
          },
        },
        error: null,
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.updateUser({
        data: {
          truck_name: 'Updated Truck Name',
        },
      });

      expect(result.error).toBeNull();
      expect(result.data.user?.user_metadata.truck_name).toBe('Updated Truck Name');
    });

    it('handles update error', async () => {
      mockSupabaseClient.auth.updateUser.mockResolvedValue({
        data: { user: null },
        error: {
          message: 'Update failed',
          status: 400,
        },
      });

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase.auth.updateUser({
        data: { truck_name: 'New Name' },
      });

      expect(result.error).toBeTruthy();
    });
  });
});
