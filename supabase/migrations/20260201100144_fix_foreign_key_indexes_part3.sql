/*
  # Fix Missing Foreign Key Indexes - Part 3
  
  1. Performance Improvements
    - Add indexes on all foreign key columns (Part 3 of 3)
    - Covers tables R-V alphabetically
    
  2. Tables Fixed
    - referral_codes (user_id)
    - referral_payouts (referral_id, referrer_id)
    - referrals (referred_id, referrer_id)
    - revenue_impact_tracking (user_id)
    - revenue_predictions (user_id)
    - revenue_scans (subscription_id)
    - revenue_tracking (implemented_recommendation_id, user_id)
    - risk_alerts (user_id)
    - risk_assessments (user_id)
    - risk_indicators (user_id)
    - scan_violations (scan_id)
    - si_alerts (user_id)
    - si_opportunities (user_id)
    - si_predictions (user_id)
    - sms_messages (alert_id, user_id)
    - sms_quick_actions (sms_message_id, user_id)
    - subscription_usage (subscription_id)
    - subscriptions (user_id)
    - success_stories (user_id)
    - user_action_plans (user_id)
    - user_events (user_id)
    - user_permits (user_id)
    - user_purchases (user_id)
    - user_sessions (user_id)
    - vegas_events (location_id)
*/

-- referral_codes
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id ON public.referral_codes(user_id);

-- referral_payouts
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referral_id ON public.referral_payouts(referral_id);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id ON public.referral_payouts(referrer_id);

-- referrals
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id ON public.referrals(referred_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id ON public.referrals(referrer_id);

-- revenue_impact_tracking
CREATE INDEX IF NOT EXISTS idx_revenue_impact_tracking_user_id ON public.revenue_impact_tracking(user_id);

-- revenue_predictions
CREATE INDEX IF NOT EXISTS idx_revenue_predictions_user_id ON public.revenue_predictions(user_id);

-- revenue_scans
CREATE INDEX IF NOT EXISTS idx_revenue_scans_subscription_id ON public.revenue_scans(subscription_id);

-- revenue_tracking
CREATE INDEX IF NOT EXISTS idx_revenue_tracking_implemented_recommendation_id ON public.revenue_tracking(implemented_recommendation_id);
CREATE INDEX IF NOT EXISTS idx_revenue_tracking_user_id ON public.revenue_tracking(user_id);

-- risk_alerts
CREATE INDEX IF NOT EXISTS idx_risk_alerts_user_id ON public.risk_alerts(user_id);

-- risk_assessments
CREATE INDEX IF NOT EXISTS idx_risk_assessments_user_id ON public.risk_assessments(user_id);

-- risk_indicators
CREATE INDEX IF NOT EXISTS idx_risk_indicators_user_id ON public.risk_indicators(user_id);

-- scan_violations
CREATE INDEX IF NOT EXISTS idx_scan_violations_scan_id ON public.scan_violations(scan_id);

-- si_alerts
CREATE INDEX IF NOT EXISTS idx_si_alerts_user_id ON public.si_alerts(user_id);

-- si_opportunities
CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_id ON public.si_opportunities(user_id);

-- si_predictions
CREATE INDEX IF NOT EXISTS idx_si_predictions_user_id ON public.si_predictions(user_id);

-- sms_messages
CREATE INDEX IF NOT EXISTS idx_sms_messages_alert_id ON public.sms_messages(alert_id);
CREATE INDEX IF NOT EXISTS idx_sms_messages_user_id ON public.sms_messages(user_id);

-- sms_quick_actions
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_sms_message_id ON public.sms_quick_actions(sms_message_id);
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_user_id ON public.sms_quick_actions(user_id);

-- subscription_usage
CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id ON public.subscription_usage(subscription_id);

-- subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);

-- success_stories
CREATE INDEX IF NOT EXISTS idx_success_stories_user_id ON public.success_stories(user_id);

-- user_action_plans
CREATE INDEX IF NOT EXISTS idx_user_action_plans_user_id ON public.user_action_plans(user_id);

-- user_events
CREATE INDEX IF NOT EXISTS idx_user_events_user_id ON public.user_events(user_id);

-- user_permits
CREATE INDEX IF NOT EXISTS idx_user_permits_user_id ON public.user_permits(user_id);

-- user_purchases
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id ON public.user_purchases(user_id);

-- user_sessions
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);

-- vegas_events
CREATE INDEX IF NOT EXISTS idx_vegas_events_location_id ON public.vegas_events(location_id);