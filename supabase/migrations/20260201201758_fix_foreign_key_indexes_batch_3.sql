/*
  # Fix Foreign Key Indexes - Batch 3
  
  1. Performance Improvements
    - Add indexes for foreign keys in food_trucks
    - Add indexes for foreign keys in ground_truth_outcomes
    - Add indexes for foreign keys in implemented_recommendations
    - Add indexes for foreign keys in intervention_outcomes
    - Add indexes for foreign keys in intervention_test_outcomes
    - Add indexes for foreign keys in lender_alerts
    - Add indexes for foreign keys in lender_communications
    - Add indexes for foreign keys in lender_operator_assignments
    - Add indexes for foreign keys in lender_users
    - Add indexes for foreign keys in location_history
    - Add indexes for foreign keys in location_performance
    - Add indexes for foreign keys in notification_history
    - Add indexes for foreign keys in notification_queue
*/

-- food_trucks indexes
CREATE INDEX IF NOT EXISTS idx_food_trucks_user_id 
  ON public.food_trucks(user_id);

-- ground_truth_outcomes indexes
CREATE INDEX IF NOT EXISTS idx_ground_truth_outcomes_user_id 
  ON public.ground_truth_outcomes(user_id);

-- implemented_recommendations indexes
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_alert_id 
  ON public.implemented_recommendations(alert_id);
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_user_id 
  ON public.implemented_recommendations(user_id);

-- intervention_outcomes indexes
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_action_assignment_id 
  ON public.intervention_outcomes(action_assignment_id);
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_action_id 
  ON public.intervention_outcomes(action_id);
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_user_id 
  ON public.intervention_outcomes(user_id);

-- intervention_test_outcomes indexes
CREATE INDEX IF NOT EXISTS idx_intervention_test_outcomes_user_id 
  ON public.intervention_test_outcomes(user_id);

-- lender_alerts indexes
CREATE INDEX IF NOT EXISTS idx_lender_alerts_lender_id 
  ON public.lender_alerts(lender_id);
CREATE INDEX IF NOT EXISTS idx_lender_alerts_operator_id 
  ON public.lender_alerts(operator_id);

-- lender_communications indexes
CREATE INDEX IF NOT EXISTS idx_lender_communications_lender_id 
  ON public.lender_communications(lender_id);
CREATE INDEX IF NOT EXISTS idx_lender_communications_operator_id 
  ON public.lender_communications(operator_id);

-- lender_operator_assignments indexes
CREATE INDEX IF NOT EXISTS idx_lender_operator_assignments_operator_id 
  ON public.lender_operator_assignments(operator_id);

-- lender_users indexes
CREATE INDEX IF NOT EXISTS idx_lender_users_user_id 
  ON public.lender_users(user_id);

-- location_history indexes
CREATE INDEX IF NOT EXISTS idx_location_history_user_id 
  ON public.location_history(user_id);

-- location_performance indexes
CREATE INDEX IF NOT EXISTS idx_location_performance_user_id 
  ON public.location_performance(user_id);

-- notification_history indexes
CREATE INDEX IF NOT EXISTS idx_notification_history_user_id 
  ON public.notification_history(user_id);

-- notification_queue indexes
CREATE INDEX IF NOT EXISTS idx_notification_queue_alert_id 
  ON public.notification_queue(alert_id);
CREATE INDEX IF NOT EXISTS idx_notification_queue_user_id 
  ON public.notification_queue(user_id);
