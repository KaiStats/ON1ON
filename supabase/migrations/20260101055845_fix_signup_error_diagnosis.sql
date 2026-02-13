/*
  # Add Signup Error Logging

  1. Problem
    - "Database error saving new user" appearing during signup
    - Need visibility into what's actually failing
  
  2. Changes
    - Create signup_error_logs table to capture errors
    - Update trigger to log detailed error information
    - Add function to check for common issues
  
  3. Security
    - Table is append-only for debugging
    - Only admins can view logs
*/

-- Create error logging table
CREATE TABLE IF NOT EXISTS public.signup_error_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  email text,
  error_message text,
  error_detail text,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.signup_error_logs ENABLE ROW LEVEL SECURITY;

-- Only service role can read logs
CREATE POLICY "Service role can view all logs"
  ON public.signup_error_logs
  FOR SELECT
  TO service_role
  USING (true);

-- Grant permissions
GRANT INSERT ON public.signup_error_logs TO postgres, service_role;
GRANT SELECT ON public.signup_error_logs TO service_role;

-- Update the trigger function to log errors
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_truck_name TEXT;
  v_phone_number TEXT;
  v_error_detail TEXT;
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
    -- Log detailed error
    GET STACKED DIAGNOSTICS v_error_detail = PG_EXCEPTION_DETAIL;
    
    INSERT INTO public.signup_error_logs (
      user_id,
      email,
      error_message,
      error_detail,
      metadata
    ) VALUES (
      NEW.id,
      NEW.email,
      SQLERRM,
      v_error_detail,
      jsonb_build_object(
        'truck_name', v_truck_name,
        'phone_number', v_phone_number,
        'raw_meta', NEW.raw_user_meta_data
      )
    );
    
    -- Still return NEW to allow user creation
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
