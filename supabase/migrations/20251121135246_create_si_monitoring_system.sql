/*
  # Create S.I. (Synthetic Intelligence) Monitoring System

  1. New Tables
    - `si_data_sources`
      - `id` (uuid, primary key)
      - `source_type` (text) - permit, event, health, traffic, competitor, social, weather, convention, sports
      - `source_name` (text)
      - `source_url` (text)
      - `last_scraped_at` (timestamptz)
      - `status` (text) - active, inactive, error
      - `metadata` (jsonb)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `si_opportunities`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `opportunity_type` (text) - event, location, pricing, permit, compliance
      - `title` (text)
      - `description` (text)
      - `location` (text)
      - `event_date` (timestamptz)
      - `predicted_revenue` (decimal)
      - `confidence_score` (decimal)
      - `priority` (text) - high, medium, low
      - `status` (text) - pending, accepted, rejected, expired
      - `requirements` (jsonb) - permits needed, pricing suggestions, etc.
      - `metadata` (jsonb)
      - `expires_at` (timestamptz)
      - `created_at` (timestamptz)
      - `notified_at` (timestamptz)
    
    - `si_alerts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `alert_type` (text) - opportunity, compliance, permit_expiry, violation_warning
      - `severity` (text) - critical, warning, info
      - `title` (text)
      - `message` (text)
      - `action_required` (text)
      - `action_url` (text)
      - `trigger_date` (timestamptz) - when the event/deadline occurs
      - `alert_date` (timestamptz) - when to alert (48hrs before)
      - `is_read` (boolean)
      - `is_dismissed` (boolean)
      - `metadata` (jsonb)
      - `created_at` (timestamptz)
    
    - `si_monitoring_data`
      - `id` (uuid, primary key)
      - `source_id` (uuid, foreign key to si_data_sources)
      - `data_type` (text)
      - `raw_data` (jsonb)
      - `processed_data` (jsonb)
      - `relevance_score` (decimal)
      - `applicable_date` (timestamptz)
      - `created_at` (timestamptz)
    
    - `si_predictions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `prediction_type` (text) - revenue, traffic, demand, competition
      - `location` (text)
      - `date_range_start` (timestamptz)
      - `date_range_end` (timestamptz)
      - `predicted_value` (decimal)
      - `confidence` (decimal)
      - `factors` (jsonb) - what influenced the prediction
      - `created_at` (timestamptz)
    
    - `user_preferences`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key, unique)
      - `operating_zones` (jsonb) - preferred areas
      - `event_preferences` (jsonb) - types of events
      - `minimum_revenue_threshold` (decimal)
      - `notification_settings` (jsonb)
      - `business_hours` (jsonb)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own opportunities, alerts, predictions, and preferences
    - si_data_sources and si_monitoring_data are system-managed (service role only)

  3. Indexes
    - Add indexes for common query patterns
*/

-- Create si_data_sources table (system-managed)
CREATE TABLE IF NOT EXISTS si_data_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type text NOT NULL,
  source_name text NOT NULL,
  source_url text,
  last_scraped_at timestamptz,
  status text DEFAULT 'active',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create si_opportunities table
CREATE TABLE IF NOT EXISTS si_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  opportunity_type text NOT NULL,
  title text NOT NULL,
  description text,
  location text,
  event_date timestamptz,
  predicted_revenue decimal(10,2),
  confidence_score decimal(3,2) DEFAULT 0.5,
  priority text DEFAULT 'medium',
  status text DEFAULT 'pending',
  requirements jsonb DEFAULT '{}'::jsonb,
  metadata jsonb DEFAULT '{}'::jsonb,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  notified_at timestamptz
);

-- Create si_alerts table
CREATE TABLE IF NOT EXISTS si_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_type text NOT NULL,
  severity text DEFAULT 'info',
  title text NOT NULL,
  message text NOT NULL,
  action_required text,
  action_url text,
  trigger_date timestamptz,
  alert_date timestamptz NOT NULL,
  is_read boolean DEFAULT false,
  is_dismissed boolean DEFAULT false,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create si_monitoring_data table (system-managed)
CREATE TABLE IF NOT EXISTS si_monitoring_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid REFERENCES si_data_sources(id) ON DELETE CASCADE,
  data_type text NOT NULL,
  raw_data jsonb NOT NULL,
  processed_data jsonb DEFAULT '{}'::jsonb,
  relevance_score decimal(3,2),
  applicable_date timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create si_predictions table
CREATE TABLE IF NOT EXISTS si_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prediction_type text NOT NULL,
  location text,
  date_range_start timestamptz NOT NULL,
  date_range_end timestamptz NOT NULL,
  predicted_value decimal(10,2),
  confidence decimal(3,2) DEFAULT 0.5,
  factors jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  operating_zones jsonb DEFAULT '[]'::jsonb,
  event_preferences jsonb DEFAULT '{}'::jsonb,
  minimum_revenue_threshold decimal(10,2) DEFAULT 500.00,
  notification_settings jsonb DEFAULT '{"email": true, "push": true, "sms": false}'::jsonb,
  business_hours jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE si_data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE si_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE si_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE si_monitoring_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE si_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies for si_opportunities
CREATE POLICY "Users can view own opportunities"
  ON si_opportunities FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own opportunities"
  ON si_opportunities FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for si_alerts
CREATE POLICY "Users can view own alerts"
  ON si_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON si_alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for si_predictions
CREATE POLICY "Users can view own predictions"
  ON si_predictions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for user_preferences
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_opportunities_user_id ON si_opportunities(user_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_status ON si_opportunities(status);
CREATE INDEX IF NOT EXISTS idx_opportunities_event_date ON si_opportunities(event_date);
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON si_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_alert_date ON si_alerts(alert_date);
CREATE INDEX IF NOT EXISTS idx_alerts_is_read ON si_alerts(is_read, user_id);
CREATE INDEX IF NOT EXISTS idx_predictions_user_id ON si_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_monitoring_data_source_id ON si_monitoring_data(source_id);
CREATE INDEX IF NOT EXISTS idx_monitoring_data_applicable_date ON si_monitoring_data(applicable_date);

-- Create function to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_si_data_sources_updated_at
  BEFORE UPDATE ON si_data_sources
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();