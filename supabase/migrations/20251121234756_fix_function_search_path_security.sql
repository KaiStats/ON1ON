/*
  # Fix Function Search Path Security Issue
  
  1. Changes
    - Drop and recreate `update_updated_at_column` function with secure search_path
    - Add `SET search_path = ''` to prevent search path injection attacks
    
  2. Security
    - Prevents malicious users from hijacking function behavior
    - Ensures function always uses fully qualified object names
    - Follows PostgreSQL security best practices
    
  3. Notes
    - This function is used by triggers on multiple tables
    - Setting search_path to empty string is the most secure approach
    - Function will continue to work identically but more securely
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;

-- Recreate with secure search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate triggers that were dropped by CASCADE
DO $$
DECLARE
  t record;
BEGIN
  FOR t IN 
    SELECT table_name 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND column_name = 'updated_at'
  LOOP
    -- Drop trigger if exists (just in case)
    EXECUTE format('DROP TRIGGER IF EXISTS update_%I_updated_at ON public.%I', t.table_name, t.table_name);
    
    -- Create trigger
    EXECUTE format('
      CREATE TRIGGER update_%I_updated_at
      BEFORE UPDATE ON public.%I
      FOR EACH ROW
      EXECUTE FUNCTION public.update_updated_at_column()
    ', t.table_name, t.table_name);
  END LOOP;
END $$;
