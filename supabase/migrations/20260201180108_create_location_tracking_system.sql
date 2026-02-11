/*
  # Location Tracking & Heat Map System

  1. New Tables
    - `location_history` - GPS tracking history
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `latitude` (numeric)
      - `longitude` (numeric)
      - `accuracy` (numeric, meters)
      - `timestamp` (timestamptz)
      - `daily_revenue` (numeric, nullable)
      - `is_working` (boolean)
      - `created_at` (timestamptz)

    - `location_performance` - Aggregated location analytics
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `location_name` (text)
      - `latitude` (numeric)
      - `longitude` (numeric)
      - `total_revenue` (numeric)
      - `total_days_worked` (int)
      - `avg_daily_revenue` (numeric)
      - `best_day_of_week` (int, 0-6)
      - `best_time_of_day` (text)
      - `weather_correlation` (jsonb)
      - `last_worked_at` (date)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `scheduled_payments` - Track upcoming payments for cash flow
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `description` (text)
      - `amount` (numeric)
      - `due_date` (date)
      - `frequency` (text: one-time, weekly, monthly)
      - `category` (text: loan, rent, insurance, etc.)
      - `status` (text: pending, paid, overdue)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own data

  3. Indexes
    - Spatial indexes for location queries
    - User + timestamp indexes
    - Performance optimization indexes
*/

-- Location History table
CREATE TABLE IF NOT EXISTS location_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  accuracy NUMERIC(10, 2),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  daily_revenue NUMERIC(10, 2),
  is_working BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Location Performance table (aggregated analytics)
CREATE TABLE IF NOT EXISTS location_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_name TEXT,
  address TEXT,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  total_revenue NUMERIC(12, 2) DEFAULT 0,
  total_days_worked INT DEFAULT 0,
  avg_daily_revenue NUMERIC(10, 2) DEFAULT 0,
  best_day_of_week INT,
  best_time_of_day TEXT,
  weather_correlation JSONB,
  last_worked_at DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scheduled Payments table
CREATE TABLE IF NOT EXISTS scheduled_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  due_date DATE NOT NULL,
  frequency TEXT DEFAULT 'one-time' CHECK (frequency IN ('one-time', 'weekly', 'monthly', 'quarterly', 'annual')),
  category TEXT DEFAULT 'other' CHECK (category IN ('loan', 'rent', 'insurance', 'supplies', 'permits', 'utilities', 'other')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
  auto_pay BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE location_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduled_payments ENABLE ROW LEVEL SECURITY;

-- Location History policies
CREATE POLICY "Users can view own location history"
  ON location_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own location history"
  ON location_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Location Performance policies
CREATE POLICY "Users can view own location performance"
  ON location_performance FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own location performance"
  ON location_performance FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Scheduled Payments policies
CREATE POLICY "Users can view own scheduled payments"
  ON scheduled_payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own scheduled payments"
  ON scheduled_payments FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Service role policies for batch operations
CREATE POLICY "Service role can manage location data"
  ON location_history FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage location performance"
  ON location_performance FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_location_history_user_time ON location_history(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_location_history_coordinates ON location_history(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_location_performance_user ON location_performance(user_id);
CREATE INDEX IF NOT EXISTS idx_location_performance_revenue ON location_performance(avg_daily_revenue DESC);
CREATE INDEX IF NOT EXISTS idx_scheduled_payments_user_date ON scheduled_payments(user_id, due_date);
CREATE INDEX IF NOT EXISTS idx_scheduled_payments_status ON scheduled_payments(status) WHERE status = 'pending';

-- Trigger for location_performance updated_at
DROP TRIGGER IF EXISTS update_location_performance_updated_at ON location_performance;
CREATE TRIGGER update_location_performance_updated_at
  BEFORE UPDATE ON location_performance
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger for scheduled_payments updated_at
DROP TRIGGER IF EXISTS update_scheduled_payments_updated_at ON scheduled_payments;
CREATE TRIGGER update_scheduled_payments_updated_at
  BEFORE UPDATE ON scheduled_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to aggregate location performance
CREATE OR REPLACE FUNCTION aggregate_location_performance(
  p_user_id UUID,
  p_latitude NUMERIC,
  p_longitude NUMERIC,
  p_radius_meters NUMERIC DEFAULT 100
)
RETURNS void AS $$
DECLARE
  v_total_revenue NUMERIC;
  v_total_days INT;
  v_avg_revenue NUMERIC;
  v_location_id UUID;
BEGIN
  -- Calculate aggregates for locations within radius
  SELECT
    SUM(daily_revenue),
    COUNT(DISTINCT DATE(timestamp)),
    AVG(daily_revenue)
  INTO v_total_revenue, v_total_days, v_avg_revenue
  FROM location_history
  WHERE user_id = p_user_id
    AND daily_revenue IS NOT NULL
    AND ST_Distance(
      ST_MakePoint(longitude, latitude)::geography,
      ST_MakePoint(p_longitude, p_latitude)::geography
    ) <= p_radius_meters;

  -- Upsert location performance
  INSERT INTO location_performance (
    user_id,
    latitude,
    longitude,
    total_revenue,
    total_days_worked,
    avg_daily_revenue,
    last_worked_at
  )
  VALUES (
    p_user_id,
    p_latitude,
    p_longitude,
    COALESCE(v_total_revenue, 0),
    COALESCE(v_total_days, 0),
    COALESCE(v_avg_revenue, 0),
    CURRENT_DATE
  )
  ON CONFLICT (user_id, latitude, longitude) DO UPDATE
  SET
    total_revenue = EXCLUDED.total_revenue,
    total_days_worked = EXCLUDED.total_days_worked,
    avg_daily_revenue = EXCLUDED.avg_daily_revenue,
    last_worked_at = EXCLUDED.last_worked_at,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;