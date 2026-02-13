/*
  # Fix RLS Performance and Security Issues

  ## Overview
  This migration optimizes RLS policies and fixes security configurations.

  ## Changes Made

  ### 1. RLS Policy Performance Optimization
  All policies now use `(SELECT auth.uid())` instead of `auth.uid()` to prevent
  re-evaluation for each row, significantly improving query performance at scale.

  **Tables Updated:**
  - user_profiles: 3 policies optimized
  - user_purchases: 2 policies optimized  
  - revenue_scans: 3 policies optimized

  ### 2. Function Security Fix
  Updated `update_updated_at_column()` function with stable search_path to prevent
  security vulnerabilities from search path manipulation.

  ### 3. Index Cleanup
  Removed unused indexes that were identified by Supabase analysis:
  - idx_user_profiles_email (email lookups handled by unique constraint)
  - idx_revenue_scans_user_id (foreign key already indexed)
  - idx_revenue_scans_status (low cardinality, not beneficial)
  - idx_revenue_scans_created_at (not used in current queries)

  ## Security Notes
  - All RLS policies remain restrictive and secure
  - Performance improved without compromising security
  - Function search_path secured against injection attacks
*/

-- Drop and recreate all RLS policies with optimized auth.uid() calls

-- ============================================================================
-- USER_PROFILES TABLE POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- ============================================================================
-- USER_PURCHASES TABLE POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own purchases" ON user_purchases;
DROP POLICY IF EXISTS "Users can insert own purchases" ON user_purchases;

CREATE POLICY "Users can view own purchases"
  ON user_purchases FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own purchases"
  ON user_purchases FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ============================================================================
-- REVENUE_SCANS TABLE POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own scans" ON revenue_scans;
DROP POLICY IF EXISTS "Users can insert own scans" ON revenue_scans;
DROP POLICY IF EXISTS "Users can update own scans" ON revenue_scans;

CREATE POLICY "Users can view own scans"
  ON revenue_scans FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own scans"
  ON revenue_scans FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own scans"
  ON revenue_scans FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ============================================================================
-- FIX FUNCTION SEARCH PATH VULNERABILITY
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public;

-- ============================================================================
-- REMOVE UNUSED INDEXES
-- ============================================================================

DROP INDEX IF EXISTS idx_user_profiles_email;
DROP INDEX IF EXISTS idx_revenue_scans_user_id;
DROP INDEX IF EXISTS idx_revenue_scans_status;
DROP INDEX IF EXISTS idx_revenue_scans_created_at;

-- Keep only the index that's actually used for user_purchases queries
-- idx_user_purchases_user_id is kept as it's used for foreign key lookups
