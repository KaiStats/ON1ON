/*
  # Fix signup profile creation trigger

  1. Update handle_new_user function to ensure profile creation works
  2. Simplify logic and add better error handling
*/

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  v_truck_name TEXT;
  v_phone_number TEXT;
BEGIN
  v_truck_name := COALESCE(NEW.raw_user_meta_data->>'truck_name', 'My Truck');
  v_phone_number := COALESCE(NEW.raw_user_meta_data->>'phone_number', '');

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
    truck_name = EXCLUDED.truck_name,
    phone_number = EXCLUDED.phone_number,
    updated_at = NOW();

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE LOG 'Error creating user profile for %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
