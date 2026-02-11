/*
  # Fix Foreign Key Indexes - Batch 5 (Final)
  
  1. Performance Improvements
    - Add indexes for foreign keys in revenue_scans
    - Add indexes for foreign keys in revenue_tracking
    - Add indexes for foreign keys in risk_alerts
    - Add indexes for foreign keys in risk_assessments
    - Add indexes for foreign keys in risk_indicators
    - Add indexes for foreign keys in scan_violations
    - Add indexes for foreign keys in scheduled_payments
    - Add indexes for foreign keys in si_alerts
    - Add indexes for foreign keys in si_monitoring_data
    - Add indexes for foreign keys in si_opportunities
    - Add indexes for foreign keys in si_predictions
    - Add indexes for foreign keys in sms_messages
    - Add indexes for foreign keys in sms_quick_actions
    - Add indexes for foreign keys in subscription_usage
    - Add indexes for foreign keys in subscriptions
    - Add indexes for foreign keys in success_stories
    - Add indexes for foreign keys in user_action_plans
    - Add indexes for foreign keys in user_events
    - Add indexes for foreign keys in user_permits
    - Add indexes for foreign keys in user_profiles
    - Add indexes for foreign keys in user_purchases
    - Add indexes for foreign keys in user_quick_wins
    - Add indexes for foreign keys in user_sessions
    - Add indexes for foreign keys in vegas_events
*/

-- revenue_scans indexes
CREATE INDEX IF NOT EXISTS idx_revenue_scans_city_id 
  ON public.revenue_scans(city_id);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_subscription_id 
  ON public.revenue_scans(subscription_id);

-- revenue_tracking indexes
CREATE INDEX IF NOT EXISTS idx_revenue_tracking_implemented_recommendation_id 
  ON public.revenue_tracking(implemented_recommendation_id);
CREATE INDEX IF NOT EXISTS idx_revenue_tracking_user_id 
  ON public.revenue_tracking(user_id);

-- risk_alerts indexes
CREATE INDEX IF NOT EXISTS idx_risk_alerts_assessment_id 
  ON public.risk_alerts(assessment_id);
CREATE INDEX IF NOT EXISTS idx_risk_alerts_user_id 
  ON public.risk_alerts(user_id);

-- risk_assessments indexes
CREATE INDEX IF NOT EXISTS idx_risk_assessments_user_id 
  ON public.risk_assessments(user_id);

-- risk_indicators indexes
CREATE INDEX IF NOT EXISTS idx_risk_indicators_user_id 
  ON public.risk_indicators(user_id);

-- scan_violations indexes
CREATE INDEX IF NOT EXISTS idx_scan_violations_scan_id 
  ON public.scan_violations(scan_id);

-- scheduled_payments indexes
CREATE INDEX IF NOT EXISTS idx_scheduled_payments_user_id 
  ON public.scheduled_payments(user_id);

-- si_alerts indexes
CREATE INDEX IF NOT EXISTS idx_si_alerts_user_id 
  ON public.si_alerts(user_id);

-- si_monitoring_data indexes
CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id 
  ON public.si_monitoring_data(source_id);

-- si_opportunities indexes
CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_id 
  ON public.si_opportunities(user_id);

-- si_predictions indexes
CREATE INDEX IF NOT EXISTS idx_si_predictions_user_id 
  ON public.si_predictions(user_id);

-- sms_messages indexes
CREATE INDEX IF NOT EXISTS idx_sms_messages_alert_id 
  ON public.sms_messages(alert_id);
CREATE INDEX IF NOT EXISTS idx_sms_messages_user_id 
  ON public.sms_messages(user_id);

-- sms_quick_actions indexes
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_sms_message_id 
  ON public.sms_quick_actions(sms_message_id);
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_user_id 
  ON public.sms_quick_actions(user_id);

-- subscription_usage indexes
CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id 
  ON public.subscription_usage(subscription_id);

-- subscriptions indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id 
  ON public.subscriptions(user_id);

-- success_stories indexes
CREATE INDEX IF NOT EXISTS idx_success_stories_user_id 
  ON public.success_stories(user_id);

-- user_action_plans indexes
CREATE INDEX IF NOT EXISTS idx_user_action_plans_risk_assessment_id 
  ON public.user_action_plans(risk_assessment_id);
CREATE INDEX IF NOT EXISTS idx_user_action_plans_user_id 
  ON public.user_action_plans(user_id);

-- user_events indexes
CREATE INDEX IF NOT EXISTS idx_user_events_user_id 
  ON public.user_events(user_id);

-- user_permits indexes
CREATE INDEX IF NOT EXISTS idx_user_permits_permit_type_id 
  ON public.user_permits(permit_type_id);
CREATE INDEX IF NOT EXISTS idx_user_permits_user_id 
  ON public.user_permits(user_id);

-- user_profiles indexes
CREATE INDEX IF NOT EXISTS idx_user_profiles_city_id 
  ON public.user_profiles(city_id);

-- user_purchases indexes
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id 
  ON public.user_purchases(user_id);

-- user_quick_wins indexes
CREATE INDEX IF NOT EXISTS idx_user_quick_wins_quick_win_id 
  ON public.user_quick_wins(quick_win_id);

-- user_sessions indexes
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id 
  ON public.user_sessions(user_id);

-- vegas_events indexes
CREATE INDEX IF NOT EXISTS idx_vegas_events_location_id 
  ON public.vegas_events(location_id);
