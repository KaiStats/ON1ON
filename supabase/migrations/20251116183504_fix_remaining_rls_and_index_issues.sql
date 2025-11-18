/*
  # Fix Remaining RLS and Index Performance Issues

  This migration addresses performance and security issues across multiple tables:

  1. Revenue Scans Table
    - Fix RLS policies to use (select auth.uid()) instead of auth.uid()
    - Remove unused indexes (status, created_at, email_sent_at)
    - Keep user_id index for RLS performance

  2. Market Intelligence Cache Table
    - Remove redundant cache_key index (UNIQUE constraint already provides this)
    - Keep created_at index as it's used for cache expiry cleanup

  3. Function Security
    - Fix update_updated_at_column() function with explicit search_path

  ## Why Keep Some Indexes
  - user_id indexes: Required for RLS policy performance
  - created_at on cache table: Used for TTL/expiry queries
  - UNIQUE constraints: Already provide index functionality

  ## Why Remove Others
  - status index: Not queried frequently enough
  - email_sent_at: Partial index overhead not justified by usage
  - Duplicate indexes: UNIQUE constraints already indexed
*/

-- Fix revenue_scans RLS policies
DROP POLICY IF EXISTS "Users can view own scans" ON revenue_scans;
DROP POLICY IF EXISTS "Users can insert own scans" ON revenue_scans;
DROP POLICY IF EXISTS "Users can update own scans" ON revenue_scans;

CREATE POLICY "Users can view own scans"
  ON revenue_scans FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own scans"
  ON revenue_scans FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own scans"
  ON revenue_scans FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Remove unused indexes on revenue_scans
DROP INDEX IF EXISTS idx_revenue_scans_status;
DROP INDEX IF EXISTS idx_revenue_scans_created_at;
DROP INDEX IF EXISTS idx_revenue_scans_email_sent_at;

-- Remove redundant index on market_intelligence_cache (UNIQUE constraint already provides index)
DROP INDEX IF EXISTS idx_market_cache_key;

-- Fix update_updated_at_column function security if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'update_updated_at_column'
  ) THEN
    EXECUTE '
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER 
      SECURITY DEFINER
      SET search_path = public, pg_temp
      AS $func$
      BEGIN
        NEW.updated_at = now();
        RETURN NEW;
      END;
      $func$ LANGUAGE plpgsql;
    ';
  END IF;
END $$;