import { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, UserProfile } from '../lib/supabase';
import { setUserContext, clearUserContext } from '../lib/errorMonitoring';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, truckName: string, phoneNumber: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    // Set timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      if (!cancelled) {
        console.warn('Auth initialization timeout - continuing with unauthenticated state');
        setLoading(false);
      }
    }, 5000);

    supabase.auth.getSession()
      .then(({ data: { session }, error }) => {
        if (cancelled) return;

        clearTimeout(timeout);

        if (error) {
          console.error('Auth session error:', error);
          setLoading(false);
          return;
        }

        setUser(session?.user ?? null);
        if (session?.user) {
          loadProfile(session.user.id);
          setUserContext(session.user.id, session.user.email);
        } else {
          setLoading(false);
          clearUserContext();
        }
      })
      .catch(err => {
        if (cancelled) return;
        clearTimeout(timeout);
        console.error('Failed to get session:', err);
        setLoading(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;

      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id).catch(err => {
          console.error('Failed to load profile on auth change:', err);
          setProfile(null);
          setLoading(false);
        });
        setUserContext(session.user.id, session.user.email);
      } else {
        setProfile(null);
        setLoading(false);
        clearUserContext();
      }
    });

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, []);

  const loadProfile = async (userId: string, retryCount = 0): Promise<void> => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error loading profile:', error);
        setProfile(null);
        setLoading(false);
        return;
      }

      // If profile doesn't exist yet and we haven't retried too many times, wait and retry
      if (!data && retryCount < 3) {
        if (import.meta.env.DEV) console.log(`Profile not found, retrying... (${retryCount + 1}/3)`);
        await new Promise(resolve => setTimeout(resolve, 500));
        return loadProfile(userId, retryCount + 1);
      }

      setProfile(data);
    } catch (error) {
      console.error('Profile load failed:', error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, truckName: string, phoneNumber: string) => {
    try {
      if (import.meta.env.DEV) console.log('Starting signup process...');

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            truck_name: truckName,
            phone_number: phoneNumber,
          }
        }
      });

      if (signUpError) {
        console.error('SignUp error:', signUpError);
        throw signUpError;
      }

      if (!data.user) {
        throw new Error('No user returned from signup');
      }

      if (import.meta.env.DEV) console.log('Signup successful:', data.user.id, 'Has session:', !!data.session);

      // If there's a session, user is authenticated immediately
      if (data.session) {
        setUser(data.user);
        // Load profile without blocking the return (let it happen in background)
        loadProfile(data.user.id).catch(err => {
          console.error('Failed to load profile after signup:', err);
        });
        return { error: null };
      }

      // No session means email confirmation is required
      console.warn('No session after signup - email confirmation may be enabled');
      return {
        error: new Error('Account created! Please check your email to confirm your account.')
      };

    } catch (error) {
      console.error('SignUp failed:', error);
      return { error: error as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      if (import.meta.env.DEV) console.log('Attempting sign in for:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        throw error;
      }

      if (data.user) {
        if (import.meta.env.DEV) console.log('Sign in successful for user:', data.user.id);
      }

      return { error: null };
    } catch (error) {
      console.error('Sign in failed:', error);
      return { error: error as Error };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const redirectTo = `${window.location.origin}/dashboard`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      });

      if (error) {
        console.error('Google sign in error:', error);
        throw error;
      }

      return { error: null };
    } catch (error) {
      console.error('Google sign in failed:', error);
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        console.error('Password reset error:', error);
        throw error;
      }

      return { error: null };
    } catch (error) {
      console.error('Password reset failed:', error);
      return { error: error as Error };
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        console.error('Password update error:', error);
        throw error;
      }

      return { error: null };
    } catch (error) {
      console.error('Password update failed:', error);
      return { error: error as Error };
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signInWithGoogle, signOut, resetPassword, updatePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
