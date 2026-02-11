/*
  # Fix User Profile Creation on Signup

  ## Problem
  Users cannot sign up because the INSERT policy requires authentication,
  but users aren't authenticated until after email confirmation.

  ## Solution
  Create a database trigger that automatically creates a user_profile
  when a new user signs up in auth.users. This runs with elevated permissions
  and bypasses RLS, ensuring profiles are created regardless of email confirmation status.

  ## Changes
  1. Create trigger function to auto-create profile from auth.users metadata
  2. Attach trigger to auth.users table on INSERT
  3. Handle existing profiles gracefully (UPSERT behavior)

  ## Security
  - Trigger runs with SECURITY DEFINER to bypass RLS
  - Only creates profiles for users in auth.users (trusted source)
  - Uses metadata from Supabase Auth which is server-side controlled
*/

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create function to handle new user signups
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, truck_name, phone_number)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'truck_name', 'My Food Truck'),
    NEW.raw_user_meta_data->>'phone_number'
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Create trigger on auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
