/*
  # Fix Critical Security and Performance Issues
  
  1. Performance Improvements
    - Add missing indexes for 56 foreign key columns across 33 tables
    - Remove 9 unused indexes that provide no query benefit
    - Fix RLS policy on encryption_audit_log to use subquery pattern
  
  2. Security Fixes
    - Replace overly permissive RLS policies (always true) with proper authorization checks
    - Remove SECURITY DEFINER from performance_metrics_summary view
    - Add proper constraints to prevent unauthorized data insertion
  
  3. Tables with New Indexes
    - ab_test_results, ai_conversations, alert_deliveries
    - autopilot_performance, autopilot_recommendations, autopilot_weekly_reports
    - beta_bug_reports, beta_feature_tracking, beta_feedback, beta_session_analytics, beta_testers
    - city_data_sources, city_onboarding_tasks, competitive_alerts
    - demo_bookings, food_trucks, ground_truth_outcomes
    - implemented_recommendations, notification_history, notification_queue
    - nps_responses, page_transitions, performance_metrics
    - permit_predictions, pricing_experiments, pricing_features
    - referral_codes, referral_payouts, referrals
    - revenue_impact_tracking, revenue_predictions, revenue_scans, revenue_tracking
    - si_alerts, si_opportunities, si_predictions
    - sms_messages, sms_quick_actions
    - subscription_usage, subscriptions, success_stories
    - user_events, user_purchases, user_sessions
  
  4. Removed Unused Indexes
    - Beta bug reports duplicate tracking index
    - City-related indexes on revenue_scans and user_profiles
    - Quick wins lookup index
    - Several timestamp-based indexes
  
  5. Security Policy Updates
    - Fixed page_transitions and performance_metrics insert policies
    - Updated referrals policy to verify authenticated user
    - Restricted system_metrics to service role only
*/

-- ============================================================================
-- PART 1: Add Missing Foreign Key Indexes
-- ============================================================================

-- ab_test_results indexes
CREATE INDEX IF NOT EXISTS idx_ab_test_results_experiment_id 
  ON public.ab_test_results(experiment_id);
CREATE INDEX IF NOT EXISTS idx_ab_test_results_user_id 
  ON public.ab_test_results(user_id);

-- ai_conversations indexes
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id 
  ON public.ai_conversations(user_id);

-- alert_deliveries indexes
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_alert_id 
  ON public.alert_deliveries(alert_id);
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_user_id 
  ON public.alert_deliveries(user_id);

-- autopilot_performance indexes
CREATE INDEX IF NOT EXISTS idx_autopilot_performance_recommendation_id 
  ON public.autopilot_performance(recommendation_id);
CREATE INDEX IF NOT EXISTS idx_autopilot_performance_user_id 
  ON public.autopilot_performance(user_id);

-- autopilot_recommendations indexes
CREATE INDEX IF NOT EXISTS idx_autopilot_recommendations_user_id 
  ON public.autopilot_recommendations(user_id);

-- autopilot_weekly_reports indexes
CREATE INDEX IF NOT EXISTS idx_autopilot_weekly_reports_user_id 
  ON public.autopilot_weekly_reports(user_id);

-- beta_bug_reports indexes
CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_user_id 
  ON public.beta_bug_reports(user_id);

-- beta_feature_tracking indexes
CREATE INDEX IF NOT EXISTS idx_beta_feature_tracking_user_id 
  ON public.beta_feature_tracking(user_id);

-- beta_feedback indexes
CREATE INDEX IF NOT EXISTS idx_beta_feedback_user_id 
  ON public.beta_feedback(user_id);

-- beta_session_analytics indexes
CREATE INDEX IF NOT EXISTS idx_beta_session_analytics_user_id 
  ON public.beta_session_analytics(user_id);

-- beta_testers indexes
CREATE INDEX IF NOT EXISTS idx_beta_testers_user_id 
  ON public.beta_testers(user_id);

-- city_data_sources indexes
CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id 
  ON public.city_data_sources(city_id);

-- city_onboarding_tasks indexes
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned_to 
  ON public.city_onboarding_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_id 
  ON public.city_onboarding_tasks(city_id);

-- competitive_alerts indexes
CREATE INDEX IF NOT EXISTS idx_competitive_alerts_user_id 
  ON public.competitive_alerts(user_id);

-- demo_bookings indexes
CREATE INDEX IF NOT EXISTS idx_demo_bookings_user_id 
  ON public.demo_bookings(user_id);

-- food_trucks indexes
CREATE INDEX IF NOT EXISTS idx_food_trucks_user_id 
  ON public.food_trucks(user_id);

-- ground_truth_outcomes indexes
CREATE INDEX IF NOT EXISTS idx_ground_truth_outcomes_user_id 
  ON public.ground_truth_outcomes(user_id);

-- implemented_recommendations indexes
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_alert_id 
  ON public.implemented_recommendations(alert_id);
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_user_id 
  ON public.implemented_recommendations(user_id);

-- notification_history indexes
CREATE INDEX IF NOT EXISTS idx_notification_history_user_id 
  ON public.notification_history(user_id);

-- notification_queue indexes
CREATE INDEX IF NOT EXISTS idx_notification_queue_alert_id 
  ON public.notification_queue(alert_id);
CREATE INDEX IF NOT EXISTS idx_notification_queue_user_id 
  ON public.notification_queue(user_id);

-- nps_responses indexes
CREATE INDEX IF NOT EXISTS idx_nps_responses_user_id 
  ON public.nps_responses(user_id);

-- page_transitions indexes
CREATE INDEX IF NOT EXISTS idx_page_transitions_user_id 
  ON public.page_transitions(user_id);

-- performance_metrics indexes
CREATE INDEX IF NOT EXISTS idx_performance_metrics_user_id 
  ON public.performance_metrics(user_id);

-- permit_predictions indexes
CREATE INDEX IF NOT EXISTS idx_permit_predictions_subscription_id 
  ON public.permit_predictions(subscription_id);
CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_id 
  ON public.permit_predictions(user_id);

-- pricing_experiments indexes
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_user_id 
  ON public.pricing_experiments(user_id);

-- pricing_features indexes
CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id 
  ON public.pricing_features(tier_id);

-- referral_codes indexes
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id 
  ON public.referral_codes(user_id);

-- referral_payouts indexes
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referral_id 
  ON public.referral_payouts(referral_id);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id 
  ON public.referral_payouts(referrer_id);

-- referrals indexes
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id 
  ON public.referrals(referred_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id 
  ON public.referrals(referrer_id);

-- revenue_impact_tracking indexes
CREATE INDEX IF NOT EXISTS idx_revenue_impact_tracking_user_id 
  ON public.revenue_impact_tracking(user_id);

-- revenue_predictions indexes
CREATE INDEX IF NOT EXISTS idx_revenue_predictions_user_id 
  ON public.revenue_predictions(user_id);

-- revenue_scans indexes
CREATE INDEX IF NOT EXISTS idx_revenue_scans_subscription_id 
  ON public.revenue_scans(subscription_id);

-- revenue_tracking indexes
CREATE INDEX IF NOT EXISTS idx_revenue_tracking_implemented_recommendation_id 
  ON public.revenue_tracking(implemented_recommendation_id);
CREATE INDEX IF NOT EXISTS idx_revenue_tracking_user_id 
  ON public.revenue_tracking(user_id);

-- si_alerts indexes
CREATE INDEX IF NOT EXISTS idx_si_alerts_user_id 
  ON public.si_alerts(user_id);

-- si_opportunities indexes
CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_id 
  ON public.si_opportunities(user_id);

-- si_predictions indexes
CREATE INDEX IF NOT EXISTS idx_si_predictions_user_id 
  ON public.si_predictions(user_id);

-- sms_messages indexes
CREATE INDEX IF NOT EXISTS idx_sms_messages_alert_id 
  ON public.sms_messages(alert_id);
CREATE INDEX IF NOT EXISTS idx_sms_messages_user_id 
  ON public.sms_messages(user_id);

-- sms_quick_actions indexes
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_sms_message_id 
  ON public.sms_quick_actions(sms_message_id);
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_user_id 
  ON public.sms_quick_actions(user_id);

-- subscription_usage indexes
CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id 
  ON public.subscription_usage(subscription_id);

-- subscriptions indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id 
  ON public.subscriptions(user_id);

-- success_stories indexes
CREATE INDEX IF NOT EXISTS idx_success_stories_user_id 
  ON public.success_stories(user_id);

-- user_events indexes
CREATE INDEX IF NOT EXISTS idx_user_events_user_id 
  ON public.user_events(user_id);

-- user_purchases indexes
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id 
  ON public.user_purchases(user_id);

-- user_sessions indexes
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id 
  ON public.user_sessions(user_id);

-- ============================================================================
-- PART 2: Remove Unused Indexes
-- ============================================================================

DROP INDEX IF EXISTS public.idx_beta_bug_reports_duplicate_of;
DROP INDEX IF EXISTS public.idx_revenue_scans_city_id;
DROP INDEX IF EXISTS public.idx_user_profiles_city_id;
DROP INDEX IF EXISTS public.idx_user_quick_wins_quick_win_id;
DROP INDEX IF EXISTS public.idx_chat_inquiries_created_at;
DROP INDEX IF EXISTS public.idx_market_intelligence_cache_created_at;
DROP INDEX IF EXISTS public.idx_si_learning_log_created_at;
DROP INDEX IF EXISTS public.idx_si_monitoring_data_created_at;
DROP INDEX IF EXISTS public.idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS public.idx_encryption_audit_user_created;

-- ============================================================================
-- PART 3: Fix RLS Policy Performance Issue
-- ============================================================================

-- Drop and recreate the encryption_audit_log RLS policy with proper subquery pattern
DROP POLICY IF EXISTS "Users can view own encryption audit logs" ON public.encryption_audit_log;

CREATE POLICY "Users can view own encryption audit logs"
  ON public.encryption_audit_log
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ============================================================================
-- PART 4: Fix Security Definer View
-- ============================================================================

-- Recreate performance_metrics_summary view without SECURITY DEFINER
DROP VIEW IF EXISTS public.performance_metrics_summary;

CREATE VIEW public.performance_metrics_summary AS
SELECT 
  user_id,
  DATE(created_at) as metric_date,
  AVG(value) as avg_value,
  COUNT(*) as metric_count
FROM public.performance_metrics
GROUP BY user_id, DATE(created_at);

-- ============================================================================
-- PART 5: Fix Overly Permissive RLS Policies
-- ============================================================================

-- Fix page_transitions - only allow authenticated users to insert their own data
DROP POLICY IF EXISTS "Anyone can insert page transitions" ON public.page_transitions;

CREATE POLICY "Users can insert own page transitions"
  ON public.page_transitions
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Fix performance_metrics - only allow authenticated users to insert their own data
DROP POLICY IF EXISTS "Anyone can insert performance metrics" ON public.performance_metrics;

CREATE POLICY "Users can insert own performance metrics"
  ON public.performance_metrics
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Fix referrals - ensure referrer_id matches authenticated user
DROP POLICY IF EXISTS "Authenticated users can create referrals" ON public.referrals;

CREATE POLICY "Users can create own referrals"
  ON public.referrals
  FOR INSERT
  TO authenticated
  WITH CHECK (referrer_id = (SELECT auth.uid()));

-- Fix system_metrics - make it truly service role only, not bypassing security
DROP POLICY IF EXISTS "Service role can insert system metrics" ON public.system_metrics;

-- Only service role should be able to insert system metrics (no policy needed as service role bypasses RLS)
-- Remove the overly permissive policy entirely

-- ============================================================================
-- VERIFICATION QUERIES (Commented out - for manual verification)
-- ============================================================================

/*
-- Verify all foreign key indexes are created
SELECT 
  tc.table_name, 
  kcu.column_name,
  tc.constraint_name,
  EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = tc.table_name 
    AND indexdef LIKE '%' || kcu.column_name || '%'
  ) as has_index
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu 
  ON tc.constraint_name = kcu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- Verify unused indexes are removed
SELECT indexname FROM pg_indexes 
WHERE schemaname = 'public' 
  AND indexname IN (
    'idx_beta_bug_reports_duplicate_of',
    'idx_revenue_scans_city_id',
    'idx_user_profiles_city_id',
    'idx_user_quick_wins_quick_win_id',
    'idx_chat_inquiries_created_at',
    'idx_market_intelligence_cache_created_at',
    'idx_si_learning_log_created_at',
    'idx_si_monitoring_data_created_at',
    'idx_si_monitoring_data_source_id',
    'idx_encryption_audit_user_created'
  );

-- Verify RLS policies are fixed
SELECT schemaname, tablename, policyname, qual, with_check
FROM pg_policies
WHERE tablename IN ('page_transitions', 'performance_metrics', 'referrals', 'encryption_audit_log', 'system_metrics')
ORDER BY tablename, policyname;
*/