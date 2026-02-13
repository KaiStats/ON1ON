/*
  # Critical Security and Performance Fixes - Part 2
  
  ## Changes
  1. Remove unused indexes (Batch 2: F-L tables)
  2. Remove unused indexes (Batch 3: N-P tables)
*/

-- Remove unused indexes (Batch 2: F-L)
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

-- Remove unused indexes (Batch 3: N-P)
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