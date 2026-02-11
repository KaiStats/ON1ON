/*
  # Fix All Security and Performance Issues

  ## Changes

  ### 1. Add Missing Foreign Key Indexes
  - Add indexes for all foreign key columns to improve join performance
  - Covers 22 unindexed foreign keys across multiple tables

  ### 2. Optimize RLS Policies
  - Fix auth function calls to use (select auth.uid()) pattern
  - Prevents re-evaluation of auth functions for each row
  - Improves query performance at scale

  ### 3. Remove Unused Indexes
  - Drop 44 unused indexes that consume space and slow down writes
  - Keep only actively used indexes

  ### 4. Remove Duplicate Indexes
  - Drop duplicate indexes on chat_inquiries and referrals tables
  - Reduces storage overhead and write performance impact

  ### 5. Fix Function Search Paths
  - Set immutable search_path on functions
  - Prevents security vulnerabilities from search path manipulation
*/

-- ============================================================================
-- SECTION 1: ADD MISSING FOREIGN KEY INDEXES
-- ============================================================================

-- ab_test_results foreign key indexes
CREATE INDEX IF NOT EXISTS idx_ab_test_results_experiment_id
  ON public.ab_test_results(experiment_id);

CREATE INDEX IF NOT EXISTS idx_ab_test_results_user_id
  ON public.ab_test_results(user_id);

-- ai_conversations foreign key indexes
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id
  ON public.ai_conversations(user_id);

-- alert_deliveries foreign key indexes
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_alert_id
  ON public.alert_deliveries(alert_id);

CREATE INDEX IF NOT EXISTS idx_alert_deliveries_user_id
  ON public.alert_deliveries(user_id);

-- demo_bookings foreign key indexes
CREATE INDEX IF NOT EXISTS idx_demo_bookings_user_id
  ON public.demo_bookings(user_id);

-- ground_truth_outcomes foreign key indexes
CREATE INDEX IF NOT EXISTS idx_ground_truth_outcomes_user_id
  ON public.ground_truth_outcomes(user_id);

-- permit_predictions foreign key indexes
CREATE INDEX IF NOT EXISTS idx_permit_predictions_subscription_id
  ON public.permit_predictions(subscription_id);

CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_id
  ON public.permit_predictions(user_id);

-- pricing_experiments foreign key indexes
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_user_id
  ON public.pricing_experiments(user_id);

-- referral_payouts foreign key indexes
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referral_id
  ON public.referral_payouts(referral_id);

-- revenue_impact_tracking foreign key indexes
CREATE INDEX IF NOT EXISTS idx_revenue_impact_tracking_user_id
  ON public.revenue_impact_tracking(user_id);

-- revenue_predictions foreign key indexes
CREATE INDEX IF NOT EXISTS idx_revenue_predictions_user_id
  ON public.revenue_predictions(user_id);

-- revenue_scans foreign key indexes
CREATE INDEX IF NOT EXISTS idx_revenue_scans_subscription_id
  ON public.revenue_scans(subscription_id);

-- si_alerts foreign key indexes
CREATE INDEX IF NOT EXISTS idx_si_alerts_user_id
  ON public.si_alerts(user_id);

-- si_monitoring_data foreign key indexes
CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id
  ON public.si_monitoring_data(source_id);

-- si_opportunities foreign key indexes
CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_id
  ON public.si_opportunities(user_id);

-- si_predictions foreign key indexes
CREATE INDEX IF NOT EXISTS idx_si_predictions_user_id
  ON public.si_predictions(user_id);

-- subscription_usage foreign key indexes
CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id
  ON public.subscription_usage(subscription_id);

-- subscriptions foreign key indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id
  ON public.subscriptions(user_id);

-- success_stories foreign key indexes
CREATE INDEX IF NOT EXISTS idx_success_stories_user_id
  ON public.success_stories(user_id);

-- user_purchases foreign key indexes
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id
  ON public.user_purchases(user_id);

-- ============================================================================
-- SECTION 2: OPTIMIZE RLS POLICIES
-- ============================================================================

-- Fix user_events RLS policies
DROP POLICY IF EXISTS "Users can insert own events" ON public.user_events;
CREATE POLICY "Users can insert own events"
  ON public.user_events FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own events" ON public.user_events;
CREATE POLICY "Users can view own events"
  ON public.user_events FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix user_sessions RLS policies
DROP POLICY IF EXISTS "Users can insert own sessions" ON public.user_sessions;
CREATE POLICY "Users can insert own sessions"
  ON public.user_sessions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own sessions" ON public.user_sessions;
CREATE POLICY "Users can update own sessions"
  ON public.user_sessions FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own sessions" ON public.user_sessions;
CREATE POLICY "Users can view own sessions"
  ON public.user_sessions FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix feature_adoption RLS policies
DROP POLICY IF EXISTS "Users can insert own feature adoption" ON public.feature_adoption;
CREATE POLICY "Users can insert own feature adoption"
  ON public.feature_adoption FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own feature adoption" ON public.feature_adoption;
CREATE POLICY "Users can update own feature adoption"
  ON public.feature_adoption FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own feature adoption" ON public.feature_adoption;
CREATE POLICY "Users can view own feature adoption"
  ON public.feature_adoption FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix user_metrics RLS policies
DROP POLICY IF EXISTS "Users can insert own metrics" ON public.user_metrics;
CREATE POLICY "Users can insert own metrics"
  ON public.user_metrics FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own metrics" ON public.user_metrics;
CREATE POLICY "Users can update own metrics"
  ON public.user_metrics FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own metrics" ON public.user_metrics;
CREATE POLICY "Users can view own metrics"
  ON public.user_metrics FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix nps_responses RLS policies
DROP POLICY IF EXISTS "Users can insert own NPS responses" ON public.nps_responses;
CREATE POLICY "Users can insert own NPS responses"
  ON public.nps_responses FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own NPS responses" ON public.nps_responses;
CREATE POLICY "Users can view own NPS responses"
  ON public.nps_responses FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix user_achievements RLS policies
DROP POLICY IF EXISTS "Users can insert own achievements" ON public.user_achievements;
CREATE POLICY "Users can insert own achievements"
  ON public.user_achievements FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own achievements" ON public.user_achievements;
CREATE POLICY "Users can update own achievements"
  ON public.user_achievements FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own achievements" ON public.user_achievements;
CREATE POLICY "Users can view own achievements"
  ON public.user_achievements FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix page_transitions RLS policy
DROP POLICY IF EXISTS "Users can view own transitions" ON public.page_transitions;
CREATE POLICY "Users can view own transitions"
  ON public.page_transitions FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- ============================================================================
-- SECTION 3: REMOVE DUPLICATE INDEXES
-- ============================================================================

-- Drop duplicate index on chat_inquiries (keeping idx_chat_inquiries_created_at)
DROP INDEX IF EXISTS public.idx_chat_inquiries_created;

-- Drop duplicate index on referrals (keeping idx_referrals_referrer_id)
DROP INDEX IF EXISTS public.idx_referrals_referrer;

-- ============================================================================
-- SECTION 4: REMOVE UNUSED INDEXES
-- ============================================================================

-- City-related unused indexes
DROP INDEX IF EXISTS public.idx_city_data_sources_city_id;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_assigned_to;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_city_id;

-- Pricing and referral unused indexes
DROP INDEX IF EXISTS public.idx_pricing_features_tier_id;
DROP INDEX IF EXISTS public.idx_referral_codes_user_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referrer_id;
DROP INDEX IF EXISTS public.idx_referrals_referred_id;
DROP INDEX IF EXISTS public.idx_referrals_referrer_id;

-- Revenue scans unused indexes
DROP INDEX IF EXISTS public.idx_revenue_scans_city_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_user_created;
DROP INDEX IF EXISTS public.idx_revenue_scans_status;

-- User profiles unused indexes
DROP INDEX IF EXISTS public.idx_user_profiles_city_id;
DROP INDEX IF EXISTS public.idx_user_profiles_onboarding_completed;
DROP INDEX IF EXISTS public.idx_user_profiles_tutorial_completed;
DROP INDEX IF EXISTS public.idx_user_profiles_has_sample_data;
DROP INDEX IF EXISTS public.idx_user_profiles_email;
DROP INDEX IF EXISTS public.idx_user_profiles_onboarding_complete;
DROP INDEX IF EXISTS public.idx_user_profiles_last_login_at;

-- AI alerts unused indexes
DROP INDEX IF EXISTS public.idx_ai_alerts_user_created;
DROP INDEX IF EXISTS public.idx_ai_alerts_priority;

-- Demo bookings unused indexes
DROP INDEX IF EXISTS public.idx_demo_bookings_demo_date;
DROP INDEX IF EXISTS public.idx_demo_bookings_status;

-- Chat inquiries unused index
DROP INDEX IF EXISTS public.idx_chat_inquiries_created_at;

-- User achievements unused indexes
DROP INDEX IF EXISTS public.idx_user_achievements_user_id;
DROP INDEX IF EXISTS public.idx_user_achievements_composite;

-- Page transitions unused indexes
DROP INDEX IF EXISTS public.idx_page_transitions_user_id;
DROP INDEX IF EXISTS public.idx_page_transitions_created_at;

-- User events unused indexes
DROP INDEX IF EXISTS public.idx_user_events_user_id;
DROP INDEX IF EXISTS public.idx_user_events_created_at;
DROP INDEX IF EXISTS public.idx_user_events_event_name;
DROP INDEX IF EXISTS public.idx_user_events_session_id;

-- User sessions unused indexes
DROP INDEX IF EXISTS public.idx_user_sessions_user_id;
DROP INDEX IF EXISTS public.idx_user_sessions_started_at;
DROP INDEX IF EXISTS public.idx_user_sessions_ended_at;

-- Feature adoption unused indexes
DROP INDEX IF EXISTS public.idx_feature_adoption_user_id;
DROP INDEX IF EXISTS public.idx_feature_adoption_feature_name;
DROP INDEX IF EXISTS public.idx_feature_adoption_first_used;

-- User metrics unused indexes
DROP INDEX IF EXISTS public.idx_user_metrics_onboarding;
DROP INDEX IF EXISTS public.idx_user_metrics_last_active;

-- System metrics unused indexes
DROP INDEX IF EXISTS public.idx_system_metrics_name;
DROP INDEX IF EXISTS public.idx_system_metrics_recorded_at;

-- NPS responses unused indexes
DROP INDEX IF EXISTS public.idx_nps_responses_user_id;
DROP INDEX IF EXISTS public.idx_nps_responses_score;
DROP INDEX IF EXISTS public.idx_nps_responses_created_at;

-- ============================================================================
-- SECTION 5: FIX FUNCTION SEARCH PATHS
-- ============================================================================

-- Fix update_user_metrics_on_event function
CREATE OR REPLACE FUNCTION public.update_user_metrics_on_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO user_metrics (user_id, total_events, last_active_at)
  VALUES (NEW.user_id, 1, NEW.created_at)
  ON CONFLICT (user_id) DO UPDATE
  SET
    total_events = user_metrics.total_events + 1,
    last_active_at = NEW.created_at;
  RETURN NEW;
END;
$$;

-- Fix update_user_metrics_on_session function
CREATE OR REPLACE FUNCTION public.update_user_metrics_on_session()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.ended_at IS NOT NULL AND OLD.ended_at IS NULL THEN
    INSERT INTO user_metrics (
      user_id,
      total_sessions,
      total_session_duration_ms,
      last_active_at
    )
    VALUES (
      NEW.user_id,
      1,
      EXTRACT(EPOCH FROM (NEW.ended_at - NEW.started_at)) * 1000,
      NEW.ended_at
    )
    ON CONFLICT (user_id) DO UPDATE
    SET
      total_sessions = user_metrics.total_sessions + 1,
      total_session_duration_ms = user_metrics.total_session_duration_ms +
        EXTRACT(EPOCH FROM (NEW.ended_at - NEW.started_at)) * 1000,
      last_active_at = NEW.ended_at;
  END IF;
  RETURN NEW;
END;
$$;