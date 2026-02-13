/*
  # Critical Security and Performance Fixes - Part 3
  
  ## Changes
  1. Remove unused indexes (Batch 4: R tables)
  2. Remove unused indexes (Batch 5: S-V tables)
*/

-- Remove unused indexes (Batch 4: R)
DROP INDEX IF EXISTS public.idx_referral_codes_user_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referral_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referrer_id;
DROP INDEX IF EXISTS public.idx_referrals_referred_id;
DROP INDEX IF EXISTS public.idx_referrals_referrer_id;
DROP INDEX IF EXISTS public.idx_revenue_impact_tracking_user_id;
DROP INDEX IF EXISTS public.idx_revenue_predictions_user_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_city_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_subscription_id;
DROP INDEX IF EXISTS public.idx_revenue_tracking_implemented_recommendation_id;
DROP INDEX IF EXISTS public.idx_revenue_tracking_user_id;
DROP INDEX IF EXISTS public.idx_risk_alerts_assessment_id;
DROP INDEX IF EXISTS public.idx_risk_alerts_user_id;
DROP INDEX IF EXISTS public.idx_risk_assessments_user_id;
DROP INDEX IF EXISTS public.idx_risk_indicators_user_id;

-- Remove unused indexes (Batch 5: S-V)
DROP INDEX IF EXISTS public.idx_scan_violations_scan_id;
DROP INDEX IF EXISTS public.idx_scheduled_payments_user_id;
DROP INDEX IF EXISTS public.idx_si_alerts_user_id;
DROP INDEX IF EXISTS public.idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS public.idx_si_opportunities_user_id;
DROP INDEX IF EXISTS public.idx_si_predictions_user_id;
DROP INDEX IF EXISTS public.idx_sms_messages_alert_id;
DROP INDEX IF EXISTS public.idx_sms_messages_user_id;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_sms_message_id;
DROP INDEX IF EXISTS public.idx_sms_quick_actions_user_id;
DROP INDEX IF EXISTS public.idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS public.idx_subscriptions_user_id;
DROP INDEX IF EXISTS public.idx_success_stories_user_id;
DROP INDEX IF EXISTS public.idx_user_action_plans_risk_assessment_id;
DROP INDEX IF EXISTS public.idx_user_action_plans_user_id;
DROP INDEX IF EXISTS public.idx_user_events_user_id;
DROP INDEX IF EXISTS public.idx_user_permits_permit_type_id;
DROP INDEX IF EXISTS public.idx_user_permits_user_id;
DROP INDEX IF EXISTS public.idx_user_profiles_city_id;
DROP INDEX IF EXISTS public.idx_user_purchases_user_id;
DROP INDEX IF EXISTS public.idx_user_quick_wins_quick_win_id;
DROP INDEX IF EXISTS public.idx_user_sessions_user_id;
DROP INDEX IF EXISTS public.idx_vegas_events_location_id;