/*
  # Fix Foreign Key Indexes - Batch 1
  
  1. Performance Improvements
    - Add indexes for foreign keys in ab_test_results
    - Add indexes for foreign keys in action_assignments
    - Add indexes for foreign keys in action_synergies
    - Add indexes for foreign keys in ai_conversations
    - Add indexes for foreign keys in ai_cost_alerts
    - Add indexes for foreign keys in ai_response_cache
    - Add indexes for foreign keys in ai_usage_tracking
    - Add indexes for foreign keys in alert_deliveries
    - Add indexes for foreign keys in autopilot_performance
    - Add indexes for foreign keys in autopilot_recommendations
    - Add indexes for foreign keys in autopilot_weekly_reports
    - Add indexes for foreign keys in bank_accounts
    - Add indexes for foreign keys in bank_transactions
  
  2. Notes
    - These indexes improve query performance for foreign key lookups
    - Uses IF NOT EXISTS to prevent errors on re-run
*/

-- ab_test_results indexes
CREATE INDEX IF NOT EXISTS idx_ab_test_results_experiment_id 
  ON public.ab_test_results(experiment_id);
CREATE INDEX IF NOT EXISTS idx_ab_test_results_user_id 
  ON public.ab_test_results(user_id);

-- action_assignments indexes
CREATE INDEX IF NOT EXISTS idx_action_assignments_action_id 
  ON public.action_assignments(action_id);
CREATE INDEX IF NOT EXISTS idx_action_assignments_action_plan_id 
  ON public.action_assignments(action_plan_id);
CREATE INDEX IF NOT EXISTS idx_action_assignments_user_id 
  ON public.action_assignments(user_id);

-- action_synergies indexes
CREATE INDEX IF NOT EXISTS idx_action_synergies_action2 
  ON public.action_synergies(action2);

-- ai_conversations indexes
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id 
  ON public.ai_conversations(user_id);

-- ai_cost_alerts indexes
CREATE INDEX IF NOT EXISTS idx_ai_cost_alerts_user_id 
  ON public.ai_cost_alerts(user_id);

-- ai_response_cache indexes
CREATE INDEX IF NOT EXISTS idx_ai_response_cache_user_id 
  ON public.ai_response_cache(user_id);

-- ai_usage_tracking indexes
CREATE INDEX IF NOT EXISTS idx_ai_usage_tracking_user_id 
  ON public.ai_usage_tracking(user_id);

-- alert_deliveries indexes
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_alert_id 
  ON public.alert_deliveries(alert_id);
CREATE INDEX IF NOT EXISTS idx_alert_deliveries_user_id 
  ON public.alert_deliveries(user_id);

-- autopilot_performance indexes
CREATE INDEX IF NOT EXISTS idx_autopilot_performance_recommendation_id 
  ON public.autopilot_performance(recommendation_id);
CREATE INDEX IF NOT EXISTS idx_autopilot_performance_user_id 
  ON public.autopilot_performance(user_id);

-- autopilot_recommendations indexes
CREATE INDEX IF NOT EXISTS idx_autopilot_recommendations_user_id 
  ON public.autopilot_recommendations(user_id);

-- autopilot_weekly_reports indexes
CREATE INDEX IF NOT EXISTS idx_autopilot_weekly_reports_user_id 
  ON public.autopilot_weekly_reports(user_id);

-- bank_accounts indexes
CREATE INDEX IF NOT EXISTS idx_bank_accounts_plaid_item_id 
  ON public.bank_accounts(plaid_item_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_user_id 
  ON public.bank_accounts(user_id);

-- bank_transactions indexes
CREATE INDEX IF NOT EXISTS idx_bank_transactions_plaid_item_id 
  ON public.bank_transactions(plaid_item_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_user_id 
  ON public.bank_transactions(user_id);
