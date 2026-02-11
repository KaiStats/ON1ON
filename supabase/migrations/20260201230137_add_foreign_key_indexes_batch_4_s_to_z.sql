/*
  # Add Foreign Key Indexes - Batch 4 (S-Z Tables)
  
  1. Performance
    - Add indexes on foreign key columns for tables S-Z
    - Improves JOIN and foreign key constraint performance
    
  2. Tables Covered
    - scan_violations
    - scheduled_payments
    - si_alerts
    - si_monitoring_data
    - si_opportunities
    - si_predictions
    - sms_messages
    - sms_quick_actions
    - subscription_usage
    - subscriptions
    - success_stories
    - user_action_plans
    - user_events
    - user_permits
    - user_profiles
    - user_purchases
    - user_quick_wins
    - user_sessions
    - vegas_events
*/

-- scan_violations
CREATE INDEX IF NOT EXISTS idx_scan_violations_scan_id ON scan_violations(scan_id);

-- scheduled_payments
CREATE INDEX IF NOT EXISTS idx_scheduled_payments_user_id ON scheduled_payments(user_id);

-- si_alerts
CREATE INDEX IF NOT EXISTS idx_si_alerts_user_id ON si_alerts(user_id);

-- si_monitoring_data
CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id ON si_monitoring_data(source_id);

-- si_opportunities
CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_id ON si_opportunities(user_id);

-- si_predictions
CREATE INDEX IF NOT EXISTS idx_si_predictions_user_id ON si_predictions(user_id);

-- sms_messages
CREATE INDEX IF NOT EXISTS idx_sms_messages_alert_id ON sms_messages(alert_id);
CREATE INDEX IF NOT EXISTS idx_sms_messages_user_id ON sms_messages(user_id);

-- sms_quick_actions
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_sms_message_id ON sms_quick_actions(sms_message_id);
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_user_id ON sms_quick_actions(user_id);

-- subscription_usage
CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id ON subscription_usage(subscription_id);

-- subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);

-- success_stories
CREATE INDEX IF NOT EXISTS idx_success_stories_user_id ON success_stories(user_id);

-- user_action_plans
CREATE INDEX IF NOT EXISTS idx_user_action_plans_risk_assessment_id ON user_action_plans(risk_assessment_id);
CREATE INDEX IF NOT EXISTS idx_user_action_plans_user_id ON user_action_plans(user_id);

-- user_events
CREATE INDEX IF NOT EXISTS idx_user_events_user_id ON user_events(user_id);

-- user_permits
CREATE INDEX IF NOT EXISTS idx_user_permits_permit_type_id ON user_permits(permit_type_id);
CREATE INDEX IF NOT EXISTS idx_user_permits_user_id ON user_permits(user_id);

-- user_profiles
CREATE INDEX IF NOT EXISTS idx_user_profiles_city_id ON user_profiles(city_id);

-- user_purchases
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id ON user_purchases(user_id);

-- user_quick_wins
CREATE INDEX IF NOT EXISTS idx_user_quick_wins_quick_win_id ON user_quick_wins(quick_win_id);

-- user_sessions
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);

-- vegas_events
CREATE INDEX IF NOT EXISTS idx_vegas_events_location_id ON vegas_events(location_id);
