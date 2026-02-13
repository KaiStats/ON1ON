/*
  # Remove Unused Indexes
  
  1. Performance Improvements
    - Remove indexes that are not being used
    - Reduces storage overhead and maintenance cost
    
  2. Indexes Removed
    - idx_ground_truth_outcomes_user_id
    - idx_action_assignments_action_id
    - idx_beta_bug_reports_duplicate_of
    - idx_encryption_audit_log_user_id
    - idx_intervention_outcomes_action_assignment_id
    - idx_outcome_tracking_prediction_id
    - idx_outcome_tracking_snapshot_id
    - idx_revenue_scans_city_id
    - idx_risk_alerts_assessment_id
    - idx_si_monitoring_data_source_id
    - idx_user_action_plans_risk_assessment_id
    - idx_user_permits_permit_type_id
    - idx_user_profiles_city_id
    - idx_user_quick_wins_quick_win_id
*/

DROP INDEX IF EXISTS public.idx_ground_truth_outcomes_user_id;
DROP INDEX IF EXISTS public.idx_action_assignments_action_id;
DROP INDEX IF EXISTS public.idx_beta_bug_reports_duplicate_of;
DROP INDEX IF EXISTS public.idx_encryption_audit_log_user_id;
DROP INDEX IF EXISTS public.idx_intervention_outcomes_action_assignment_id;
DROP INDEX IF EXISTS public.idx_outcome_tracking_prediction_id;
DROP INDEX IF EXISTS public.idx_outcome_tracking_snapshot_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_city_id;
DROP INDEX IF EXISTS public.idx_risk_alerts_assessment_id;
DROP INDEX IF EXISTS public.idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS public.idx_user_action_plans_risk_assessment_id;
DROP INDEX IF EXISTS public.idx_user_permits_permit_type_id;
DROP INDEX IF EXISTS public.idx_user_profiles_city_id;
DROP INDEX IF EXISTS public.idx_user_quick_wins_quick_win_id;