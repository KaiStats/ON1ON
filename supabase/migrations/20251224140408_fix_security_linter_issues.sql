/*
  # Fix Security Linter Issues

  1. RLS on Admin Tables
    - Enable RLS on admin_users and admin_users_audit if they exist
    - These tables appear in linter but may not exist (stale cache)

  2. Function Search Path Security
    - Fix mutable search_path on admin functions if they exist
    
  3. Notes
    - If tables/functions don't exist, these are phantom warnings from stale linter cache
    - Anonymous access warnings are mostly intentional (chat_inquiries, public data)
    - Leaked password protection requires Auth config change, not SQL migration
*/

-- Enable RLS on admin_users if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename = 'admin_users'
  ) THEN
    ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
    
    -- Only allow admins to access admin_users
    DROP POLICY IF EXISTS "Only admins can manage admin users" ON admin_users;
    CREATE POLICY "Only admins can manage admin users"
      ON admin_users
      FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE user_profiles.id = auth.uid()
          AND user_profiles.is_admin = true
        )
      );
  END IF;
END $$;

-- Enable RLS on admin_users_audit if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename = 'admin_users_audit'
  ) THEN
    ALTER TABLE admin_users_audit ENABLE ROW LEVEL SECURITY;
    
    -- Only allow admins to view audit logs
    DROP POLICY IF EXISTS "Only admins can view audit logs" ON admin_users_audit;
    CREATE POLICY "Only admins can view audit logs"
      ON admin_users_audit
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE user_profiles.id = auth.uid()
          AND user_profiles.is_admin = true
        )
      );
  END IF;
END $$;

-- Fix search_path on prevent_delete_last_admin function if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' 
    AND p.proname = 'prevent_delete_last_admin'
  ) THEN
    EXECUTE 'ALTER FUNCTION public.prevent_delete_last_admin() SET search_path = public, pg_temp';
  END IF;
END $$;

-- Fix search_path on is_admin function if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' 
    AND p.proname = 'is_admin'
  ) THEN
    EXECUTE 'ALTER FUNCTION public.is_admin() SET search_path = public, pg_temp';
  END IF;
END $$;

-- Fix search_path on count_admins function if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' 
    AND p.proname = 'count_admins'
  ) THEN
    EXECUTE 'ALTER FUNCTION public.count_admins() SET search_path = public, pg_temp';
  END IF;
END $$;

-- Fix search_path on log_admin_change function if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' 
    AND p.proname = 'log_admin_change'
  ) THEN
    EXECUTE 'ALTER FUNCTION public.log_admin_change() SET search_path = public, pg_temp';
  END IF;
END $$;