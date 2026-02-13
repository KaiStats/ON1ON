/*
  # Real-Time Success Tracking System

  1. New Tables
    - `implemented_recommendations`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `alert_id` (uuid, foreign key to ai_revenue_alerts)
      - `recommendation_type` (pricing|event|location|operations|menu)
      - `recommendation_title` (text)
      - `expected_monthly_impact` (numeric) - What we predicted
      - `implemented_date` (date)
      - `baseline_revenue` (numeric) - Revenue before implementation
      - `validation_started_at` (timestamptz)
      - `validation_status` (pending|validating|validated|failed)
      - `notes` (text) - User notes about implementation
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `revenue_tracking`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `implemented_recommendation_id` (uuid, foreign key)
      - `tracking_date` (date)
      - `daily_revenue` (numeric)
      - `items_sold` (jsonb) - Optional detailed breakdown
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Users can only access their own data
    - Add policies for CRUD operations

  3. Indexes
    - Performance indexes on user_id, dates, and foreign keys
*/

-- Create implemented_recommendations table
CREATE TABLE IF NOT EXISTS implemented_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_id uuid REFERENCES ai_revenue_alerts(id) ON DELETE SET NULL,
  recommendation_type text NOT NULL CHECK (recommendation_type IN ('pricing', 'event', 'location', 'operations', 'menu', 'upselling', 'service_speed')),
  recommendation_title text NOT NULL,
  expected_monthly_impact numeric NOT NULL DEFAULT 0,
  implemented_date date NOT NULL DEFAULT CURRENT_DATE,
  baseline_revenue numeric NOT NULL DEFAULT 0,
  validation_started_at timestamptz DEFAULT now(),
  validation_status text NOT NULL DEFAULT 'pending' CHECK (validation_status IN ('pending', 'validating', 'validated', 'failed')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create revenue_tracking table
CREATE TABLE IF NOT EXISTS revenue_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  implemented_recommendation_id uuid REFERENCES implemented_recommendations(id) ON DELETE CASCADE,
  tracking_date date NOT NULL DEFAULT CURRENT_DATE,
  daily_revenue numeric NOT NULL DEFAULT 0,
  items_sold jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE implemented_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_tracking ENABLE ROW LEVEL SECURITY;

-- Policies for implemented_recommendations
CREATE POLICY "Users can view own implemented recommendations"
  ON implemented_recommendations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own implemented recommendations"
  ON implemented_recommendations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own implemented recommendations"
  ON implemented_recommendations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own implemented recommendations"
  ON implemented_recommendations
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Policies for revenue_tracking
CREATE POLICY "Users can view own revenue tracking"
  ON revenue_tracking
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own revenue tracking"
  ON revenue_tracking
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own revenue tracking"
  ON revenue_tracking
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own revenue tracking"
  ON revenue_tracking
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_user_id
  ON implemented_recommendations(user_id);

CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_alert_id
  ON implemented_recommendations(alert_id);

CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_implemented_date
  ON implemented_recommendations(implemented_date);

CREATE INDEX IF NOT EXISTS idx_implemented_recommendations_validation_status
  ON implemented_recommendations(validation_status);

CREATE INDEX IF NOT EXISTS idx_revenue_tracking_user_id
  ON revenue_tracking(user_id);

CREATE INDEX IF NOT EXISTS idx_revenue_tracking_recommendation_id
  ON revenue_tracking(implemented_recommendation_id);

CREATE INDEX IF NOT EXISTS idx_revenue_tracking_date
  ON revenue_tracking(tracking_date);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_implemented_recommendations_updated_at
  BEFORE UPDATE ON implemented_recommendations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate actual monthly increase
CREATE OR REPLACE FUNCTION calculate_actual_revenue_increase(
  recommendation_id uuid,
  days_to_analyze integer DEFAULT 30
)
RETURNS TABLE (
  baseline_avg numeric,
  current_avg numeric,
  actual_increase numeric,
  days_tracked integer
) AS $$
BEGIN
  RETURN QUERY
  WITH recommendation_info AS (
    SELECT
      ir.baseline_revenue,
      ir.implemented_date
    FROM implemented_recommendations ir
    WHERE ir.id = recommendation_id
  ),
  recent_revenue AS (
    SELECT
      AVG(rt.daily_revenue) as avg_revenue,
      COUNT(*) as days
    FROM revenue_tracking rt
    WHERE rt.implemented_recommendation_id = recommendation_id
      AND rt.tracking_date >= CURRENT_DATE - days_to_analyze
  )
  SELECT
    ri.baseline_revenue / 30.0 as baseline_avg,
    COALESCE(rr.avg_revenue, ri.baseline_revenue / 30.0) as current_avg,
    COALESCE(rr.avg_revenue - (ri.baseline_revenue / 30.0), 0) as actual_increase,
    COALESCE(rr.days, 0)::integer as days_tracked
  FROM recommendation_info ri
  CROSS JOIN recent_revenue rr;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;