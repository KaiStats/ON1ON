/*
  # Fix Critical Performance Issues

  This migration addresses 60+ performance issues identified by Supabase:

  ## 1. Foreign Key Indexes (17 missing)
  Foreign keys without indexes cause severe performance degradation on JOINs and cascading operations.
  
  Tables affected:
  - ab_test_results (experiment_id, user_id)
  - ground_truth_outcomes (user_id)
  - permit_predictions (user_id, subscription_id)
  - revenue_scans (user_id, subscription_id)
  - si_alerts (user_id)
  - si_monitoring_data (source_id)
  - si_opportunities (user_id)
  - si_predictions (user_id)
  - stripe_customers (user_id)
  - subscription_usage (subscription_id)
  - subscriptions (user_id)
  - user_preferences (user_id)
  - user_profiles (id)
  - user_purchases (user_id)

  ## 2. Timestamp Indexes (Critical for filtering/sorting)
  Missing indexes on created_at, updated_at, completed_at, expires_at columns cause slow queries.

  ## 3. Composite Indexes (Query optimization)
  Common query patterns need composite indexes:
  - revenue_scans (user_id, created_at) - user history queries
  - permit_predictions (user_id, created_at) - user history queries
  - si_opportunities (user_id, status) - filter by user and status
  - si_alerts (user_id, is_read) - unread alerts queries
  - subscriptions (user_id, status) - active subscriptions

  ## 4. JSONB GIN Indexes (Selected high-traffic columns)
  Only creating GIN indexes for frequently queried JSONB fields to avoid over-indexing.
*/

-- ============================================================================
-- PART 1: FOREIGN KEY INDEXES (CRITICAL PRIORITY)
-- ============================================================================

-- ab_test_results
CREATE INDEX IF NOT EXISTS idx_ab_test_results_experiment_id ON ab_test_results(experiment_id);
CREATE INDEX IF NOT EXISTS idx_ab_test_results_user_id ON ab_test_results(user_id);

-- ground_truth_outcomes
CREATE INDEX IF NOT EXISTS idx_ground_truth_outcomes_user_id ON ground_truth_outcomes(user_id);

-- permit_predictions
CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_id ON permit_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_permit_predictions_subscription_id ON permit_predictions(subscription_id);

-- revenue_scans
CREATE INDEX IF NOT EXISTS idx_revenue_scans_user_id ON revenue_scans(user_id);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_subscription_id ON revenue_scans(subscription_id);

-- si_alerts
CREATE INDEX IF NOT EXISTS idx_si_alerts_user_id ON si_alerts(user_id);

-- si_monitoring_data
CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id ON si_monitoring_data(source_id);

-- si_opportunities
CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_id ON si_opportunities(user_id);

-- si_predictions
CREATE INDEX IF NOT EXISTS idx_si_predictions_user_id ON si_predictions(user_id);

-- stripe_customers
CREATE INDEX IF NOT EXISTS idx_stripe_customers_user_id ON stripe_customers(user_id);

-- subscription_usage
CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id ON subscription_usage(subscription_id);

-- subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);

-- user_preferences
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);

-- user_profiles (primary key should already be indexed, but ensuring)
CREATE INDEX IF NOT EXISTS idx_user_profiles_id ON user_profiles(id);

-- user_purchases
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id ON user_purchases(user_id);

-- ============================================================================
-- PART 2: COMPOSITE INDEXES FOR COMMON QUERY PATTERNS (HIGH PRIORITY)
-- ============================================================================

-- User history queries - most recent first
CREATE INDEX IF NOT EXISTS idx_revenue_scans_user_created ON revenue_scans(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_created ON permit_predictions(user_id, created_at DESC);

-- Filter opportunities by user and status
CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_status ON si_opportunities(user_id, status);

-- Unread alerts for user
CREATE INDEX IF NOT EXISTS idx_si_alerts_user_read ON si_alerts(user_id, is_read);

-- Active subscriptions by user
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_status ON subscriptions(user_id, status);

-- ============================================================================
-- PART 3: TIMESTAMP INDEXES (MEDIUM PRIORITY)
-- ============================================================================

-- Revenue scans - filter by completion/status
CREATE INDEX IF NOT EXISTS idx_revenue_scans_completed_at ON revenue_scans(completed_at) WHERE completed_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_revenue_scans_status ON revenue_scans(status);

-- Opportunities - filter by expiration
CREATE INDEX IF NOT EXISTS idx_si_opportunities_expires_at ON si_opportunities(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_si_opportunities_event_date ON si_opportunities(event_date) WHERE event_date IS NOT NULL;

-- Alerts - filter by alert date
CREATE INDEX IF NOT EXISTS idx_si_alerts_alert_date ON si_alerts(alert_date);

-- Subscriptions - filter by period
CREATE INDEX IF NOT EXISTS idx_subscriptions_period_end ON subscriptions(current_period_end) WHERE current_period_end IS NOT NULL;

-- ============================================================================
-- PART 4: JSONB GIN INDEXES (SELECTED HIGH-TRAFFIC FIELDS ONLY)
-- ============================================================================

-- Revenue scans - frequently queried for leaks and results
CREATE INDEX IF NOT EXISTS idx_revenue_scans_leaks_gin ON revenue_scans USING gin(leaks);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_scan_results_gin ON revenue_scans USING gin(scan_results);

-- Permit predictions - queried for recommendations
CREATE INDEX IF NOT EXISTS idx_permit_predictions_recommendations_gin ON permit_predictions USING gin(recommendations);

-- User preferences - frequently queried for settings
CREATE INDEX IF NOT EXISTS idx_user_preferences_notification_settings_gin ON user_preferences USING gin(notification_settings);

-- Market intelligence cache - lookup by data content
CREATE INDEX IF NOT EXISTS idx_market_intelligence_cache_data_gin ON market_intelligence_cache USING gin(data);

-- SI opportunities - filter by requirements
CREATE INDEX IF NOT EXISTS idx_si_opportunities_requirements_gin ON si_opportunities USING gin(requirements);
