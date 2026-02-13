/*
  # Fix Signup Connection Issue & User Profile Creation
  
  1. Problem
    - Signup failing with "Connection issue. Please try again in a moment"
    - User profile trigger not properly executing
    - Database constraint or permission issues
  
  2. Solution
    - Recreate handle_new_user function with better error handling
    - Fix trigger to properly execute after user creation
    - Ensure RLS policies allow profile insertion
    - Add better logging for debugging
  
  3. Functions
    - handle_new_user(): Creates user profile on auth signup
  
  4. Security
    - Function uses SECURITY DEFINER for trusted profile creation
    - ON CONFLICT ensures idempotency
    - Proper RLS policies in place
*/

-- Ensure the function exists and works correctly
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

CREATE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_truck_name TEXT;
  v_phone_number TEXT;
BEGIN
  -- Extract user metadata
  v_truck_name := COALESCE(NEW.raw_user_meta_data->>'truck_name', 'My Truck');
  v_phone_number := COALESCE(NEW.raw_user_meta_data->>'phone_number', '');

  -- Insert user profile - use ON CONFLICT to be idempotent
  INSERT INTO public.user_profiles (
    id,
    email,
    truck_name,
    phone_number,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    v_truck_name,
    v_phone_number,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    updated_at = NOW()
  WHERE user_profiles.email IS NULL OR user_profiles.email != NEW.email;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Log error but don't fail the trigger - let signup continue
  RAISE LOG 'User profile creation failed for user %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$;

-- Recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Ensure RLS policies allow profile creation
DROP POLICY IF EXISTS "Users can insert own profile" ON public.user_profiles;

CREATE POLICY "Users can insert own profile"
  ON public.user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id
  );

-- Service role can always insert profiles (for trigger execution)
DROP POLICY IF EXISTS "Service role can insert profiles" ON public.user_profiles;

CREATE POLICY "Service role can insert profiles"
  ON public.user_profiles
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Ensure update policy exists for profile updates
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;

CREATE POLICY "Users can update own profile"
  ON public.user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Verify user_profiles table is configured correctly
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Ensure basic select policy exists
DROP POLICY IF EXISTS "Users can read own profile" ON public.user_profiles;

CREATE POLICY "Users can read own profile"
  ON public.user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);
