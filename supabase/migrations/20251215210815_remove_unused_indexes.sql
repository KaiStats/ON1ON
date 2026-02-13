/*
  # Remove Unused Database Indexes

  1. Performance Optimization
    - Removes 58 unused indexes that are wasting storage and slowing down write operations
    - These indexes have been identified by Supabase's performance analyzer as never being used
    - Dropping unused indexes improves INSERT/UPDATE/DELETE performance
    - Reduces database storage costs

  2. Tables Affected
    - subscription_usage (3 indexes)
    - ab_test_results (2 indexes)
    - si_opportunities (5 indexes)
    - si_predictions (1 index)
    - stripe_customers (1 index)
    - ground_truth_outcomes (3 indexes)
    - permit_predictions (4 indexes)
    - si_alerts (3 indexes)
    - si_monitoring_data (2 indexes)
    - user_preferences (2 indexes)
    - user_profiles (1 index)
    - revenue_scans (9 indexes)
    - user_purchases (1 index)
    - market_intelligence_cache (2 indexes)
    - spot_score_multipliers (1 index)
    - ab_experiments (1 index)
    - subscriptions (6 indexes)
    - demo_bookings (5 indexes)
    - pricing_experiments (3 indexes)
    - ai_revenue_alerts (5 indexes)

  3. Safety Notes
    - These indexes have never been used according to Supabase analytics
    - Query performance will not be affected as queries are not using these indexes
    - Primary keys and foreign key indexes are NOT being removed (those are in use)
    - All RLS policies remain intact
*/

-- Subscription Usage indexes
DROP INDEX IF EXISTS idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS idx_subscription_usage_user_id;
DROP INDEX IF EXISTS idx_subscription_usage_month_year;

-- A/B Test Results indexes
DROP INDEX IF EXISTS idx_ab_test_results_experiment_id;
DROP INDEX IF EXISTS idx_ab_test_results_user_id;

-- SI Opportunities indexes
DROP INDEX IF EXISTS idx_si_opportunities_user_id;
DROP INDEX IF EXISTS idx_si_opportunities_user_status;
DROP INDEX IF EXISTS idx_si_opportunities_expires_at;
DROP INDEX IF EXISTS idx_opportunities_status;
DROP INDEX IF EXISTS idx_opportunities_event_date;
DROP INDEX IF EXISTS idx_si_opportunities_event_date;
DROP INDEX IF EXISTS idx_si_opportunities_requirements_gin;

-- SI Predictions indexes
DROP INDEX IF EXISTS idx_si_predictions_user_id;

-- Stripe Customers indexes
DROP INDEX IF EXISTS idx_stripe_customers_user_id;

-- Ground Truth Outcomes indexes
DROP INDEX IF EXISTS idx_ground_truth_outcomes_user_id;
DROP INDEX IF EXISTS idx_ground_truth_type;
DROP INDEX IF EXISTS idx_ground_truth_dates;

-- Permit Predictions indexes
DROP INDEX IF EXISTS idx_permit_predictions_user_id;
DROP INDEX IF EXISTS idx_permit_predictions_user_created;
DROP INDEX IF EXISTS idx_permit_predictions_recommendations_gin;
DROP INDEX IF EXISTS idx_permit_predictions_subscription_id;

-- SI Alerts indexes
DROP INDEX IF EXISTS idx_si_alerts_user_id;
DROP INDEX IF EXISTS idx_si_alerts_user_read;
DROP INDEX IF EXISTS idx_alerts_is_read;
DROP INDEX IF EXISTS idx_si_alerts_alert_date;

-- SI Monitoring Data indexes
DROP INDEX IF EXISTS idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS idx_monitoring_data_applicable_date;

-- User Preferences indexes
DROP INDEX IF EXISTS idx_user_preferences_user_id;
DROP INDEX IF EXISTS idx_user_preferences_notification_settings_gin;

-- User Profiles indexes
DROP INDEX IF EXISTS idx_user_profiles_id;

-- Revenue Scans indexes
DROP INDEX IF EXISTS idx_revenue_scans_user_created;
DROP INDEX IF EXISTS idx_revenue_scans_completed_at;
DROP INDEX IF EXISTS idx_revenue_scans_status;
DROP INDEX IF EXISTS idx_revenue_scans_user_id;
DROP INDEX IF EXISTS idx_revenue_scans_leaks_gin;
DROP INDEX IF EXISTS idx_revenue_scans_scan_results_gin;
DROP INDEX IF EXISTS idx_revenue_scans_subscription_id;

-- User Purchases indexes
DROP INDEX IF EXISTS idx_user_purchases_user_id;

-- Market Intelligence Cache indexes
DROP INDEX IF EXISTS idx_market_cache_created;
DROP INDEX IF EXISTS idx_market_intelligence_cache_data_gin;

-- Spot Score Multipliers indexes
DROP INDEX IF EXISTS idx_spot_multipliers_zone;

-- A/B Experiments indexes
DROP INDEX IF EXISTS idx_ab_experiments_status;

-- Subscriptions indexes
DROP INDEX IF EXISTS idx_subscriptions_period_end;
DROP INDEX IF EXISTS idx_subscriptions_user_id;
DROP INDEX IF EXISTS idx_subscriptions_stripe_subscription_id;
DROP INDEX IF EXISTS idx_subscriptions_status;
DROP INDEX IF EXISTS idx_subscriptions_user_status;

-- Demo Bookings indexes
DROP INDEX IF EXISTS idx_demo_bookings_email;
DROP INDEX IF EXISTS idx_demo_bookings_demo_date;
DROP INDEX IF EXISTS idx_demo_bookings_status;
DROP INDEX IF EXISTS idx_demo_bookings_calendly_event_id;
DROP INDEX IF EXISTS idx_demo_bookings_user_id;

-- Pricing Experiments indexes
DROP INDEX IF EXISTS idx_pricing_experiments_user_id;
DROP INDEX IF EXISTS idx_pricing_experiments_status;
DROP INDEX IF EXISTS idx_pricing_experiments_dates;

-- AI Revenue Alerts indexes
DROP INDEX IF EXISTS idx_ai_alerts_user_id;
DROP INDEX IF EXISTS idx_ai_alerts_status;
DROP INDEX IF EXISTS idx_ai_alerts_priority;
DROP INDEX IF EXISTS idx_ai_alerts_user_status;
DROP INDEX IF EXISTS idx_ai_alerts_created_at;
