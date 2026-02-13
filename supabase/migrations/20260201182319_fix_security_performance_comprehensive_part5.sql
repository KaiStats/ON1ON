/*
  # Comprehensive Security and Performance Fixes - Part 5
  
  1. Remove Unused Indexes (Batch 3 - ML/Intervention/Alert tables)
*/

-- Remove Unused Indexes - Early Warning System Tables
DROP INDEX IF EXISTS public.idx_risk_assessments_user_id;
DROP INDEX IF EXISTS public.idx_risk_indicators_user_id;
DROP INDEX IF EXISTS public.idx_risk_alerts_user_id;
DROP INDEX IF EXISTS public.idx_risk_alerts_assessment_id;
DROP INDEX IF EXISTS public.idx_data_source_status_user_id;
DROP INDEX IF EXISTS public.idx_default_predictions_user_id;

-- Remove Unused Indexes - ML/Training Tables
DROP INDEX IF EXISTS public.idx_ml_training_snapshots_user_id;
DROP INDEX IF EXISTS public.idx_ml_feature_importance_model_id;
DROP INDEX IF EXISTS public.idx_ground_truth_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_prediction_outcomes_user_id;

-- Remove Unused Indexes - Intervention System Tables
DROP INDEX IF EXISTS public.idx_user_action_plans_user_id;
DROP INDEX IF EXISTS public.idx_user_action_plans_risk_assessment_id;
DROP INDEX IF EXISTS public.idx_action_assignments_user_id;
DROP INDEX IF EXISTS public.idx_action_assignments_action_plan_id;
DROP INDEX IF EXISTS public.idx_action_assignments_action_id;
DROP INDEX IF EXISTS public.idx_action_synergies_action2;
DROP INDEX IF EXISTS public.idx_intervention_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_intervention_outcomes_action_id;
DROP INDEX IF EXISTS public.idx_intervention_outcomes_action_assignment_id;
DROP INDEX IF EXISTS public.idx_intervention_test_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_outcome_tracking_user_id;
DROP INDEX IF EXISTS public.idx_outcome_tracking_prediction_id;
DROP INDEX IF EXISTS public.idx_outcome_tracking_snapshot_id;

-- Remove Unused Indexes - AB Testing Tables
DROP INDEX IF EXISTS public.idx_ab_test_results_user_id;
DROP INDEX IF EXISTS public.idx_ab_test_results_experiment_id;
DROP INDEX IF EXISTS public.idx_experiment_assignments_experiment_id;

-- Remove Unused Indexes - Notification/Alert Tables
DROP INDEX IF EXISTS public.idx_notification_queue_user_id;
DROP INDEX IF EXISTS public.idx_notification_queue_alert_id;
DROP INDEX IF EXISTS public.idx_notification_history_user_id;
DROP INDEX IF EXISTS public.idx_alert_deliveries_user_id;
DROP INDEX IF EXISTS public.idx_alert_deliveries_alert_id;

-- Remove Unused Indexes - SMS Tables
DROP INDEX IF EXISTS public.idx_sms_messages_user_id;
DROP INDEX IF EXISTS public.idx_sms_messages_alert_id;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_user_id;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_sms_message_id;

-- Remove Unused Indexes - AI/Conversation Tables
DROP INDEX IF EXISTS public.idx_ai_conversations_user_id;
DROP INDEX IF EXISTS public.idx_ai_usage_tracking_user_id;
DROP INDEX IF EXISTS public.idx_ai_cost_alerts_user_id;
DROP INDEX IF EXISTS public.idx_ai_response_cache_user_id;

-- Remove Unused Indexes - Success/Revenue Tracking Tables
DROP INDEX IF EXISTS public.idx_success_stories_user_id;
DROP INDEX IF EXISTS public.idx_revenue_tracking_user_id;
DROP INDEX IF EXISTS public.idx_revenue_tracking_implemented_recommendation_id;
DROP INDEX IF EXISTS public.idx_revenue_impact_tracking_user_id;
DROP INDEX IF EXISTS public.idx_revenue_predictions_user_id;
DROP INDEX IF EXISTS public.idx_implemented_recommendations_user_id;
DROP INDEX IF EXISTS public.idx_implemented_recommendations_alert_id;