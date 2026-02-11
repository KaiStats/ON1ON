/*
  # Comprehensive Security & Performance Fixes - Part 2
  
  Continue removing unused indexes and drop functions for recreation
*/

-- =====================================================
-- REMOVE UNUSED INDEXES (Part 2 of 3)
-- =====================================================

DROP INDEX IF EXISTS idx_si_alerts_user_id;
DROP INDEX IF EXISTS idx_si_opportunities_user_id;
DROP INDEX IF EXISTS idx_si_predictions_user_id;
DROP INDEX IF EXISTS idx_sms_messages_alert_id;
DROP INDEX IF EXISTS idx_sms_messages_user_id;
DROP INDEX IF EXISTS idx_sms_quick_actions_sms_message_id;
DROP INDEX IF EXISTS idx_sms_quick_actions_user_id;
DROP INDEX IF EXISTS idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS idx_subscriptions_user_id;
DROP INDEX IF EXISTS idx_success_stories_user_id;
DROP INDEX IF EXISTS idx_user_events_user_id;
DROP INDEX IF EXISTS idx_user_purchases_user_id;
DROP INDEX IF EXISTS idx_user_sessions_user_id;
DROP INDEX IF EXISTS idx_vegas_events_location_id;
DROP INDEX IF EXISTS idx_user_permits_user_id;
DROP INDEX IF EXISTS idx_user_permits_expiration;
DROP INDEX IF EXISTS idx_user_permits_status;
DROP INDEX IF EXISTS idx_compliance_scans_user_id;
DROP INDEX IF EXISTS idx_compliance_scans_date;
DROP INDEX IF EXISTS idx_scan_violations_scan_id;
DROP INDEX IF EXISTS idx_scan_violations_severity;
DROP INDEX IF EXISTS idx_scan_violations_resolved;
DROP INDEX IF EXISTS idx_compliance_checklists_user_id;
DROP INDEX IF EXISTS idx_compliance_checklists_due_date;
DROP INDEX IF EXISTS idx_lead_captures_email;
DROP INDEX IF EXISTS idx_lead_captures_source;
DROP INDEX IF EXISTS idx_lead_captures_created_at;
DROP INDEX IF EXISTS idx_platform_metrics_name;
DROP INDEX IF EXISTS idx_testimonials_featured;
DROP INDEX IF EXISTS idx_risk_assessments_user_date;
DROP INDEX IF EXISTS idx_risk_assessments_signals;
DROP INDEX IF EXISTS idx_risk_alerts_actions;
DROP INDEX IF EXISTS idx_risk_assessments_score;
DROP INDEX IF EXISTS idx_risk_indicators_user_date;
DROP INDEX IF EXISTS idx_risk_indicators_triggered;
DROP INDEX IF EXISTS idx_risk_alerts_user_unread;
DROP INDEX IF EXISTS idx_risk_alerts_priority;
DROP INDEX IF EXISTS idx_data_source_user;
DROP INDEX IF EXISTS idx_business_metrics_user_hour;
DROP INDEX IF EXISTS idx_default_predictions_user_date;
DROP INDEX IF EXISTS idx_free_scans_email;
DROP INDEX IF EXISTS idx_free_scans_created_at;
DROP INDEX IF EXISTS idx_free_scans_ip_address;
DROP INDEX IF EXISTS idx_permit_requirements_permit_name;
DROP INDEX IF EXISTS idx_permit_requirements_issuing_authority;
DROP INDEX IF EXISTS idx_ml_snapshots_user_date;
DROP INDEX IF EXISTS idx_ml_snapshots_outcome;
DROP INDEX IF EXISTS idx_ml_snapshots_training;
DROP INDEX IF EXISTS idx_ml_models_version;
DROP INDEX IF EXISTS idx_ml_models_production;
DROP INDEX IF EXISTS idx_feature_importance_model;
DROP INDEX IF EXISTS idx_outcome_tracking_user;
DROP INDEX IF EXISTS idx_outcome_tracking_accuracy;
DROP INDEX IF EXISTS idx_intervention_actions_category;
DROP INDEX IF EXISTS idx_intervention_actions_root_cause;
DROP INDEX IF EXISTS idx_intervention_actions_active;
DROP INDEX IF EXISTS idx_user_action_plans_user;
DROP INDEX IF EXISTS idx_user_action_plans_status;
DROP INDEX IF EXISTS idx_user_action_plans_active;
DROP INDEX IF EXISTS idx_action_assignments_user;
DROP INDEX IF EXISTS idx_action_assignments_plan;
DROP INDEX IF EXISTS idx_action_assignments_status;
DROP INDEX IF EXISTS idx_action_assignments_active;
DROP INDEX IF EXISTS idx_test_assignments_user_test;
DROP INDEX IF EXISTS idx_intervention_outcomes_user;
DROP INDEX IF EXISTS idx_intervention_outcomes_action;
DROP INDEX IF EXISTS idx_intervention_outcomes_type;
DROP INDEX IF EXISTS idx_intervention_outcomes_success;
DROP INDEX IF EXISTS idx_test_outcomes_test_group;
DROP INDEX IF EXISTS idx_test_outcomes_user;
DROP INDEX IF EXISTS idx_test_outcomes_measured_at;
DROP INDEX IF EXISTS idx_action_synergies_action1;
DROP INDEX IF EXISTS idx_action_synergies_action2;
DROP INDEX IF EXISTS idx_action_synergies_boost;
DROP INDEX IF EXISTS idx_accuracy_snapshots_month;
DROP INDEX IF EXISTS idx_intervention_experiments_status;
DROP INDEX IF EXISTS idx_intervention_experiments_dates;
DROP INDEX IF EXISTS idx_experiment_assignments_user;
DROP INDEX IF EXISTS idx_experiment_assignments_experiment;
DROP INDEX IF EXISTS idx_experiment_assignments_variant;
DROP INDEX IF EXISTS idx_experiment_results_experiment;
DROP INDEX IF EXISTS idx_experiment_results_significant;
DROP INDEX IF EXISTS idx_prediction_outcomes_user;
DROP INDEX IF EXISTS idx_prediction_outcomes_predicted_at;
DROP INDEX IF EXISTS idx_prediction_outcomes_verified;

-- =====================================================
-- DROP EXISTING FUNCTIONS FOR RECREATION
-- =====================================================

DROP FUNCTION IF EXISTS public.update_permit_requirements_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.update_permit_status() CASCADE;
DROP FUNCTION IF EXISTS public.update_lead_captures_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.check_free_scan_rate_limit(TEXT, TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.cleanup_old_free_scans() CASCADE;
DROP FUNCTION IF EXISTS public.increment_platform_metric(TEXT, INTEGER) CASCADE;
DROP FUNCTION IF EXISTS public.get_platform_metric(TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.cleanup_old_risk_data() CASCADE;
DROP FUNCTION IF EXISTS public.calculate_risk_score(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.generate_training_snapshot(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.calculate_model_accuracy(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.cleanup_old_training_data() CASCADE;
DROP FUNCTION IF EXISTS public.update_action_success_rates() CASCADE;
DROP FUNCTION IF EXISTS public.get_active_action_plan(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.calculate_intervention_effectiveness(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.update_action_confidence_intervals() CASCADE;
DROP FUNCTION IF EXISTS public.get_personalized_success_rate(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS public.find_action_synergies(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.assign_experiment_variant(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS public.calculate_experiment_results(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.get_test_results_summary(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.get_active_tests_summary() CASCADE;
DROP FUNCTION IF EXISTS public.get_prediction_outcomes(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.get_accuracy_history_by_month() CASCADE;
DROP FUNCTION IF EXISTS public.get_calibration_curve() CASCADE;
DROP FUNCTION IF EXISTS public.calculate_monthly_accuracy_snapshot() CASCADE;
