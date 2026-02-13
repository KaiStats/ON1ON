/*
  # Fix Security and Performance Issues - Feb 10, 2026

  1. Foreign Key Indexes
    - Add missing indexes on `lender_communications` foreign keys
    
  2. RLS Optimization
    - Fix `user_profiles` RLS policies to use optimized auth function calls
    - Remove duplicate SELECT policies
    
  3. Unused Indexes
    - Drop 100+ unused indexes to reduce maintenance overhead
    
  4. Function Search Paths
    - Fix 3 functions with mutable search paths to be immutable
*/

-- Add missing foreign key indexes for lender_communications
CREATE INDEX IF NOT EXISTS idx_lender_communications_replied_to ON public.lender_communications(replied_to);
CREATE INDEX IF NOT EXISTS idx_lender_communications_sender_id_fk ON public.lender_communications(sender_id);

-- Drop the old duplicate RLS policies from user_profiles
DROP POLICY IF EXISTS "Users can read own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;

-- Recreate user_profiles RLS policies with optimized auth function calls
DROP POLICY IF EXISTS "Users can insert own profile" ON public.user_profiles;
CREATE POLICY "Users can insert own profile"
  ON public.user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can read own profile" ON public.user_profiles;
CREATE POLICY "Users can read own profile"
  ON public.user_profiles FOR SELECT
  TO authenticated
  USING (id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
CREATE POLICY "Users can update own profile"
  ON public.user_profiles FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

-- Drop all unused indexes
DROP INDEX IF EXISTS public.idx_ab_test_results_experiment_id;
DROP INDEX IF EXISTS public.idx_ab_test_results_user_id;
DROP INDEX IF EXISTS public.idx_action_assignments_action_id;
DROP INDEX IF EXISTS public.idx_action_assignments_action_plan_id;
DROP INDEX IF EXISTS public.idx_action_assignments_user_id;
DROP INDEX IF EXISTS public.idx_action_synergies_action2;
DROP INDEX IF EXISTS public.idx_ai_conversations_user_id;
DROP INDEX IF EXISTS public.idx_ai_cost_alerts_user_id;
DROP INDEX IF EXISTS public.idx_ai_response_cache_user_id;
DROP INDEX IF EXISTS public.idx_ai_usage_tracking_user_id;
DROP INDEX IF EXISTS public.idx_alert_deliveries_alert_id;
DROP INDEX IF EXISTS public.idx_alert_deliveries_user_id;
DROP INDEX IF EXISTS public.idx_autopilot_performance_recommendation_id;
DROP INDEX IF EXISTS public.idx_autopilot_performance_user_id;
DROP INDEX IF EXISTS public.idx_autopilot_recommendations_user_id;
DROP INDEX IF EXISTS public.idx_autopilot_weekly_reports_user_id;
DROP INDEX IF EXISTS public.idx_bank_accounts_plaid_item_id;
DROP INDEX IF EXISTS public.idx_bank_accounts_user_id;
DROP INDEX IF EXISTS public.idx_bank_transactions_plaid_item_id;
DROP INDEX IF EXISTS public.idx_bank_transactions_user_id;
DROP INDEX IF EXISTS public.idx_beta_bug_reports_duplicate_of;
DROP INDEX IF EXISTS public.idx_beta_bug_reports_user_id;
DROP INDEX IF EXISTS public.idx_beta_feature_tracking_user_id;
DROP INDEX IF EXISTS public.idx_beta_feedback_user_id;
DROP INDEX IF EXISTS public.idx_beta_session_analytics_user_id;
DROP INDEX IF EXISTS public.idx_beta_testers_user_id;
DROP INDEX IF EXISTS public.idx_city_data_sources_city_id;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_assigned_to;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_city_id;
DROP INDEX IF EXISTS public.idx_competitive_alerts_user_id;
DROP INDEX IF EXISTS public.idx_compliance_checklists_user_id;
DROP INDEX IF EXISTS public.idx_compliance_scans_user_id;
DROP INDEX IF EXISTS public.idx_default_predictions_user_id;
DROP INDEX IF EXISTS public.idx_demo_bookings_user_id;
DROP INDEX IF EXISTS public.idx_encryption_audit_log_user_id;
DROP INDEX IF EXISTS public.idx_experiment_assignments_experiment_id;
DROP INDEX IF EXISTS public.idx_food_trucks_user_id;
DROP INDEX IF EXISTS public.idx_ground_truth_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_implemented_recommendations_alert_id;
DROP INDEX IF EXISTS public.idx_implemented_recommendations_user_id;
DROP INDEX IF EXISTS public.idx_intervention_outcomes_action_assignment_id;
DROP INDEX IF EXISTS public.idx_intervention_outcomes_action_id;
DROP INDEX IF EXISTS public.idx_intervention_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_intervention_test_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_lender_alerts_lender_id;
DROP INDEX IF EXISTS public.idx_lender_alerts_operator_id;
DROP INDEX IF EXISTS public.idx_lender_communications_lender_id;
DROP INDEX IF EXISTS public.idx_lender_communications_operator_id;
DROP INDEX IF EXISTS public.idx_lender_operator_assignments_operator_id;
DROP INDEX IF EXISTS public.idx_lender_users_user_id;
DROP INDEX IF EXISTS public.idx_location_history_user_id;
DROP INDEX IF EXISTS public.idx_location_performance_user_id;
DROP INDEX IF EXISTS public.idx_notification_history_user_id;
DROP INDEX IF EXISTS public.idx_notification_queue_alert_id;
DROP INDEX IF EXISTS public.idx_notification_queue_user_id;
DROP INDEX IF EXISTS public.idx_nps_responses_user_id;
DROP INDEX IF EXISTS public.idx_outcome_tracking_prediction_id;
DROP INDEX IF EXISTS public.idx_outcome_tracking_snapshot_id;
DROP INDEX IF EXISTS public.idx_outcome_tracking_user_id;
DROP INDEX IF EXISTS public.idx_page_transitions_user_id;
DROP INDEX IF EXISTS public.idx_performance_metrics_user_id;
DROP INDEX IF EXISTS public.idx_permit_predictions_subscription_id;
DROP INDEX IF EXISTS public.idx_permit_predictions_user_id;
DROP INDEX IF EXISTS public.idx_prediction_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_pricing_experiments_user_id;
DROP INDEX IF EXISTS public.idx_pricing_features_tier_id;
DROP INDEX IF EXISTS public.idx_referral_codes_user_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referral_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referrer_id;
DROP INDEX IF EXISTS public.idx_referrals_referred_id;
DROP INDEX IF EXISTS public.idx_referrals_referrer_id;
DROP INDEX IF EXISTS public.idx_revenue_impact_tracking_user_id;
DROP INDEX IF EXISTS public.idx_revenue_predictions_user_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_city_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_subscription_id;
DROP INDEX IF EXISTS public.idx_revenue_tracking_implemented_recommendation_id;
DROP INDEX IF EXISTS public.idx_revenue_tracking_user_id;
DROP INDEX IF EXISTS public.idx_risk_alerts_assessment_id;
DROP INDEX IF EXISTS public.idx_risk_alerts_user_id;
DROP INDEX IF EXISTS public.idx_risk_assessments_user_id;
DROP INDEX IF EXISTS public.idx_risk_indicators_user_id;
DROP INDEX IF EXISTS public.idx_scan_violations_scan_id;
DROP INDEX IF EXISTS public.idx_scheduled_payments_user_id;
DROP INDEX IF EXISTS public.idx_si_alerts_user_id;
DROP INDEX IF EXISTS public.idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS public.idx_si_opportunities_user_id;
DROP INDEX IF EXISTS public.idx_si_predictions_user_id;
DROP INDEX IF EXISTS public.idx_sms_messages_alert_id;
DROP INDEX IF EXISTS public.idx_sms_messages_user_id;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_sms_message_id;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_user_id;
DROP INDEX IF EXISTS public.idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS public.idx_subscriptions_user_id;
DROP INDEX IF EXISTS public.idx_success_stories_user_id;
DROP INDEX IF EXISTS public.idx_user_action_plans_risk_assessment_id;
DROP INDEX IF EXISTS public.idx_user_action_plans_user_id;
DROP INDEX IF EXISTS public.idx_user_events_user_id;
DROP INDEX IF EXISTS public.idx_user_permits_permit_type_id;
DROP INDEX IF EXISTS public.idx_user_permits_user_id;
DROP INDEX IF EXISTS public.idx_user_profiles_city_id;
DROP INDEX IF EXISTS public.idx_user_profiles_email;
DROP INDEX IF EXISTS public.idx_user_purchases_user_id;
DROP INDEX IF EXISTS public.idx_user_quick_wins_quick_win_id;
DROP INDEX IF EXISTS public.idx_user_sessions_user_id;
DROP INDEX IF EXISTS public.idx_vegas_events_location_id;
DROP INDEX IF EXISTS public.idx_data_source_status_user_id;

-- Fix function search paths to be immutable
ALTER FUNCTION public.create_revenue_scan(uuid, text, text, text) SET search_path = public;
ALTER FUNCTION public.update_scan_results(uuid, jsonb, jsonb) SET search_path = public;
ALTER FUNCTION "public"."categorize_bank_transaction"(text, text, text[]) SET search_path = public;
