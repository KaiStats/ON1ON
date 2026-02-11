/*
  # Fix Missing Foreign Key Indexes - Part 2
  
  1. Performance Improvements
    - Add indexes on all foreign key columns (Part 2 of 3)
    - Covers tables D-P alphabetically
    
  2. Tables Fixed
    - default_predictions (user_id)
    - demo_bookings (user_id)
    - experiment_assignments (experiment_id)
    - food_trucks (user_id)
    - implemented_recommendations (alert_id, user_id)
    - intervention_outcomes (action_id, user_id)
    - intervention_test_outcomes (user_id)
    - notification_history (user_id)
    - notification_queue (alert_id, user_id)
    - nps_responses (user_id)
    - outcome_tracking (user_id)
    - page_transitions (user_id)
    - performance_metrics (user_id)
    - permit_predictions (subscription_id, user_id)
    - prediction_outcomes (user_id)
    - pricing_experiments (user_id)
    - pricing_features (tier_id)
*/

-- default_predictions
CREATE INDEX IF NOT EXISTS idx_default_predictions_user_id ON public.default_predictions(user_id);

-- demo_bookings
CREATE INDEX IF NOT EXISTS idx_demo_bookings_user_id ON public.demo_bookings(user_id);

-- experiment_assignments
CREATE INDEX IF NOT EXISTS idx_experiment_assignments_experiment_id ON public.experiment_assignments(experiment_id);

-- food_trucks
CREATE INDEX IF NOT EXISTS idx_food_trucks_user_id ON public.food_trucks(user_id);

-- implemented_recommendations
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_alert_id ON public.implemented_recommendations(alert_id);
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_user_id ON public.implemented_recommendations(user_id);

-- intervention_outcomes
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_action_id ON public.intervention_outcomes(action_id);
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_user_id ON public.intervention_outcomes(user_id);

-- intervention_test_outcomes
CREATE INDEX IF NOT EXISTS idx_intervention_test_outcomes_user_id ON public.intervention_test_outcomes(user_id);

-- notification_history
CREATE INDEX IF NOT EXISTS idx_notification_history_user_id ON public.notification_history(user_id);

-- notification_queue
CREATE INDEX IF NOT EXISTS idx_notification_queue_alert_id ON public.notification_queue(alert_id);
CREATE INDEX IF NOT EXISTS idx_notification_queue_user_id ON public.notification_queue(user_id);

-- nps_responses
CREATE INDEX IF NOT EXISTS idx_nps_responses_user_id ON public.nps_responses(user_id);

-- outcome_tracking
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_user_id ON public.outcome_tracking(user_id);

-- page_transitions
CREATE INDEX IF NOT EXISTS idx_page_transitions_user_id ON public.page_transitions(user_id);

-- performance_metrics
CREATE INDEX IF NOT EXISTS idx_performance_metrics_user_id ON public.performance_metrics(user_id);

-- permit_predictions
CREATE INDEX IF NOT EXISTS idx_permit_predictions_subscription_id ON public.permit_predictions(subscription_id);
CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_id ON public.permit_predictions(user_id);

-- prediction_outcomes
CREATE INDEX IF NOT EXISTS idx_prediction_outcomes_user_id ON public.prediction_outcomes(user_id);

-- pricing_experiments
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_user_id ON public.pricing_experiments(user_id);

-- pricing_features
CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id ON public.pricing_features(tier_id);