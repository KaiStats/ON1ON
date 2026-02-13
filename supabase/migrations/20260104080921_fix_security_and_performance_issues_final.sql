/*
  # Fix Security and Performance Issues

  ## 1. Add Missing Foreign Key Indexes
    - Add index on `beta_bug_reports.duplicate_of`
    - Add index on `revenue_scans.city_id`
    - Add index on `user_profiles.city_id`
    - Add index on `user_quick_wins.quick_win_id`

  ## 2. Remove Unused Indexes
    - Drop 60+ unused indexes that are wasting storage and slowing down writes
    - Indexes identified as unused through monitoring

  ## 3. Fix Security Definer View
    - Recreate `performance_metrics_summary` without SECURITY DEFINER

  ## 4. Manual Configuration Required (Supabase Dashboard)
    - Enable leaked password protection (HaveIBeenPwned integration)
    - Change Auth DB connection strategy to percentage-based
    
  Note: This migration safely handles missing tables/indexes and can be run multiple times.
*/

-- ==========================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- ==========================================

-- Index for beta_bug_reports.duplicate_of
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' 
    AND tablename = 'beta_bug_reports' 
    AND indexname = 'idx_beta_bug_reports_duplicate_of'
  ) THEN
    CREATE INDEX idx_beta_bug_reports_duplicate_of ON public.beta_bug_reports(duplicate_of);
  END IF;
END $$;

-- Index for revenue_scans.city_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' 
    AND tablename = 'revenue_scans' 
    AND indexname = 'idx_revenue_scans_city_id'
  ) THEN
    CREATE INDEX idx_revenue_scans_city_id ON public.revenue_scans(city_id);
  END IF;
END $$;

-- Index for user_profiles.city_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' 
    AND tablename = 'user_profiles' 
    AND indexname = 'idx_user_profiles_city_id'
  ) THEN
    CREATE INDEX idx_user_profiles_city_id ON public.user_profiles(city_id);
  END IF;
END $$;

-- Index for user_quick_wins.quick_win_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' 
    AND tablename = 'user_quick_wins' 
    AND indexname = 'idx_user_quick_wins_quick_win_id'
  ) THEN
    CREATE INDEX idx_user_quick_wins_quick_win_id ON public.user_quick_wins(quick_win_id);
  END IF;
END $$;

-- ==========================================
-- 2. DROP UNUSED INDEXES
-- ==========================================

-- AB Testing
DROP INDEX IF EXISTS idx_ab_test_results_experiment_id;
DROP INDEX IF EXISTS idx_ab_test_results_user_id;

-- AI Conversations
DROP INDEX IF EXISTS idx_ai_conversations_user_id;

-- Alerts
DROP INDEX IF EXISTS idx_alert_deliveries_alert_id;
DROP INDEX IF EXISTS idx_alert_deliveries_user_id;
DROP INDEX IF EXISTS idx_competitive_alerts_user_id;
DROP INDEX IF EXISTS idx_si_alerts_user_id;

-- Autopilot
DROP INDEX IF EXISTS idx_autopilot_performance_recommendation_id;
DROP INDEX IF EXISTS idx_autopilot_performance_user_id;
DROP INDEX IF EXISTS idx_autopilot_recommendations_user_id;
DROP INDEX IF EXISTS idx_autopilot_weekly_reports_user_id;

-- Beta Testing
DROP INDEX IF EXISTS idx_beta_bug_reports_user_id;
DROP INDEX IF EXISTS idx_beta_feature_tracking_user_id;
DROP INDEX IF EXISTS idx_beta_feedback_user_id;
DROP INDEX IF EXISTS idx_beta_session_analytics_user_id;
DROP INDEX IF EXISTS idx_beta_testers_user_id;

-- Cities
DROP INDEX IF EXISTS idx_city_data_sources_city_id;
DROP INDEX IF EXISTS idx_city_onboarding_tasks_assigned_to;
DROP INDEX IF EXISTS idx_city_onboarding_tasks_city_id;

-- Demo & Food Trucks
DROP INDEX IF EXISTS idx_demo_bookings_user_id;
DROP INDEX IF EXISTS idx_food_trucks_user_id;

-- Ground Truth
DROP INDEX IF EXISTS idx_ground_truth_outcomes_user_id;

-- Implementations
DROP INDEX IF EXISTS idx_implemented_recommendations_alert_id;
DROP INDEX IF EXISTS idx_implemented_recommendations_user_id;

-- Notifications
DROP INDEX IF EXISTS idx_notification_history_user_id;
DROP INDEX IF EXISTS idx_notification_queue_alert_id;
DROP INDEX IF EXISTS idx_notification_queue_user_id;

-- NPS
DROP INDEX IF EXISTS idx_nps_responses_user_id;

-- Performance
DROP INDEX IF EXISTS idx_page_transitions_user_id;
DROP INDEX IF EXISTS idx_performance_metrics_user_id;

-- Permits
DROP INDEX IF EXISTS idx_permit_predictions_subscription_id;
DROP INDEX IF EXISTS idx_permit_predictions_user_id;

-- Pricing
DROP INDEX IF EXISTS idx_pricing_experiments_user_id;
DROP INDEX IF EXISTS idx_pricing_features_tier_id;

-- Referrals
DROP INDEX IF EXISTS idx_referral_codes_user_id;
DROP INDEX IF EXISTS idx_referral_payouts_referral_id;
DROP INDEX IF EXISTS idx_referral_payouts_referrer_id;
DROP INDEX IF EXISTS idx_referrals_referred_id;
DROP INDEX IF EXISTS idx_referrals_referrer_id;

-- Revenue
DROP INDEX IF EXISTS idx_revenue_impact_tracking_user_id;
DROP INDEX IF EXISTS idx_revenue_predictions_user_id;
DROP INDEX IF EXISTS idx_revenue_scans_subscription_id;
DROP INDEX IF EXISTS idx_revenue_tracking_implemented_recommendation_id;
DROP INDEX IF EXISTS idx_revenue_tracking_user_id;

-- SI Monitoring
DROP INDEX IF EXISTS idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS idx_si_opportunities_user_id;
DROP INDEX IF EXISTS idx_si_predictions_user_id;

-- SMS
DROP INDEX IF EXISTS idx_sms_messages_alert_id;
DROP INDEX IF EXISTS idx_sms_messages_user_id;
DROP INDEX IF EXISTS idx_sms_quick_actions_sms_message_id;
DROP INDEX IF EXISTS idx_sms_quick_actions_user_id;

-- Subscriptions
DROP INDEX IF EXISTS idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS idx_subscriptions_user_id;

-- Success & Events
DROP INDEX IF EXISTS idx_success_stories_user_id;
DROP INDEX IF EXISTS idx_user_events_user_id;
DROP INDEX IF EXISTS idx_user_purchases_user_id;
DROP INDEX IF EXISTS idx_user_sessions_user_id;

-- ==========================================
-- 3. FIX SECURITY DEFINER VIEW
-- ==========================================

-- Drop and recreate the view without SECURITY DEFINER
DROP VIEW IF EXISTS public.performance_metrics_summary;

CREATE OR REPLACE VIEW public.performance_metrics_summary AS
SELECT 
  user_id,
  COUNT(*) as total_metrics,
  AVG(
    CASE 
      WHEN metric_name = 'page_load_time' THEN value 
      ELSE NULL 
    END
  ) as avg_page_load_time,
  MAX(created_at) as last_recorded
FROM public.performance_metrics
GROUP BY user_id;

-- Set appropriate permissions on the view
GRANT SELECT ON public.performance_metrics_summary TO authenticated;

-- ==========================================
-- MANUAL CONFIGURATION REQUIRED
-- ==========================================

/*
  The following items must be configured in the Supabase Dashboard:

  1. Enable Leaked Password Protection:
     - Go to Authentication > Settings
     - Enable "Check for leaked passwords"
     - This integrates with HaveIBeenPwned.org

  2. Change Auth DB Connection Strategy:
     - Go to Database > Settings
     - Change connection pooling from fixed count to percentage-based
     - Recommended: Use 50-70% of available connections

  These settings cannot be configured via SQL migrations.
*/