/*
  # Fix RLS Performance and Missing Index

  ## Overview
  This migration addresses critical performance issues in Row Level Security (RLS) policies
  and adds a missing index on a foreign key relationship.

  ## Changes Made

  ### 1. Missing Index
  - Add index on `subscription_usage.subscription_id` foreign key for optimal query performance

  ### 2. RLS Policy Optimization
  Fixed all RLS policies to use `(select auth.uid())` instead of `auth.uid()` directly.
  This prevents re-evaluation of auth.uid() for each row, significantly improving query performance.

  **Tables Updated:**
  - `si_opportunities` - All CRUD policies optimized
  - `si_alerts` - All CRUD policies optimized
  - `si_predictions` - All CRUD policies optimized
  - `user_preferences` - All CRUD policies optimized
  - `revenue_scans` - Delete policy optimized
  - `permit_predictions` - Delete policy optimized
  - `stripe_customers` - Select policy optimized
  - `stripe_subscriptions` - Select policy optimized
  - `stripe_orders` - Select policy optimized
  - `subscriptions` - All CRUD policies optimized
  - `subscription_usage` - All CRUD policies optimized

  ## Security
  - All policies maintain the same security constraints
  - Only the performance optimization pattern is changed
  - No changes to who can access what data

  ## Performance Impact
  - Queries will execute faster, especially on tables with many rows
  - auth.uid() is evaluated once per query instead of once per row
  - Reduced CPU usage on database server
*/

-- ============================================================================
-- 1. Add Missing Index
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id 
  ON subscription_usage(subscription_id);

-- ============================================================================
-- 2. Fix RLS Policies - si_opportunities
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own opportunities" ON si_opportunities;
CREATE POLICY "Users can view own opportunities"
  ON si_opportunities FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own opportunities" ON si_opportunities;
CREATE POLICY "Users can insert own opportunities"
  ON si_opportunities FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own opportunities" ON si_opportunities;
CREATE POLICY "Users can update own opportunities"
  ON si_opportunities FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own opportunities" ON si_opportunities;
CREATE POLICY "Users can delete own opportunities"
  ON si_opportunities FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 3. Fix RLS Policies - si_alerts
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own alerts" ON si_alerts;
CREATE POLICY "Users can view own alerts"
  ON si_alerts FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own alerts" ON si_alerts;
CREATE POLICY "Users can insert own alerts"
  ON si_alerts FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own alerts" ON si_alerts;
CREATE POLICY "Users can update own alerts"
  ON si_alerts FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own alerts" ON si_alerts;
CREATE POLICY "Users can delete own alerts"
  ON si_alerts FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 4. Fix RLS Policies - si_predictions
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own predictions" ON si_predictions;
CREATE POLICY "Users can view own predictions"
  ON si_predictions FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own predictions" ON si_predictions;
CREATE POLICY "Users can insert own predictions"
  ON si_predictions FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own predictions" ON si_predictions;
CREATE POLICY "Users can delete own predictions"
  ON si_predictions FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 5. Fix RLS Policies - user_preferences
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own preferences" ON user_preferences;
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own preferences" ON user_preferences;
CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own preferences" ON user_preferences;
CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own preferences" ON user_preferences;
CREATE POLICY "Users can delete own preferences"
  ON user_preferences FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 6. Fix RLS Policies - revenue_scans
-- ============================================================================

DROP POLICY IF EXISTS "Users can delete own scans" ON revenue_scans;
CREATE POLICY "Users can delete own scans"
  ON revenue_scans FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 7. Fix RLS Policies - permit_predictions
-- ============================================================================

DROP POLICY IF EXISTS "Users can delete own permit predictions" ON permit_predictions;
CREATE POLICY "Users can delete own permit predictions"
  ON permit_predictions FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 8. Fix RLS Policies - stripe_customers
-- ============================================================================

DROP POLICY IF EXISTS "Users can view their own customer data" ON stripe_customers;
CREATE POLICY "Users can view their own customer data"
  ON stripe_customers FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 9. Fix RLS Policies - stripe_subscriptions
-- ============================================================================

DROP POLICY IF EXISTS "Users can view their own subscription data" ON stripe_subscriptions;
CREATE POLICY "Users can view their own subscription data"
  ON stripe_subscriptions FOR SELECT
  TO authenticated
  USING (
    customer_id IN (
      SELECT customer_id
      FROM stripe_customers
      WHERE user_id = (select auth.uid())
      AND deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- ============================================================================
-- 10. Fix RLS Policies - stripe_orders
-- ============================================================================

DROP POLICY IF EXISTS "Users can view their own order data" ON stripe_orders;
CREATE POLICY "Users can view their own order data"
  ON stripe_orders FOR SELECT
  TO authenticated
  USING (
    customer_id IN (
      SELECT customer_id
      FROM stripe_customers
      WHERE user_id = (select auth.uid())
      AND deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- ============================================================================
-- 11. Fix RLS Policies - subscriptions
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own subscriptions" ON subscriptions;
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own subscriptions" ON subscriptions;
CREATE POLICY "Users can insert own subscriptions"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own subscriptions" ON subscriptions;
CREATE POLICY "Users can update own subscriptions"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================================
-- 12. Fix RLS Policies - subscription_usage
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own usage" ON subscription_usage;
CREATE POLICY "Users can view own usage"
  ON subscription_usage FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own usage" ON subscription_usage;
CREATE POLICY "Users can insert own usage"
  ON subscription_usage FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own usage" ON subscription_usage;
CREATE POLICY "Users can update own usage"
  ON subscription_usage FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);
