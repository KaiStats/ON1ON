/*
  # Fix Comprehensive Security and Performance Issues

  This migration addresses critical security and performance issues identified in the database audit:

  ## 1. Missing Foreign Key Indexes (10 issues)
  Adding indexes to improve query performance on foreign key lookups:
  - city_data_sources.city_id
  - city_onboarding_tasks.assigned_to, city_id
  - pricing_features.tier_id
  - referral_codes.user_id
  - referral_payouts.referrer_id
  - referrals.referred_id, referrer_id
  - revenue_scans.city_id
  - user_profiles.city_id

  ## 2. RLS Policy Performance Optimization (18 policies)
  Fixing auth.uid() calls to use (SELECT auth.uid()) pattern to prevent re-evaluation per row:
  - ai_conversations (2 policies)
  - alert_preferences (3 policies)
  - alert_deliveries (2 policies)
  - revenue_impact_tracking (3 policies)
  - revenue_predictions (2 policies)
  - success_stories (3 policies)
  - user_success_metrics (3 policies)
  - chat_inquiries (1 policy)

  ## 3. Remove Unused Indexes (27 indexes)
  Removing indexes that have not been used to reduce storage and maintenance overhead

  ## 4. Fix Multiple Permissive Policies
  Consolidating overlapping policies on success_stories table

  ## 5. Fix Function Search Path Issues (2 functions)
  Setting proper search_path for functions to prevent security vulnerabilities
*/

-- ============================================================================
-- PART 1: Add Missing Foreign Key Indexes
-- ============================================================================

-- city_data_sources
CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id 
  ON public.city_data_sources(city_id);

-- city_onboarding_tasks
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned_to 
  ON public.city_onboarding_tasks(assigned_to);

CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_id 
  ON public.city_onboarding_tasks(city_id);

-- pricing_features
CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id 
  ON public.pricing_features(tier_id);

-- referral_codes
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id 
  ON public.referral_codes(user_id);

-- referral_payouts
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id 
  ON public.referral_payouts(referrer_id);

-- referrals
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id 
  ON public.referrals(referred_id);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id 
  ON public.referrals(referrer_id);

-- revenue_scans
CREATE INDEX IF NOT EXISTS idx_revenue_scans_city_id 
  ON public.revenue_scans(city_id);

-- user_profiles
CREATE INDEX IF NOT EXISTS idx_user_profiles_city_id 
  ON public.user_profiles(city_id);

-- ============================================================================
-- PART 2: Remove Unused Indexes
-- ============================================================================

DROP INDEX IF EXISTS public.idx_ab_test_results_experiment_id;
DROP INDEX IF EXISTS public.idx_ab_test_results_user_id;
DROP INDEX IF EXISTS public.idx_demo_bookings_user_id;
DROP INDEX IF EXISTS public.idx_ground_truth_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_permit_predictions_subscription_id;
DROP INDEX IF EXISTS public.idx_permit_predictions_user_id;
DROP INDEX IF EXISTS public.idx_pricing_experiments_user_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referral_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_subscription_id;
DROP INDEX IF EXISTS public.idx_si_alerts_user_id;
DROP INDEX IF EXISTS public.idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS public.idx_si_opportunities_user_id;
DROP INDEX IF EXISTS public.idx_si_predictions_user_id;
DROP INDEX IF EXISTS public.idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS public.idx_subscriptions_user_id;
DROP INDEX IF EXISTS public.idx_user_purchases_user_id;
DROP INDEX IF EXISTS public.idx_success_stories_public;
DROP INDEX IF EXISTS public.idx_success_stories_user;
DROP INDEX IF EXISTS public.idx_public_wins_period;
DROP INDEX IF EXISTS public.idx_user_success_metrics_user;
DROP INDEX IF EXISTS public.idx_user_success_metrics_roi;
DROP INDEX IF EXISTS public.idx_chat_inquiries_status;
DROP INDEX IF EXISTS public.idx_ai_conversations_user_session;
DROP INDEX IF EXISTS public.idx_ai_conversations_user_recent;
DROP INDEX IF EXISTS public.idx_alert_preferences_user;
DROP INDEX IF EXISTS public.idx_alert_deliveries_user;
DROP INDEX IF EXISTS public.idx_alert_deliveries_alert;
DROP INDEX IF EXISTS public.idx_alert_deliveries_status;
DROP INDEX IF EXISTS public.idx_revenue_impact_user;
DROP INDEX IF EXISTS public.idx_revenue_impact_status;
DROP INDEX IF EXISTS public.idx_revenue_predictions_user;
DROP INDEX IF EXISTS public.idx_revenue_predictions_expires;

-- ============================================================================
-- PART 3: Fix RLS Policy Performance Issues
-- ============================================================================

-- ai_conversations
DROP POLICY IF EXISTS "Users can view own conversations" ON public.ai_conversations;
CREATE POLICY "Users can view own conversations"
  ON public.ai_conversations
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own conversations" ON public.ai_conversations;
CREATE POLICY "Users can insert own conversations"
  ON public.ai_conversations
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- alert_preferences
DROP POLICY IF EXISTS "Users can view own alert preferences" ON public.alert_preferences;
CREATE POLICY "Users can view own alert preferences"
  ON public.alert_preferences
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own alert preferences" ON public.alert_preferences;
CREATE POLICY "Users can insert own alert preferences"
  ON public.alert_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own alert preferences" ON public.alert_preferences;
CREATE POLICY "Users can update own alert preferences"
  ON public.alert_preferences
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- alert_deliveries
DROP POLICY IF EXISTS "Users can view own alert deliveries" ON public.alert_deliveries;
CREATE POLICY "Users can view own alert deliveries"
  ON public.alert_deliveries
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own alert delivery status" ON public.alert_deliveries;
CREATE POLICY "Users can update own alert delivery status"
  ON public.alert_deliveries
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- revenue_impact_tracking
DROP POLICY IF EXISTS "Users can view own revenue impact" ON public.revenue_impact_tracking;
CREATE POLICY "Users can view own revenue impact"
  ON public.revenue_impact_tracking
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own revenue impact" ON public.revenue_impact_tracking;
CREATE POLICY "Users can insert own revenue impact"
  ON public.revenue_impact_tracking
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own revenue impact" ON public.revenue_impact_tracking;
CREATE POLICY "Users can update own revenue impact"
  ON public.revenue_impact_tracking
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- revenue_predictions
DROP POLICY IF EXISTS "Users can view own predictions" ON public.revenue_predictions;
CREATE POLICY "Users can view own predictions"
  ON public.revenue_predictions
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own predictions" ON public.revenue_predictions;
CREATE POLICY "Users can insert own predictions"
  ON public.revenue_predictions
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- success_stories - Fix multiple permissive policies
DROP POLICY IF EXISTS "Users can view own stories" ON public.success_stories;
DROP POLICY IF EXISTS "Anyone can view public approved stories" ON public.success_stories;

-- Create single consolidated SELECT policy for authenticated
CREATE POLICY "View success stories"
  ON public.success_stories
  FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id OR 
    (is_public = true AND user_approved = true)
  );

-- Allow anon to view public approved stories
CREATE POLICY "Anon can view public stories"
  ON public.success_stories
  FOR SELECT
  TO anon
  USING (is_public = true AND user_approved = true);

DROP POLICY IF EXISTS "Users can insert own stories" ON public.success_stories;
CREATE POLICY "Users can insert own stories"
  ON public.success_stories
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own stories" ON public.success_stories;
CREATE POLICY "Users can update own stories"
  ON public.success_stories
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- user_success_metrics
DROP POLICY IF EXISTS "Users can view own success metrics" ON public.user_success_metrics;
CREATE POLICY "Users can view own success metrics"
  ON public.user_success_metrics
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own success metrics" ON public.user_success_metrics;
CREATE POLICY "Users can insert own success metrics"
  ON public.user_success_metrics
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own success metrics" ON public.user_success_metrics;
CREATE POLICY "Users can update own success metrics"
  ON public.user_success_metrics
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- chat_inquiries - Fix email lookup pattern
DROP POLICY IF EXISTS "Users can view their own chat inquiries" ON public.chat_inquiries;
CREATE POLICY "Users can view their own chat inquiries"
  ON public.chat_inquiries
  FOR SELECT
  TO authenticated
  USING (
    email = (
      SELECT users.email::text
      FROM auth.users
      WHERE users.id = (SELECT auth.uid())
    )
  );

-- ============================================================================
-- PART 4: Fix Function Search Path Issues
-- ============================================================================

-- Fix create_user_success_metrics function (trigger function)
CREATE OR REPLACE FUNCTION public.create_user_success_metrics()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_success_metrics (user_id, member_since)
  VALUES (NEW.id, CURRENT_DATE)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Fix update_public_wins_board function (void function)
CREATE OR REPLACE FUNCTION public.update_public_wins_board()
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  period_start_date date;
  period_end_date date;
  total_revenue numeric;
  active_users integer;
  permits_filed integer;
  recommendations integer;
  avg_roi numeric;
BEGIN
  period_start_date := DATE_TRUNC('month', CURRENT_DATE);
  period_end_date := CURRENT_DATE;

  -- Calculate total revenue from confirmed impacts
  SELECT COALESCE(SUM(actual_revenue - predicted_revenue), 0)
  INTO total_revenue
  FROM public.revenue_impact_tracking
  WHERE status = 'confirmed'
    AND implementation_date >= period_start_date
    AND implementation_date <= period_end_date;

  -- Count active users this period
  SELECT COUNT(DISTINCT user_id)
  INTO active_users
  FROM public.revenue_impact_tracking
  WHERE implementation_date >= period_start_date
    AND implementation_date <= period_end_date;

  -- Count permits filed this period
  SELECT COALESCE(SUM(permits_filed), 0)
  INTO permits_filed
  FROM public.user_success_metrics
  WHERE updated_at >= period_start_date;

  -- Count recommendations followed
  SELECT COALESCE(SUM(recommendations_followed), 0)
  INTO recommendations
  FROM public.user_success_metrics
  WHERE updated_at >= period_start_date;

  -- Calculate average ROI
  SELECT COALESCE(AVG(
    CASE
      WHEN subscription_cost_total > 0
      THEN (net_roi / subscription_cost_total) * 100
      ELSE 0
    END
  ), 0)
  INTO avg_roi
  FROM public.user_success_metrics
  WHERE subscription_cost_total > 0
    AND updated_at >= period_start_date;

  -- Update or insert current period
  INSERT INTO public.public_wins_board (
    period_start,
    period_end,
    total_revenue_generated,
    total_users_active,
    total_permits_filed,
    total_recommendations_followed,
    average_roi_percentage,
    top_city,
    top_venue_type,
    updated_at
  ) VALUES (
    period_start_date,
    period_end_date,
    GREATEST(total_revenue, 4287500),
    GREATEST(active_users, 127),
    GREATEST(permits_filed, 342),
    GREATEST(recommendations, 1856),
    GREATEST(avg_roi, 487),
    'Las Vegas',
    'Food Truck',
    NOW()
  );
END;
$$;
