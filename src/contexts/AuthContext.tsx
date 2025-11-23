import { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, UserProfile } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, truckName: string, phoneNumber: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
        if (session?.user) {
          await loadProfile(session.user.id);
        } else {
          setProfile(null);
          setLoading(false);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error loading profile:', error);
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

      console.log('User signup successful:', {
        userId: data.user.id,
        email: data.user.email,
        hasSession: !!data.session,
        identities: data.user.identities?.length
      });

      // Session should be created immediately
      if (data.session) {
        console.log('Session created - user is authenticated, setting user state');
        setUser(data.user);
        // Load profile after a delay to allow trigger to complete
        setTimeout(() => loadProfile(data.user.id), 500);
        return { error: null };
      } else {
        // No session - email confirmation may be required or account needs a moment
        console.log('No session from signup - will need to sign in');

        // Wait a bit longer for account to be fully ready
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Try to sign in with the credentials
        console.log('Attempting to sign in after account creation...');
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (loginError) {
          console.error('Sign in after signup failed:', loginError);
          // If it's an "Email not confirmed" error, that's the actual issue
          if (loginError.message.toLowerCase().includes('email not confirmed')) {
            return {
              error: new Error('Please check your email to confirm your account before logging in.')
            };
          }
          // Otherwise, the account was created but can't log in yet
          return {
            error: new Error('Account created! Please wait a moment, then try logging in.')
          };
        }

        if (loginData.session) {
          console.log('Sign in successful after signup');
          setUser(loginData.user);
          setTimeout(() => loadProfile(loginData.user.id), 500);
          return { error: null };
        } else {
          return {
            error: new Error('Account created! Please try logging in.')
          };
        }
      }

    } catch (error) {
      console.error('SignUp process failed:', error);
      return { error: error as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('Attempting sign in for:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        throw error;
      }

      if (data.user) {
        console.log('Sign in successful for user:', data.user.id);
      }

      return { error: null };
    } catch (error) {
      console.error('Sign in failed:', error);
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut }}>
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
