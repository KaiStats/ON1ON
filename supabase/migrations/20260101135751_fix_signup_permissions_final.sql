/*
  # Fix Signup Permissions - Emergency Beta Launch Fix

  1. Problem
    - "Database error saving new user" blocking beta testing
    - Trigger may lack necessary permissions
    
  2. Changes
    - Grant ALL necessary permissions to trigger function
    - Ensure service_role can bypass RLS
    - Add explicit grants for signup_error_logs
    - Verify trigger ownership and permissions
  
  3. Security
    - Function runs as SECURITY DEFINER (bypasses RLS)
    - Only operates during user creation
*/

-- Ensure the function has proper ownership
ALTER FUNCTION public.handle_new_user() OWNER TO postgres;

-- Grant execute to all roles that might need it
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO postgres;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO anon;

-- Ensure user_profiles table has proper grants for the trigger
GRANT SELECT, INSERT, UPDATE ON public.user_profiles TO postgres;
GRANT SELECT, INSERT, UPDATE ON public.user_profiles TO service_role;

-- Ensure signup_error_logs has proper grants
GRANT INSERT ON public.signup_error_logs TO postgres;
GRANT INSERT ON public.signup_error_logs TO service_role;

-- Recreate trigger to ensure it's properly attached
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Verify RLS policies allow service operations
-- These policies ensure the trigger (running as SECURITY DEFINER) can insert

-- Drop and recreate policies with explicit service_role access
DROP POLICY IF EXISTS "Service role can manage all profiles" ON public.user_profiles;
CREATE POLICY "Service role can manage all profiles"
  ON public.user_profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Ensure the existing user policies remain
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_profiles' 
    AND policyname = 'Users can view own profile'
  ) THEN
    CREATE POLICY "Users can view own profile"
      ON public.user_profiles
      FOR SELECT
      TO authenticated
      USING (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_profiles' 
    AND policyname = 'Users can update own profile'
  ) THEN
    CREATE POLICY "Users can update own profile"
      ON public.user_profiles
      FOR UPDATE
      TO authenticated
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_profiles' 
    AND policyname = 'Users can insert own profile'
  ) THEN
    CREATE POLICY "Users can insert own profile"
      ON public.user_profiles
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = id);
  END IF;
END $$;
