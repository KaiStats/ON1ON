/*
  # Fix Missing Foreign Key Indexes - Part 1
  
  1. Performance Improvements
    - Add indexes on all foreign key columns (Part 1 of 3)
    - Covers tables A-C alphabetically
    
  2. Tables Fixed
    - ab_test_results (experiment_id, user_id)
    - action_assignments (action_plan_id, user_id)
    - action_synergies (action2)
    - ai_conversations (user_id)
    - ai_cost_alerts (user_id)
    - ai_response_cache (user_id)
    - ai_usage_tracking (user_id)
    - alert_deliveries (alert_id, user_id)
    - autopilot_performance (recommendation_id, user_id)
    - autopilot_recommendations (user_id)
    - autopilot_weekly_reports (user_id)
    - beta_bug_reports (user_id)
    - beta_feature_tracking (user_id)
    - beta_feedback (user_id)
    - beta_session_analytics (user_id)
    - beta_testers (user_id)
    - city_data_sources (city_id)
    - city_onboarding_tasks (assigned_to, city_id)
    - competitive_alerts (user_id)
    - compliance_checklists (user_id)
    - compliance_scans (user_id)
*/

-- ab_test_results
CREATE INDEX IF NOT EXISTS idx_ab_test_results_experiment_id ON public.ab_test_results(experiment_id);
CREATE INDEX IF NOT EXISTS idx_ab_test_results_user_id ON public.ab_test_results(user_id);

-- action_assignments
CREATE INDEX IF NOT EXISTS idx_action_assignments_action_plan_id ON public.action_assignments(action_plan_id);
CREATE INDEX IF NOT EXISTS idx_action_assignments_user_id ON public.action_assignments(user_id);

-- action_synergies
CREATE INDEX IF NOT EXISTS idx_action_synergies_action2 ON public.action_synergies(action2);

-- ai_conversations
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id ON public.ai_conversations(user_id);

-- ai_cost_alerts
CREATE INDEX IF NOT EXISTS idx_ai_cost_alerts_user_id ON public.ai_cost_alerts(user_id);

-- ai_response_cache
CREATE INDEX IF NOT EXISTS idx_ai_response_cache_user_id ON public.ai_response_cache(user_id);

-- ai_usage_tracking
CREATE INDEX IF NOT EXISTS idx_ai_usage_tracking_user_id ON public.ai_usage_tracking(user_id);

-- alert_deliveries
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_alert_id ON public.alert_deliveries(alert_id);
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_user_id ON public.alert_deliveries(user_id);

-- autopilot_performance
CREATE INDEX IF NOT EXISTS idx_autopilot_performance_recommendation_id ON public.autopilot_performance(recommendation_id);
CREATE INDEX IF NOT EXISTS idx_autopilot_performance_user_id ON public.autopilot_performance(user_id);

-- autopilot_recommendations
CREATE INDEX IF NOT EXISTS idx_autopilot_recommendations_user_id ON public.autopilot_recommendations(user_id);

-- autopilot_weekly_reports
CREATE INDEX IF NOT EXISTS idx_autopilot_weekly_reports_user_id ON public.autopilot_weekly_reports(user_id);

-- beta_bug_reports
CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_user_id ON public.beta_bug_reports(user_id);

-- beta_feature_tracking
CREATE INDEX IF NOT EXISTS idx_beta_feature_tracking_user_id ON public.beta_feature_tracking(user_id);

-- beta_feedback
CREATE INDEX IF NOT EXISTS idx_beta_feedback_user_id ON public.beta_feedback(user_id);

-- beta_session_analytics
CREATE INDEX IF NOT EXISTS idx_beta_session_analytics_user_id ON public.beta_session_analytics(user_id);

-- beta_testers
CREATE INDEX IF NOT EXISTS idx_beta_testers_user_id ON public.beta_testers(user_id);

-- city_data_sources
CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id ON public.city_data_sources(city_id);

-- city_onboarding_tasks
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned_to ON public.city_onboarding_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_id ON public.city_onboarding_tasks(city_id);

-- competitive_alerts
CREATE INDEX IF NOT EXISTS idx_competitive_alerts_user_id ON public.competitive_alerts(user_id);

-- compliance_checklists
CREATE INDEX IF NOT EXISTS idx_compliance_checklists_user_id ON public.compliance_checklists(user_id);

-- compliance_scans
CREATE INDEX IF NOT EXISTS idx_compliance_scans_user_id ON public.compliance_scans(user_id);