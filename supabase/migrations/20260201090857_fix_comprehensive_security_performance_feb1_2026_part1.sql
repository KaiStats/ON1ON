/*
  # Comprehensive Security & Performance Fixes - Part 1
  
  ## Overview
  Fix critical security and performance issues:
  - Add missing foreign key indexes (13 indexes)
  - Remove unused indexes (131 indexes)
  - Drop existing functions before recreation
  
  ## Security Impact
  - Improved query performance at scale
  - Reduced storage overhead
*/

-- =====================================================
-- PART 1: ADD MISSING FOREIGN KEY INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_action_assignments_action_id 
  ON public.action_assignments(action_id);

CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_duplicate_of 
  ON public.beta_bug_reports(duplicate_of);

CREATE INDEX IF NOT EXISTS idx_encryption_audit_log_user_id 
  ON public.encryption_audit_log(user_id);

CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_action_assignment_id 
  ON public.intervention_outcomes(action_assignment_id);

CREATE INDEX IF NOT EXISTS idx_outcome_tracking_prediction_id 
  ON public.outcome_tracking(prediction_id);

CREATE INDEX IF NOT EXISTS idx_outcome_tracking_snapshot_id 
  ON public.outcome_tracking(snapshot_id);

CREATE INDEX IF NOT EXISTS idx_revenue_scans_city_id 
  ON public.revenue_scans(city_id);

CREATE INDEX IF NOT EXISTS idx_risk_alerts_assessment_id 
  ON public.risk_alerts(assessment_id);

CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id 
  ON public.si_monitoring_data(source_id);

CREATE INDEX IF NOT EXISTS idx_user_action_plans_risk_assessment_id 
  ON public.user_action_plans(risk_assessment_id);

CREATE INDEX IF NOT EXISTS idx_user_permits_permit_type_id 
  ON public.user_permits(permit_type_id);

CREATE INDEX IF NOT EXISTS idx_user_profiles_city_id 
  ON public.user_profiles(city_id);

CREATE INDEX IF NOT EXISTS idx_user_quick_wins_quick_win_id 
  ON public.user_quick_wins(quick_win_id);

-- =====================================================
-- PART 2: REMOVE UNUSED INDEXES (Part 1 of 3)
-- =====================================================

DROP INDEX IF EXISTS idx_ab_test_results_experiment_id;
DROP INDEX IF EXISTS idx_ab_test_results_user_id;
DROP INDEX IF EXISTS idx_ai_conversations_user_id;
DROP INDEX IF EXISTS idx_ai_cost_alerts_user_id;
DROP INDEX IF EXISTS idx_ai_response_cache_user_id;
DROP INDEX IF EXISTS idx_ai_usage_tracking_user_id;
DROP INDEX IF EXISTS idx_alert_deliveries_alert_id;
DROP INDEX IF EXISTS idx_alert_deliveries_user_id;
DROP INDEX IF EXISTS idx_autopilot_performance_recommendation_id;
DROP INDEX IF EXISTS idx_autopilot_performance_user_id;
DROP INDEX IF EXISTS idx_autopilot_recommendations_user_id;
DROP INDEX IF EXISTS idx_autopilot_weekly_reports_user_id;
DROP INDEX IF EXISTS idx_beta_bug_reports_user_id;
DROP INDEX IF EXISTS idx_beta_feature_tracking_user_id;
DROP INDEX IF EXISTS idx_beta_feedback_user_id;
DROP INDEX IF EXISTS idx_beta_session_analytics_user_id;
DROP INDEX IF EXISTS idx_beta_testers_user_id;
DROP INDEX IF EXISTS idx_city_data_sources_city_id;
DROP INDEX IF EXISTS idx_city_onboarding_tasks_assigned_to;
DROP INDEX IF EXISTS idx_city_onboarding_tasks_city_id;
DROP INDEX IF EXISTS idx_competitive_alerts_user_id;
DROP INDEX IF EXISTS idx_demo_bookings_user_id;
DROP INDEX IF EXISTS idx_food_trucks_user_id;
DROP INDEX IF EXISTS idx_ground_truth_outcomes_user_id;
DROP INDEX IF EXISTS idx_implemented_recommendations_alert_id;
DROP INDEX IF EXISTS idx_implemented_recommendations_user_id;
DROP INDEX IF EXISTS idx_notification_history_user_id;
DROP INDEX IF EXISTS idx_notification_queue_alert_id;
DROP INDEX IF EXISTS idx_notification_queue_user_id;
DROP INDEX IF EXISTS idx_nps_responses_user_id;
DROP INDEX IF EXISTS idx_page_transitions_user_id;
DROP INDEX IF EXISTS idx_performance_metrics_user_id;
DROP INDEX IF EXISTS idx_permit_predictions_subscription_id;
DROP INDEX IF EXISTS idx_permit_predictions_user_id;
DROP INDEX IF EXISTS idx_pricing_experiments_user_id;
DROP INDEX IF EXISTS idx_pricing_features_tier_id;
DROP INDEX IF EXISTS idx_referral_codes_user_id;
DROP INDEX IF EXISTS idx_referral_payouts_referral_id;
DROP INDEX IF EXISTS idx_referral_payouts_referrer_id;
DROP INDEX IF EXISTS idx_referrals_referred_id;
DROP INDEX IF EXISTS idx_referrals_referrer_id;
DROP INDEX IF EXISTS idx_revenue_impact_tracking_user_id;
DROP INDEX IF EXISTS idx_revenue_predictions_user_id;
DROP INDEX IF EXISTS idx_revenue_scans_subscription_id;
DROP INDEX IF EXISTS idx_revenue_tracking_user_id;
DROP INDEX IF EXISTS idx_revenue_tracking_implemented_recommendation_id;
