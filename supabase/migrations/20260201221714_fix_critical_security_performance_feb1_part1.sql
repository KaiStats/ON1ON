/*
  # Critical Security and Performance Fixes - Part 1
  
  ## Changes
  1. Add missing foreign key indexes for lender_communications
  2. Fix RLS performance on free_scans table
  3. Remove unused indexes (Batch 1: A-E tables)
*/

-- Add missing foreign key indexes
CREATE INDEX IF NOT EXISTS idx_lender_communications_replied_to
  ON public.lender_communications(replied_to);

CREATE INDEX IF NOT EXISTS idx_lender_communications_sender_id
  ON public.lender_communications(sender_id);

-- Fix RLS performance on free_scans
DROP POLICY IF EXISTS "Users can read own scans by email" ON public.free_scans;

CREATE POLICY "Users can read own scans by email"
  ON public.free_scans
  FOR SELECT
  TO authenticated
  USING (email = (SELECT auth.jwt()->>'email'));

-- Remove unused indexes (Batch 1)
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