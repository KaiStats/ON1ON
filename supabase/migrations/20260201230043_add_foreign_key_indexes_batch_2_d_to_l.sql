/*
  # Add Foreign Key Indexes - Batch 2 (D-L Tables)
  
  1. Performance
    - Add indexes on foreign key columns for tables D-L
    - Improves JOIN and foreign key constraint performance
    
  2. Tables Covered
    - default_predictions
    - demo_bookings
    - encryption_audit_log
    - experiment_assignments
    - food_trucks
    - ground_truth_outcomes
    - implemented_recommendations
    - intervention_outcomes
    - intervention_test_outcomes
    - lender_alerts
    - lender_communications
    - lender_operator_assignments
    - lender_users
    - location_history
    - location_performance
*/

-- default_predictions
CREATE INDEX IF NOT EXISTS idx_default_predictions_user_id ON default_predictions(user_id);

-- demo_bookings
CREATE INDEX IF NOT EXISTS idx_demo_bookings_user_id ON demo_bookings(user_id);

-- encryption_audit_log
CREATE INDEX IF NOT EXISTS idx_encryption_audit_log_user_id ON encryption_audit_log(user_id);

-- experiment_assignments
CREATE INDEX IF NOT EXISTS idx_experiment_assignments_experiment_id ON experiment_assignments(experiment_id);

-- food_trucks
CREATE INDEX IF NOT EXISTS idx_food_trucks_user_id ON food_trucks(user_id);

-- ground_truth_outcomes
CREATE INDEX IF NOT EXISTS idx_ground_truth_outcomes_user_id ON ground_truth_outcomes(user_id);

-- implemented_recommendations
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_alert_id ON implemented_recommendations(alert_id);
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_user_id ON implemented_recommendations(user_id);

-- intervention_outcomes
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_action_assignment_id ON intervention_outcomes(action_assignment_id);
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_action_id ON intervention_outcomes(action_id);
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_user_id ON intervention_outcomes(user_id);

-- intervention_test_outcomes
CREATE INDEX IF NOT EXISTS idx_intervention_test_outcomes_user_id ON intervention_test_outcomes(user_id);

-- lender_alerts
CREATE INDEX IF NOT EXISTS idx_lender_alerts_lender_id ON lender_alerts(lender_id);
CREATE INDEX IF NOT EXISTS idx_lender_alerts_operator_id ON lender_alerts(operator_id);

-- lender_communications
CREATE INDEX IF NOT EXISTS idx_lender_communications_lender_id ON lender_communications(lender_id);
CREATE INDEX IF NOT EXISTS idx_lender_communications_operator_id ON lender_communications(operator_id);

-- lender_operator_assignments
CREATE INDEX IF NOT EXISTS idx_lender_operator_assignments_operator_id ON lender_operator_assignments(operator_id);

-- lender_users
CREATE INDEX IF NOT EXISTS idx_lender_users_user_id ON lender_users(user_id);

-- location_history
CREATE INDEX IF NOT EXISTS idx_location_history_user_id ON location_history(user_id);

-- location_performance
CREATE INDEX IF NOT EXISTS idx_location_performance_user_id ON location_performance(user_id);
