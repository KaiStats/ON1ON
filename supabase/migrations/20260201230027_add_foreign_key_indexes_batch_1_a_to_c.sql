/*
  # Add Foreign Key Indexes - Batch 1 (A-C Tables)
  
  1. Performance
    - Add indexes on foreign key columns for tables A-C
    - Improves JOIN and foreign key constraint performance
    
  2. Tables Covered
    - ab_test_results
    - action_assignments
    - action_synergies
    - ai_conversations
    - ai_cost_alerts
    - ai_response_cache
    - ai_usage_tracking
    - alert_deliveries
    - autopilot_performance
    - autopilot_recommendations
    - autopilot_weekly_reports
    - bank_accounts
    - bank_transactions
    - beta_bug_reports
    - beta_feature_tracking
    - beta_feedback
    - beta_session_analytics
    - beta_testers
    - city_data_sources
    - city_onboarding_tasks
    - competitive_alerts
    - compliance_checklists
    - compliance_scans
*/

-- ab_test_results
CREATE INDEX IF NOT EXISTS idx_ab_test_results_experiment_id ON ab_test_results(experiment_id);
CREATE INDEX IF NOT EXISTS idx_ab_test_results_user_id ON ab_test_results(user_id);

-- action_assignments
CREATE INDEX IF NOT EXISTS idx_action_assignments_action_id ON action_assignments(action_id);
CREATE INDEX IF NOT EXISTS idx_action_assignments_action_plan_id ON action_assignments(action_plan_id);
CREATE INDEX IF NOT EXISTS idx_action_assignments_user_id ON action_assignments(user_id);

-- action_synergies
CREATE INDEX IF NOT EXISTS idx_action_synergies_action2 ON action_synergies(action2);

-- ai_conversations
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id ON ai_conversations(user_id);

-- ai_cost_alerts
CREATE INDEX IF NOT EXISTS idx_ai_cost_alerts_user_id ON ai_cost_alerts(user_id);

-- ai_response_cache
CREATE INDEX IF NOT EXISTS idx_ai_response_cache_user_id ON ai_response_cache(user_id);

-- ai_usage_tracking
CREATE INDEX IF NOT EXISTS idx_ai_usage_tracking_user_id ON ai_usage_tracking(user_id);

-- alert_deliveries
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_alert_id ON alert_deliveries(alert_id);
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_user_id ON alert_deliveries(user_id);

-- autopilot_performance
CREATE INDEX IF NOT EXISTS idx_autopilot_performance_recommendation_id ON autopilot_performance(recommendation_id);
CREATE INDEX IF NOT EXISTS idx_autopilot_performance_user_id ON autopilot_performance(user_id);

-- autopilot_recommendations
CREATE INDEX IF NOT EXISTS idx_autopilot_recommendations_user_id ON autopilot_recommendations(user_id);

-- autopilot_weekly_reports
CREATE INDEX IF NOT EXISTS idx_autopilot_weekly_reports_user_id ON autopilot_weekly_reports(user_id);

-- bank_accounts
CREATE INDEX IF NOT EXISTS idx_bank_accounts_plaid_item_id ON bank_accounts(plaid_item_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_user_id ON bank_accounts(user_id);

-- bank_transactions
CREATE INDEX IF NOT EXISTS idx_bank_transactions_plaid_item_id ON bank_transactions(plaid_item_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_user_id ON bank_transactions(user_id);

-- beta_bug_reports
CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_duplicate_of ON beta_bug_reports(duplicate_of);
CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_user_id ON beta_bug_reports(user_id);

-- beta_feature_tracking
CREATE INDEX IF NOT EXISTS idx_beta_feature_tracking_user_id ON beta_feature_tracking(user_id);

-- beta_feedback
CREATE INDEX IF NOT EXISTS idx_beta_feedback_user_id ON beta_feedback(user_id);

-- beta_session_analytics
CREATE INDEX IF NOT EXISTS idx_beta_session_analytics_user_id ON beta_session_analytics(user_id);

-- beta_testers
CREATE INDEX IF NOT EXISTS idx_beta_testers_user_id ON beta_testers(user_id);

-- city_data_sources
CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id ON city_data_sources(city_id);

-- city_onboarding_tasks
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned_to ON city_onboarding_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_id ON city_onboarding_tasks(city_id);

-- competitive_alerts
CREATE INDEX IF NOT EXISTS idx_competitive_alerts_user_id ON competitive_alerts(user_id);

-- compliance_checklists
CREATE INDEX IF NOT EXISTS idx_compliance_checklists_user_id ON compliance_checklists(user_id);

-- compliance_scans
CREATE INDEX IF NOT EXISTS idx_compliance_scans_user_id ON compliance_scans(user_id);
