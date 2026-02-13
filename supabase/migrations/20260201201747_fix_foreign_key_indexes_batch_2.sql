/*
  # Fix Foreign Key Indexes - Batch 2
  
  1. Performance Improvements
    - Add indexes for foreign keys in beta_bug_reports
    - Add indexes for foreign keys in beta_feature_tracking
    - Add indexes for foreign keys in beta_feedback
    - Add indexes for foreign keys in beta_session_analytics
    - Add indexes for foreign keys in beta_testers
    - Add indexes for foreign keys in city_data_sources
    - Add indexes for foreign keys in city_onboarding_tasks
    - Add indexes for foreign keys in competitive_alerts
    - Add indexes for foreign keys in compliance_checklists
    - Add indexes for foreign keys in compliance_scans
    - Add indexes for foreign keys in default_predictions
    - Add indexes for foreign keys in demo_bookings
    - Add indexes for foreign keys in encryption_audit_log
    - Add indexes for foreign keys in experiment_assignments
*/

-- beta_bug_reports indexes
CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_duplicate_of 
  ON public.beta_bug_reports(duplicate_of);
CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_user_id 
  ON public.beta_bug_reports(user_id);

-- beta_feature_tracking indexes
CREATE INDEX IF NOT EXISTS idx_beta_feature_tracking_user_id 
  ON public.beta_feature_tracking(user_id);

-- beta_feedback indexes
CREATE INDEX IF NOT EXISTS idx_beta_feedback_user_id 
  ON public.beta_feedback(user_id);

-- beta_session_analytics indexes
CREATE INDEX IF NOT EXISTS idx_beta_session_analytics_user_id 
  ON public.beta_session_analytics(user_id);

-- beta_testers indexes
CREATE INDEX IF NOT EXISTS idx_beta_testers_user_id 
  ON public.beta_testers(user_id);

-- city_data_sources indexes
CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id 
  ON public.city_data_sources(city_id);

-- city_onboarding_tasks indexes
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned_to 
  ON public.city_onboarding_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_id 
  ON public.city_onboarding_tasks(city_id);

-- competitive_alerts indexes
CREATE INDEX IF NOT EXISTS idx_competitive_alerts_user_id 
  ON public.competitive_alerts(user_id);

-- compliance_checklists indexes
CREATE INDEX IF NOT EXISTS idx_compliance_checklists_user_id 
  ON public.compliance_checklists(user_id);

-- compliance_scans indexes
CREATE INDEX IF NOT EXISTS idx_compliance_scans_user_id 
  ON public.compliance_scans(user_id);

-- default_predictions indexes
CREATE INDEX IF NOT EXISTS idx_default_predictions_user_id 
  ON public.default_predictions(user_id);

-- demo_bookings indexes
CREATE INDEX IF NOT EXISTS idx_demo_bookings_user_id 
  ON public.demo_bookings(user_id);

-- encryption_audit_log indexes
CREATE INDEX IF NOT EXISTS idx_encryption_audit_log_user_id 
  ON public.encryption_audit_log(user_id);

-- experiment_assignments indexes
CREATE INDEX IF NOT EXISTS idx_experiment_assignments_experiment_id 
  ON public.experiment_assignments(experiment_id);
