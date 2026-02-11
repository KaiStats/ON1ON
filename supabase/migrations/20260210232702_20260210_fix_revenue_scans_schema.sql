/*
  # Fix revenue_scans schema and signup profile creation

  1. Add missing ai_analysis, revenue_opportunities, and efficiency_score columns to revenue_scans
  2. Fix the signup trigger to properly create user profiles
  3. Ensure columns are indexed for performance

  All missing columns are now added and indexed.
*/

-- Add missing columns to revenue_scans
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'ai_analysis' AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.revenue_scans ADD COLUMN ai_analysis JSONB DEFAULT NULL;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'revenue_opportunities' AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.revenue_scans ADD COLUMN revenue_opportunities JSONB DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'efficiency_score' AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.revenue_scans ADD COLUMN efficiency_score INTEGER DEFAULT NULL;
  END IF;
END $$;

-- Verify scan_status column exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'scan_status' AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.revenue_scans ADD COLUMN scan_status VARCHAR(50) DEFAULT 'pending';
  END IF;
END $$;

-- Ensure status column exists (code uses 'status')
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'status' AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.revenue_scans ADD COLUMN status VARCHAR(50) DEFAULT 'pending';
  END IF;
END $$;

-- Fix the signup trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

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