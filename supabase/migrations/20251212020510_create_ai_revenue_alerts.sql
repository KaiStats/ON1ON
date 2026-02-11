/*
  # AI Revenue Alerts System

  1. New Tables
    - `ai_revenue_alerts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references user_profiles)
      - `alert_type` (text) - pricing, location, permit, event, violation
      - `title` (text) - Short alert headline
      - `description` (text) - Detailed recommendation
      - `impact_amount` (numeric) - Estimated $ impact
      - `priority` (integer) - 1-5, 5 being highest
      - `status` (text) - new, viewed, acted_on, dismissed
      - `action_url` (text, nullable) - Optional link to take action
      - `metadata` (jsonb, nullable) - Additional context data
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `expires_at` (timestamptz, nullable) - When alert is no longer relevant

  2. Security
    - Enable RLS on `ai_revenue_alerts` table
    - Add policies for authenticated users to read/update their own alerts

  3. Indexes
    - Index on user_id for fast lookups
    - Index on status for filtering
    - Index on priority for sorting
    - Compound index on user_id + status for common queries
*/

CREATE TABLE IF NOT EXISTS ai_revenue_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  alert_type text NOT NULL CHECK (alert_type IN ('pricing', 'location', 'permit', 'event', 'violation', 'weather', 'competition', 'menu', 'staffing')),
  title text NOT NULL,
  description text NOT NULL,
  impact_amount numeric NOT NULL DEFAULT 0,
  priority integer NOT NULL DEFAULT 3 CHECK (priority >= 1 AND priority <= 5),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'viewed', 'acted_on', 'dismissed')),
  action_url text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  expires_at timestamptz
);

-- Enable RLS
ALTER TABLE ai_revenue_alerts ENABLE ROW LEVEL SECURITY;

-- Policies: Users can read their own alerts
CREATE POLICY "Users can read own alerts"
  ON ai_revenue_alerts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policies: Users can update their own alerts (status changes)
CREATE POLICY "Users can update own alerts"
  ON ai_revenue_alerts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policies: System can insert alerts (will be handled by edge functions)
CREATE POLICY "Authenticated users can insert alerts"
  ON ai_revenue_alerts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policies: Users can delete their own alerts
CREATE POLICY "Users can delete own alerts"
  ON ai_revenue_alerts
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_ai_alerts_user_id ON ai_revenue_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_alerts_status ON ai_revenue_alerts(status);
CREATE INDEX IF NOT EXISTS idx_ai_alerts_priority ON ai_revenue_alerts(priority DESC);
CREATE INDEX IF NOT EXISTS idx_ai_alerts_user_status ON ai_revenue_alerts(user_id, status);
CREATE INDEX IF NOT EXISTS idx_ai_alerts_created_at ON ai_revenue_alerts(created_at DESC);

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_ai_alerts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS set_ai_alerts_updated_at ON ai_revenue_alerts;
CREATE TRIGGER set_ai_alerts_updated_at
  BEFORE UPDATE ON ai_revenue_alerts
  FOR EACH ROW
  EXECUTE FUNCTION update_ai_alerts_updated_at();
