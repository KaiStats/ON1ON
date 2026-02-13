/*
  # Database Performance Optimization

  ## Performance Indexes

  Adds indexes to optimize common query patterns.

  ## Performance Targets
  - Query time: < 200ms average
*/

-- Revenue Scans Performance Indexes
CREATE INDEX IF NOT EXISTS idx_revenue_scans_user_created
  ON revenue_scans(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_revenue_scans_status
  ON revenue_scans(status)
  WHERE status IS NOT NULL;

-- AI Revenue Alerts Performance Indexes
CREATE INDEX IF NOT EXISTS idx_ai_alerts_user_created
  ON ai_revenue_alerts(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_alerts_priority
  ON ai_revenue_alerts(priority)
  WHERE priority >= 3;

-- Demo Bookings Performance Indexes
CREATE INDEX IF NOT EXISTS idx_demo_bookings_demo_date
  ON demo_bookings(demo_date DESC);

CREATE INDEX IF NOT EXISTS idx_demo_bookings_status
  ON demo_bookings(status);

-- User Profiles Performance Indexes
CREATE INDEX IF NOT EXISTS idx_user_profiles_email
  ON user_profiles(email);

-- Chat Inquiries Performance Indexes
CREATE INDEX IF NOT EXISTS idx_chat_inquiries_created
  ON chat_inquiries(created_at DESC);

-- Referrals Performance Indexes  
CREATE INDEX IF NOT EXISTS idx_referrals_referrer
  ON referrals(referrer_id);

-- Analyze tables
ANALYZE revenue_scans;
ANALYZE ai_revenue_alerts;
ANALYZE demo_bookings;
ANALYZE user_profiles;
