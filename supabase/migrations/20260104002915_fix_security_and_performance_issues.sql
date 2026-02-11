/*
  # Fix Security and Performance Issues
  
  1. Missing Foreign Key Indexes
    - Add index for beta_bug_reports.duplicate_of
    - Add index for revenue_scans.city_id
    - Add index for user_profiles.city_id
    - Add index for user_quick_wins.quick_win_id
  
  2. RLS Policy Optimization
    - Update all RLS policies to use (select auth.uid()) pattern
    - Affects: sms_preferences, sms_messages, sms_quick_actions, beta_feedback, 
      beta_tester_stats, performance_metrics, beta_testers, beta_feature_tracking,
      beta_bug_reports, beta_session_analytics
  
  3. Remove Duplicate Policies
    - Drop duplicate INSERT policy on beta_feedback
    - Drop duplicate SELECT policy on beta_feedback
  
  4. Remove Duplicate Indexes
    - Drop duplicate indexes on autopilot_weekly_reports, pricing_tiers, revenue_scans
  
  5. Remove Unused Indexes
    - Drop all unused indexes identified by Supabase linter
  
  6. Security Definer View
    - Recreate performance_metrics_summary without SECURITY DEFINER
*/

-- =====================================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_duplicate_of 
ON public.beta_bug_reports(duplicate_of);

CREATE INDEX IF NOT EXISTS idx_revenue_scans_city_id 
ON public.revenue_scans(city_id);

CREATE INDEX IF NOT EXISTS idx_user_profiles_city_id 
ON public.user_profiles(city_id);

CREATE INDEX IF NOT EXISTS idx_user_quick_wins_quick_win_id 
ON public.user_quick_wins(quick_win_id);

-- =====================================================
-- 2. OPTIMIZE RLS POLICIES - SMS PREFERENCES
-- =====================================================

DROP POLICY IF EXISTS "Users can insert own SMS preferences" ON public.sms_preferences;
DROP POLICY IF EXISTS "Users can update own SMS preferences" ON public.sms_preferences;
DROP POLICY IF EXISTS "Users can view own SMS preferences" ON public.sms_preferences;

CREATE POLICY "Users can insert own SMS preferences"
  ON public.sms_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own SMS preferences"
  ON public.sms_preferences
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view own SMS preferences"
  ON public.sms_preferences
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 3. OPTIMIZE RLS POLICIES - SMS MESSAGES
-- =====================================================

DROP POLICY IF EXISTS "Users can view own SMS messages" ON public.sms_messages;

CREATE POLICY "Users can view own SMS messages"
  ON public.sms_messages
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 4. OPTIMIZE RLS POLICIES - SMS QUICK ACTIONS
-- =====================================================

DROP POLICY IF EXISTS "Users can view own SMS quick actions" ON public.sms_quick_actions;

CREATE POLICY "Users can view own SMS quick actions"
  ON public.sms_quick_actions
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 5. OPTIMIZE RLS POLICIES - BETA FEEDBACK
-- =====================================================

DROP POLICY IF EXISTS "Users can create feedback" ON public.beta_feedback;
DROP POLICY IF EXISTS "Users can insert their own feedback" ON public.beta_feedback;
DROP POLICY IF EXISTS "Users can read their own feedback" ON public.beta_feedback;
DROP POLICY IF EXISTS "Users can view own feedback" ON public.beta_feedback;
DROP POLICY IF EXISTS "Users can update own feedback" ON public.beta_feedback;

CREATE POLICY "Users can insert their own feedback"
  ON public.beta_feedback
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view own feedback"
  ON public.beta_feedback
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own feedback"
  ON public.beta_feedback
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- =====================================================
-- 6. OPTIMIZE RLS POLICIES - BETA TESTER STATS
-- =====================================================

DROP POLICY IF EXISTS "Users can read own stats" ON public.beta_tester_stats;

CREATE POLICY "Users can read own stats"
  ON public.beta_tester_stats
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 7. OPTIMIZE RLS POLICIES - PERFORMANCE METRICS
-- =====================================================

DROP POLICY IF EXISTS "Users can read their own metrics" ON public.performance_metrics;

CREATE POLICY "Users can read their own metrics"
  ON public.performance_metrics
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 8. OPTIMIZE RLS POLICIES - BETA TESTERS
-- =====================================================

DROP POLICY IF EXISTS "Users can update own beta tester record" ON public.beta_testers;
DROP POLICY IF EXISTS "Users can view own beta tester record" ON public.beta_testers;

CREATE POLICY "Users can update own beta tester record"
  ON public.beta_testers
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view own beta tester record"
  ON public.beta_testers
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 9. OPTIMIZE RLS POLICIES - BETA FEATURE TRACKING
-- =====================================================

DROP POLICY IF EXISTS "Users can create feature tracking" ON public.beta_feature_tracking;
DROP POLICY IF EXISTS "Users can view own feature tracking" ON public.beta_feature_tracking;

CREATE POLICY "Users can create feature tracking"
  ON public.beta_feature_tracking
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view own feature tracking"
  ON public.beta_feature_tracking
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 10. OPTIMIZE RLS POLICIES - BETA BUG REPORTS
-- =====================================================

DROP POLICY IF EXISTS "Users can create bug reports" ON public.beta_bug_reports;
DROP POLICY IF EXISTS "Users can update own bug reports" ON public.beta_bug_reports;
DROP POLICY IF EXISTS "Users can view own bug reports" ON public.beta_bug_reports;

CREATE POLICY "Users can create bug reports"
  ON public.beta_bug_reports
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own bug reports"
  ON public.beta_bug_reports
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view own bug reports"
  ON public.beta_bug_reports
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 11. OPTIMIZE RLS POLICIES - BETA SESSION ANALYTICS
-- =====================================================

DROP POLICY IF EXISTS "Users can create session analytics" ON public.beta_session_analytics;
DROP POLICY IF EXISTS "Users can view own session analytics" ON public.beta_session_analytics;

CREATE POLICY "Users can create session analytics"
  ON public.beta_session_analytics
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view own session analytics"
  ON public.beta_session_analytics
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- =====================================================
-- 12. DROP DUPLICATE INDEXES
-- =====================================================

DROP INDEX IF EXISTS public.idx_autopilot_reports_list_query;
DROP INDEX IF EXISTS public.idx_pricing_tiers_sort;
DROP INDEX IF EXISTS public.idx_revenue_scans_dashboard_query;

-- =====================================================
-- 13. DROP UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS public.idx_sms_preferences_user_id;
DROP INDEX IF EXISTS public.idx_sms_preferences_phone_number;
DROP INDEX IF EXISTS public.idx_sms_preferences_verification;
DROP INDEX IF EXISTS public.idx_sms_messages_user_id;
DROP INDEX IF EXISTS public.idx_sms_messages_twilio_sid;
DROP INDEX IF EXISTS public.idx_sms_messages_status;
DROP INDEX IF EXISTS public.idx_sms_messages_direction;
DROP INDEX IF EXISTS public.idx_sms_messages_alert_id;
DROP INDEX IF EXISTS public.idx_sms_messages_created_at;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_user_id;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_status;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_message_id;
DROP INDEX IF EXISTS public.idx_sms_messages_user_created;
DROP INDEX IF EXISTS public.idx_sms_messages_history_query;
DROP INDEX IF EXISTS public.idx_revenue_scans_user_created;
DROP INDEX IF EXISTS public.idx_revenue_scans_completed;
DROP INDEX IF EXISTS public.idx_revenue_scans_user_status_created;
DROP INDEX IF EXISTS public.idx_ai_revenue_alerts_user_status_priority_created;
DROP INDEX IF EXISTS public.idx_ai_alerts_dashboard_query;
DROP INDEX IF EXISTS public.idx_user_quick_wins_user_status;
DROP INDEX IF EXISTS public.idx_competitive_alerts_user_status_priority;
DROP INDEX IF EXISTS public.idx_autopilot_recs_user_status_created;
DROP INDEX IF EXISTS public.idx_user_success_metrics_user;
DROP INDEX IF EXISTS public.idx_user_profiles_truck_name;
DROP INDEX IF EXISTS public.idx_autopilot_weekly_user_week;
DROP INDEX IF EXISTS public.idx_purchases_user_purchased;
DROP INDEX IF EXISTS public.idx_notification_queue_status_priority;
DROP INDEX IF EXISTS public.idx_demo_bookings_user_created;
DROP INDEX IF EXISTS public.idx_referrals_referrer_status;
DROP INDEX IF EXISTS public.idx_page_transitions_user_id;
DROP INDEX IF EXISTS public.idx_account_deletion_audit_deleted_at;
DROP INDEX IF EXISTS public.idx_account_deletion_audit_user_id;
DROP INDEX IF EXISTS public.idx_city_data_sources_city_id;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_assigned_to;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_city_id;
DROP INDEX IF EXISTS public.idx_notification_queue_alert_id;
DROP INDEX IF EXISTS public.idx_nps_responses_user_id;
DROP INDEX IF EXISTS public.idx_pricing_features_tier_id;
DROP INDEX IF EXISTS public.idx_referral_codes_user_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referrer_id;
DROP INDEX IF EXISTS public.idx_referrals_referred_id;
DROP INDEX IF EXISTS public.idx_beta_feedback_user_created;
DROP INDEX IF EXISTS public.idx_beta_feedback_type_severity;
DROP INDEX IF EXISTS public.idx_beta_feedback_status_created;
DROP INDEX IF EXISTS public.idx_pricing_tiers_name;
DROP INDEX IF EXISTS public.idx_pricing_tiers_stripe_monthly;
DROP INDEX IF EXISTS public.idx_pricing_tiers_stripe_yearly;
DROP INDEX IF EXISTS public.idx_pricing_tiers_popular;
DROP INDEX IF EXISTS public.idx_beta_tester_stats_user;
DROP INDEX IF EXISTS public.idx_perf_metrics_page_metric_created;
DROP INDEX IF EXISTS public.idx_perf_metrics_user_created;
DROP INDEX IF EXISTS public.idx_perf_metrics_device_created;
DROP INDEX IF EXISTS public.idx_autopilot_recs_daily_query;
DROP INDEX IF EXISTS public.idx_autopilot_perf_tracking_query;
DROP INDEX IF EXISTS public.idx_user_events_analytics_query;
DROP INDEX IF EXISTS public.idx_subscriptions_active_query;
DROP INDEX IF EXISTS public.idx_user_sessions_tracking_query;
DROP INDEX IF EXISTS public.idx_feature_adoption_metrics_query;
DROP INDEX IF EXISTS public.idx_referrals_dashboard_query;
DROP INDEX IF EXISTS public.idx_ab_test_results_experiment_id;
DROP INDEX IF EXISTS public.idx_ab_test_results_user_id;
DROP INDEX IF EXISTS public.idx_ai_conversations_user_id;
DROP INDEX IF EXISTS public.idx_alert_deliveries_alert_id;
DROP INDEX IF EXISTS public.idx_alert_deliveries_user_id;
DROP INDEX IF EXISTS public.idx_autopilot_performance_recommendation_id;
DROP INDEX IF EXISTS public.idx_autopilot_performance_user_id;
DROP INDEX IF EXISTS public.idx_autopilot_recommendations_user_id;
DROP INDEX IF EXISTS public.idx_autopilot_weekly_reports_user_id;
DROP INDEX IF EXISTS public.idx_competitive_alerts_user_id;
DROP INDEX IF EXISTS public.idx_demo_bookings_user_id;
DROP INDEX IF EXISTS public.idx_food_trucks_user_id;
DROP INDEX IF EXISTS public.idx_ground_truth_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_implemented_recommendations_alert_id;
DROP INDEX IF EXISTS public.idx_implemented_recommendations_user_id;
DROP INDEX IF EXISTS public.idx_notification_history_user_id;
DROP INDEX IF EXISTS public.idx_notification_queue_user_id;
DROP INDEX IF EXISTS public.idx_permit_predictions_subscription_id;
DROP INDEX IF EXISTS public.idx_permit_predictions_user_id;
DROP INDEX IF EXISTS public.idx_pricing_experiments_user_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referral_id;
DROP INDEX IF EXISTS public.idx_revenue_impact_tracking_user_id;
DROP INDEX IF EXISTS public.idx_revenue_predictions_user_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_subscription_id;
DROP INDEX IF EXISTS public.idx_revenue_tracking_implemented_recommendation_id;
DROP INDEX IF EXISTS public.idx_revenue_tracking_user_id;
DROP INDEX IF EXISTS public.idx_si_alerts_user_id;
DROP INDEX IF EXISTS public.idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS public.idx_si_opportunities_user_id;
DROP INDEX IF EXISTS public.idx_si_predictions_user_id;
DROP INDEX IF EXISTS public.idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS public.idx_subscriptions_user_id;
DROP INDEX IF EXISTS public.idx_success_stories_user_id;
DROP INDEX IF EXISTS public.idx_user_purchases_user_id;
DROP INDEX IF EXISTS public.idx_beta_testers_user_id;
DROP INDEX IF EXISTS public.idx_beta_testers_status;
DROP INDEX IF EXISTS public.idx_beta_feedback_user_status;
DROP INDEX IF EXISTS public.idx_beta_feedback_type;
DROP INDEX IF EXISTS public.idx_beta_feature_tracking_user_feature;
DROP INDEX IF EXISTS public.idx_beta_feature_tracking_session;
DROP INDEX IF EXISTS public.idx_beta_bug_reports_user_status;
DROP INDEX IF EXISTS public.idx_beta_session_analytics_user;

-- =====================================================
-- 14. FIX SECURITY DEFINER VIEW
-- =====================================================

DROP VIEW IF EXISTS public.performance_metrics_summary;

CREATE VIEW public.performance_metrics_summary AS
SELECT 
  page_url,
  metric_name,
  device_type,
  COUNT(*) AS sample_count,
  ROUND(AVG(value), 2) AS avg_value,
  ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY value::double precision)::numeric, 2) AS median_value,
  ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY value::double precision)::numeric, 2) AS p95_value,
  ROUND(MIN(value), 2) AS min_value,
  ROUND(MAX(value), 2) AS max_value,
  DATE_TRUNC('hour', created_at) AS time_bucket
FROM public.performance_metrics
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY page_url, metric_name, device_type, DATE_TRUNC('hour', created_at);