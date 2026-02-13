/*
  # Add Foreign Key Indexes - Batch 3 (N-R Tables)
  
  1. Performance
    - Add indexes on foreign key columns for tables N-R
    - Improves JOIN and foreign key constraint performance
    
  2. Tables Covered
    - notification_history
    - notification_queue
    - nps_responses
    - outcome_tracking
    - page_transitions
    - performance_metrics
    - permit_predictions
    - prediction_outcomes
    - pricing_experiments
    - pricing_features
    - referral_codes
    - referral_payouts
    - referrals
    - revenue_impact_tracking
    - revenue_predictions
    - revenue_scans
    - revenue_tracking
    - risk_alerts
    - risk_assessments
    - risk_indicators
*/

-- notification_history
CREATE INDEX IF NOT EXISTS idx_notification_history_user_id ON notification_history(user_id);

-- notification_queue
CREATE INDEX IF NOT EXISTS idx_notification_queue_alert_id ON notification_queue(alert_id);
CREATE INDEX IF NOT EXISTS idx_notification_queue_user_id ON notification_queue(user_id);

-- nps_responses
CREATE INDEX IF NOT EXISTS idx_nps_responses_user_id ON nps_responses(user_id);

-- outcome_tracking
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_prediction_id ON outcome_tracking(prediction_id);
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_snapshot_id ON outcome_tracking(snapshot_id);
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_user_id ON outcome_tracking(user_id);

-- page_transitions
CREATE INDEX IF NOT EXISTS idx_page_transitions_user_id ON page_transitions(user_id);

-- performance_metrics
CREATE INDEX IF NOT EXISTS idx_performance_metrics_user_id ON performance_metrics(user_id);

-- permit_predictions
CREATE INDEX IF NOT EXISTS idx_permit_predictions_subscription_id ON permit_predictions(subscription_id);
CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_id ON permit_predictions(user_id);

-- prediction_outcomes
CREATE INDEX IF NOT EXISTS idx_prediction_outcomes_user_id ON prediction_outcomes(user_id);

-- pricing_experiments
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_user_id ON pricing_experiments(user_id);

-- pricing_features
CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id ON pricing_features(tier_id);

-- referral_codes
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id ON referral_codes(user_id);

-- referral_payouts
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referral_id ON referral_payouts(referral_id);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id ON referral_payouts(referrer_id);

-- referrals
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id ON referrals(referred_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id ON referrals(referrer_id);

-- revenue_impact_tracking
CREATE INDEX IF NOT EXISTS idx_revenue_impact_tracking_user_id ON revenue_impact_tracking(user_id);

-- revenue_predictions
CREATE INDEX IF NOT EXISTS idx_revenue_predictions_user_id ON revenue_predictions(user_id);

-- revenue_scans
CREATE INDEX IF NOT EXISTS idx_revenue_scans_city_id ON revenue_scans(city_id);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_subscription_id ON revenue_scans(subscription_id);

-- revenue_tracking
CREATE INDEX IF NOT EXISTS idx_revenue_tracking_implemented_recommendation_id ON revenue_tracking(implemented_recommendation_id);
CREATE INDEX IF NOT EXISTS idx_revenue_tracking_user_id ON revenue_tracking(user_id);

-- risk_alerts
CREATE INDEX IF NOT EXISTS idx_risk_alerts_assessment_id ON risk_alerts(assessment_id);
CREATE INDEX IF NOT EXISTS idx_risk_alerts_user_id ON risk_alerts(user_id);

-- risk_assessments
CREATE INDEX IF NOT EXISTS idx_risk_assessments_user_id ON risk_assessments(user_id);

-- risk_indicators
CREATE INDEX IF NOT EXISTS idx_risk_indicators_user_id ON risk_indicators(user_id);
