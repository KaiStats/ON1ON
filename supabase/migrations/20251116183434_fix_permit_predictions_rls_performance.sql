/*
  # Fix RLS Performance and Security Issues for permit_predictions

  This migration addresses critical security and performance issues:

  1. RLS Performance Optimization
    - Replace `auth.uid()` with `(select auth.uid())` in all RLS policies
    - This prevents re-evaluation of auth.uid() for each row, improving query performance at scale
    - Affects 3 policies: INSERT, SELECT, and UPDATE on permit_predictions table

  2. Function Security Fix
    - Set explicit search_path for update_permit_predictions_updated_at() function
    - Prevents security vulnerabilities from search_path manipulation
    - Makes the function immutable with respect to search_path changes

  3. Index Cleanup
    - Keep user_id index (needed for RLS policy checks and user queries)
    - Remove prediction_id index (unique constraint already provides this)
    - Remove created_at index (not used frequently enough to justify overhead)
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can create own predictions" ON permit_predictions;
DROP POLICY IF EXISTS "Users can view own predictions" ON permit_predictions;
DROP POLICY IF EXISTS "Users can update own predictions" ON permit_predictions;

-- Create optimized policies with (select auth.uid())
CREATE POLICY "Users can create own predictions"
  ON permit_predictions
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view own predictions"
  ON permit_predictions
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own predictions"
  ON permit_predictions
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Fix function security with explicit search_path
CREATE OR REPLACE FUNCTION update_permit_predictions_updated_at()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Remove unused indexes (keeping user_id for RLS performance)
DROP INDEX IF EXISTS permit_predictions_prediction_id_idx;
DROP INDEX IF EXISTS permit_predictions_created_at_idx;