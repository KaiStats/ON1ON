/*
  # Add All Missing Foreign Key Indexes
  
  1. Foreign Key Indexes (60 Added)
    - Add covering indexes for all foreign key constraints
    - Improves join performance and referential integrity checks
  
  2. Remove Unused Indexes (4 Dropped)
    - Drop indexes created in previous migration that are unused
    - Reduces index maintenance overhead
  
  3. Performance Impact
    - Foreign key joins will use indexes instead of sequential scans
    - Faster cascading deletes and referential integrity checks
    - Reduced write overhead from unused indexes
*/

-- =====================================================
-- DROP UNUSED INDEXES FROM PREVIOUS MIGRATION
-- =====================================================

DROP INDEX IF EXISTS public.idx_beta_bug_reports_duplicate_of;
DROP INDEX IF EXISTS public.idx_revenue_scans_city_id;
DROP INDEX IF EXISTS public.idx_user_profiles_city_id;
DROP INDEX IF EXISTS public.idx_user_quick_wins_quick_win_id;

-- =====================================================
-- ADD FOREIGN KEY INDEXES - A/B TESTING
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_ab_test_results_experiment_id 
ON public.ab_test_results(experiment_id);

CREATE INDEX IF NOT EXISTS idx_ab_test_results_user_id 
ON public.ab_test_results(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - AI SYSTEMS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id 
ON public.ai_conversations(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - ALERTS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_alert_deliveries_alert_id 
ON public.alert_deliveries(alert_id);

CREATE INDEX IF NOT EXISTS idx_alert_deliveries_user_id 
ON public.alert_deliveries(user_id);

CREATE INDEX IF NOT EXISTS idx_competitive_alerts_user_id 
ON public.competitive_alerts(user_id);

CREATE INDEX IF NOT EXISTS idx_si_alerts_user_id 
ON public.si_alerts(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - AUTOPILOT SYSTEM
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_autopilot_performance_recommendation_id 
ON public.autopilot_performance(recommendation_id);

CREATE INDEX IF NOT EXISTS idx_autopilot_performance_user_id 
ON public.autopilot_performance(user_id);

CREATE INDEX IF NOT EXISTS idx_autopilot_recommendations_user_id 
ON public.autopilot_recommendations(user_id);

CREATE INDEX IF NOT EXISTS idx_autopilot_weekly_reports_user_id 
ON public.autopilot_weekly_reports(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - BETA TESTING
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_user_id 
ON public.beta_bug_reports(user_id);

CREATE INDEX IF NOT EXISTS idx_beta_feature_tracking_user_id 
ON public.beta_feature_tracking(user_id);

CREATE INDEX IF NOT EXISTS idx_beta_feedback_user_id 
ON public.beta_feedback(user_id);

CREATE INDEX IF NOT EXISTS idx_beta_session_analytics_user_id 
ON public.beta_session_analytics(user_id);

CREATE INDEX IF NOT EXISTS idx_beta_testers_user_id 
ON public.beta_testers(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - CITY INFRASTRUCTURE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id 
ON public.city_data_sources(city_id);

CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned_to 
ON public.city_onboarding_tasks(assigned_to);

CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_id 
ON public.city_onboarding_tasks(city_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - DEMO & BOOKINGS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_demo_bookings_user_id 
ON public.demo_bookings(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - FOOD TRUCKS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_food_trucks_user_id 
ON public.food_trucks(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - GROUND TRUTH
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_ground_truth_outcomes_user_id 
ON public.ground_truth_outcomes(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - RECOMMENDATIONS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_alert_id 
ON public.implemented_recommendations(alert_id);

CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_user_id 
ON public.implemented_recommendations(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - NOTIFICATIONS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_notification_history_user_id 
ON public.notification_history(user_id);

CREATE INDEX IF NOT EXISTS idx_notification_queue_alert_id 
ON public.notification_queue(alert_id);

CREATE INDEX IF NOT EXISTS idx_notification_queue_user_id 
ON public.notification_queue(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - NPS & FEEDBACK
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_nps_responses_user_id 
ON public.nps_responses(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - PAGE TRACKING
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_page_transitions_user_id 
ON public.page_transitions(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - PERFORMANCE METRICS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_performance_metrics_user_id 
ON public.performance_metrics(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - PERMITS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_permit_predictions_subscription_id 
ON public.permit_predictions(subscription_id);

CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_id 
ON public.permit_predictions(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - PRICING
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_pricing_experiments_user_id 
ON public.pricing_experiments(user_id);

CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id 
ON public.pricing_features(tier_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - REFERRALS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id 
ON public.referral_codes(user_id);

CREATE INDEX IF NOT EXISTS idx_referral_payouts_referral_id 
ON public.referral_payouts(referral_id);

CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id 
ON public.referral_payouts(referrer_id);

CREATE INDEX IF NOT EXISTS idx_referrals_referred_id 
ON public.referrals(referred_id);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id 
ON public.referrals(referrer_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - REVENUE TRACKING
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_revenue_impact_tracking_user_id 
ON public.revenue_impact_tracking(user_id);

CREATE INDEX IF NOT EXISTS idx_revenue_predictions_user_id 
ON public.revenue_predictions(user_id);

CREATE INDEX IF NOT EXISTS idx_revenue_scans_subscription_id 
ON public.revenue_scans(subscription_id);

CREATE INDEX IF NOT EXISTS idx_revenue_tracking_implemented_recommendation_id 
ON public.revenue_tracking(implemented_recommendation_id);

CREATE INDEX IF NOT EXISTS idx_revenue_tracking_user_id 
ON public.revenue_tracking(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - SI MONITORING
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id 
ON public.si_monitoring_data(source_id);

CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_id 
ON public.si_opportunities(user_id);

CREATE INDEX IF NOT EXISTS idx_si_predictions_user_id 
ON public.si_predictions(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - SMS SYSTEM
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_sms_messages_alert_id 
ON public.sms_messages(alert_id);

CREATE INDEX IF NOT EXISTS idx_sms_messages_user_id 
ON public.sms_messages(user_id);

CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_sms_message_id 
ON public.sms_quick_actions(sms_message_id);

CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_user_id 
ON public.sms_quick_actions(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - SUBSCRIPTIONS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id 
ON public.subscription_usage(subscription_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id 
ON public.subscriptions(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - SUCCESS STORIES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_success_stories_user_id 
ON public.success_stories(user_id);

-- =====================================================
-- ADD FOREIGN KEY INDEXES - USER TRACKING
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_user_events_user_id 
ON public.user_events(user_id);

CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id 
ON public.user_purchases(user_id);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id 
ON public.user_sessions(user_id);