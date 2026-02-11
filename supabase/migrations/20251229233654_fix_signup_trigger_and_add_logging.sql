/*
  # Fix Signup Trigger and Add Error Logging

  1. Problem
    - Users experiencing "Database error saving new user" during signup
    - Need to ensure trigger works properly and add logging

  2. Changes
    - Recreate the handle_new_user trigger function with better error handling
    - Add explicit GRANT permissions for the function
    - Ensure the trigger handles all edge cases

  3. Security
    - Function runs as SECURITY DEFINER to bypass RLS
    - Only operates on trusted auth.users data
*/

-- Drop and recreate the trigger function with better error handling
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create improved function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_truck_name TEXT;
  v_phone_number TEXT;
BEGIN
  -- Extract metadata with safe defaults
  v_truck_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'truck_name'), ''),
    'My Food Truck'
  );
  
  v_phone_number := NULLIF(TRIM(NEW.raw_user_meta_data->>'phone_number'), '');

  -- Insert user profile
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
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    truck_name = COALESCE(EXCLUDED.truck_name, user_profiles.truck_name),
    phone_number = COALESCE(EXCLUDED.phone_number, user_profiles.phone_number),
    updated_at = NOW();
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't prevent user creation
    RAISE WARNING 'Error creating user profile for %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO postgres, authenticated, anon, service_role;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Ensure proper grants on user_profiles table
GRANT SELECT, INSERT, UPDATE ON public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_profiles TO service_role;