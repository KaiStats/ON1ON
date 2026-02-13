/*
  # Comprehensive Security and Performance Fixes - Part 4
  
  1. Remove Unused Indexes (Batch 2 - Application tables)
*/

-- Remove Unused Indexes - Core Application Tables
DROP INDEX IF EXISTS public.idx_revenue_scans_city_id;
DROP INDEX IF EXISTS public.idx_revenue_scans_user_created;
DROP INDEX IF EXISTS public.idx_revenue_scans_efficiency;
DROP INDEX IF EXISTS public.idx_revenue_scans_user_status;
DROP INDEX IF EXISTS public.idx_revenue_scans_completed;
DROP INDEX IF EXISTS public.idx_revenue_scans_subscription_id;

DROP INDEX IF EXISTS public.idx_ai_revenue_alerts_user_unread;
DROP INDEX IF EXISTS public.idx_ai_revenue_alerts_user_priority;
DROP INDEX IF EXISTS public.idx_ai_revenue_alerts_type;
DROP INDEX IF EXISTS public.idx_alerts_user_created;
DROP INDEX IF EXISTS public.idx_alerts_user_priority;
DROP INDEX IF EXISTS public.idx_alerts_high_priority;

DROP INDEX IF EXISTS public.idx_subscriptions_user_active;
DROP INDEX IF EXISTS public.idx_subscriptions_user_status;
DROP INDEX IF EXISTS public.idx_subscriptions_active;
DROP INDEX IF EXISTS public.idx_subscriptions_user_id;

DROP INDEX IF EXISTS public.idx_user_profiles_email;
DROP INDEX IF EXISTS public.idx_user_profiles_city_id;
DROP INDEX IF EXISTS public.idx_user_purchases_user_id;

-- Remove Unused Indexes - Beta Testing Tables
DROP INDEX IF EXISTS public.idx_beta_testers_user_id;
DROP INDEX IF EXISTS public.idx_beta_feedback_user_id;
DROP INDEX IF EXISTS public.idx_beta_bug_reports_user_id;
DROP INDEX IF EXISTS public.idx_beta_bug_reports_duplicate_of;
DROP INDEX IF EXISTS public.idx_beta_feature_tracking_user_id;
DROP INDEX IF EXISTS public.idx_beta_session_analytics_user_id;

-- Remove Unused Indexes - Autopilot Tables
DROP INDEX IF EXISTS public.idx_autopilot_recommendations_user_id;
DROP INDEX IF EXISTS public.idx_autopilot_performance_user_id;
DROP INDEX IF EXISTS public.idx_autopilot_performance_recommendation_id;
DROP INDEX IF EXISTS public.idx_autopilot_weekly_reports_user_id;

-- Remove Unused Indexes - Competitive/Compliance Tables
DROP INDEX IF EXISTS public.idx_competitive_alerts_user_id;
DROP INDEX IF EXISTS public.idx_compliance_checklists_user_id;
DROP INDEX IF EXISTS public.idx_compliance_scans_user_id;

-- Remove Unused Indexes - City Tables
DROP INDEX IF EXISTS public.idx_city_data_sources_city_id;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_city_id;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_assigned_to;

-- Remove Unused Indexes - Demo/Pricing Tables
DROP INDEX IF EXISTS public.idx_demo_bookings_user_id;
DROP INDEX IF EXISTS public.idx_pricing_experiments_user_id;
DROP INDEX IF EXISTS public.idx_pricing_features_tier_id;

-- Remove Unused Indexes - Referral Tables
DROP INDEX IF EXISTS public.idx_referral_codes_user_id;
DROP INDEX IF EXISTS public.idx_referrals_referrer_id;
DROP INDEX IF EXISTS public.idx_referrals_referred_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referrer_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_referral_id;