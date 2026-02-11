/*
  # Fix Remaining Foreign Key Indexes - February 1, 2026
  
  1. Performance Improvements
    - Add indexes on 14 additional foreign key columns that were missed
    
  2. Foreign Keys Indexed
    - action_assignments: action_id
    - beta_bug_reports: duplicate_of
    - encryption_audit_log: user_id
    - ground_truth_outcomes: user_id
    - intervention_outcomes: action_assignment_id
    - outcome_tracking: prediction_id, snapshot_id
    - revenue_scans: city_id
    - risk_alerts: assessment_id
    - si_monitoring_data: source_id
    - user_action_plans: risk_assessment_id
    - user_permits: permit_type_id
    - user_profiles: city_id
    - user_quick_wins: quick_win_id
*/

-- action_assignments
CREATE INDEX IF NOT EXISTS idx_action_assignments_action_id ON public.action_assignments(action_id);

-- beta_bug_reports
CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_duplicate_of ON public.beta_bug_reports(duplicate_of);

-- encryption_audit_log
CREATE INDEX IF NOT EXISTS idx_encryption_audit_log_user_id ON public.encryption_audit_log(user_id);

-- ground_truth_outcomes
CREATE INDEX IF NOT EXISTS idx_ground_truth_outcomes_user_id ON public.ground_truth_outcomes(user_id);

-- intervention_outcomes
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_action_assignment_id ON public.intervention_outcomes(action_assignment_id);

-- outcome_tracking
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_prediction_id ON public.outcome_tracking(prediction_id);
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_snapshot_id ON public.outcome_tracking(snapshot_id);

-- revenue_scans
CREATE INDEX IF NOT EXISTS idx_revenue_scans_city_id ON public.revenue_scans(city_id);

-- risk_alerts
CREATE INDEX IF NOT EXISTS idx_risk_alerts_assessment_id ON public.risk_alerts(assessment_id);

-- si_monitoring_data
CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id ON public.si_monitoring_data(source_id);

-- user_action_plans
CREATE INDEX IF NOT EXISTS idx_user_action_plans_risk_assessment_id ON public.user_action_plans(risk_assessment_id);

-- user_permits
CREATE INDEX IF NOT EXISTS idx_user_permits_permit_type_id ON public.user_permits(permit_type_id);

-- user_profiles
CREATE INDEX IF NOT EXISTS idx_user_profiles_city_id ON public.user_profiles(city_id);

-- user_quick_wins
CREATE INDEX IF NOT EXISTS idx_user_quick_wins_quick_win_id ON public.user_quick_wins(quick_win_id);