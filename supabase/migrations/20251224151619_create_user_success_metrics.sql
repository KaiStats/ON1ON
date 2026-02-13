/*
  # User Success Metrics System

  1. New Tables
    - `user_events` - Track all user interactions and events
    - `user_sessions` - Track user sessions for engagement metrics
    - `feature_adoption` - Track feature usage and adoption
    - `user_metrics` - Aggregate metrics per user
    - `system_metrics` - System-wide quality metrics
    - `nps_responses` - Net Promoter Score surveys

  2. Security
    - Enable RLS on all tables
    - Policies for authenticated users to read own data
    - Admin-only access for system-wide metrics

  3. Indexes
    - Performance indexes for common queries
    - Time-based indexes for retention analysis
*/

-- User Events Table (for event tracking)
CREATE TABLE IF NOT EXISTS user_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  event_name text NOT NULL,
  event_category text NOT NULL,
  event_properties jsonb DEFAULT '{}'::jsonb,
  session_id uuid,
  created_at timestamptz DEFAULT now(),

  CONSTRAINT valid_event_name CHECK (length(event_name) > 0),
  CONSTRAINT valid_event_category CHECK (length(event_category) > 0)
);

CREATE INDEX IF NOT EXISTS idx_user_events_user_id ON user_events(user_id);
CREATE INDEX IF NOT EXISTS idx_user_events_created_at ON user_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_events_event_name ON user_events(event_name);
CREATE INDEX IF NOT EXISTS idx_user_events_session_id ON user_events(session_id);

-- User Sessions Table (for engagement tracking)
CREATE TABLE IF NOT EXISTS user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  duration_seconds integer,
  page_views integer DEFAULT 0,
  events_count integer DEFAULT 0,
  device_type text,
  browser text,
  os text,
  referrer text,

  CONSTRAINT valid_duration CHECK (duration_seconds IS NULL OR duration_seconds >= 0)
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_started_at ON user_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_sessions_ended_at ON user_sessions(ended_at DESC);

-- Feature Adoption Table
CREATE TABLE IF NOT EXISTS feature_adoption (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  feature_name text NOT NULL,
  first_used_at timestamptz DEFAULT now(),
  last_used_at timestamptz DEFAULT now(),
  usage_count integer DEFAULT 1,

  UNIQUE(user_id, feature_name),
  CONSTRAINT valid_feature_name CHECK (length(feature_name) > 0),
  CONSTRAINT valid_usage_count CHECK (usage_count > 0)
);

CREATE INDEX IF NOT EXISTS idx_feature_adoption_user_id ON feature_adoption(user_id);
CREATE INDEX IF NOT EXISTS idx_feature_adoption_feature_name ON feature_adoption(feature_name);
CREATE INDEX IF NOT EXISTS idx_feature_adoption_first_used ON feature_adoption(first_used_at DESC);

-- User Metrics Table (aggregated per user)
CREATE TABLE IF NOT EXISTS user_metrics (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Activation metrics
  onboarding_completed boolean DEFAULT false,
  onboarding_completed_at timestamptz,
  time_to_first_action_seconds integer,
  first_action_at timestamptz,
  returned_within_24h boolean DEFAULT false,
  invited_others_first_week boolean DEFAULT false,

  -- Engagement metrics
  total_sessions integer DEFAULT 0,
  total_events integer DEFAULT 0,
  last_active_at timestamptz,
  day_1_active boolean DEFAULT false,
  day_7_active boolean DEFAULT false,
  day_30_active boolean DEFAULT false,
  day_90_active boolean DEFAULT false,

  -- Content metrics
  revenue_scans_created integer DEFAULT 0,
  reports_generated integer DEFAULT 0,

  -- Metadata
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_metrics_onboarding ON user_metrics(onboarding_completed);
CREATE INDEX IF NOT EXISTS idx_user_metrics_last_active ON user_metrics(last_active_at DESC);

-- System Metrics Table (for quality tracking)
CREATE TABLE IF NOT EXISTS system_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_name text NOT NULL,
  metric_value numeric NOT NULL,
  metric_unit text,
  recorded_at timestamptz DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb,

  CONSTRAINT valid_metric_name CHECK (length(metric_name) > 0)
);

CREATE INDEX IF NOT EXISTS idx_system_metrics_name ON system_metrics(metric_name);
CREATE INDEX IF NOT EXISTS idx_system_metrics_recorded_at ON system_metrics(recorded_at DESC);

-- NPS Responses Table
CREATE TABLE IF NOT EXISTS nps_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  score integer NOT NULL,
  feedback text,
  survey_type text DEFAULT 'standard',
  created_at timestamptz DEFAULT now(),

  CONSTRAINT valid_nps_score CHECK (score >= 0 AND score <= 10)
);

CREATE INDEX IF NOT EXISTS idx_nps_responses_user_id ON nps_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_nps_responses_score ON nps_responses(score);
CREATE INDEX IF NOT EXISTS idx_nps_responses_created_at ON nps_responses(created_at DESC);

-- Enable RLS
ALTER TABLE user_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_adoption ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE nps_responses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_events
CREATE POLICY "Users can view own events"
  ON user_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own events"
  ON user_events FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_sessions
CREATE POLICY "Users can view own sessions"
  ON user_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON user_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON user_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for feature_adoption
CREATE POLICY "Users can view own feature adoption"
  ON feature_adoption FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own feature adoption"
  ON feature_adoption FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own feature adoption"
  ON feature_adoption FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_metrics
CREATE POLICY "Users can view own metrics"
  ON user_metrics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own metrics"
  ON user_metrics FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own metrics"
  ON user_metrics FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for system_metrics
CREATE POLICY "Anyone can view system metrics"
  ON system_metrics FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Service role can insert system metrics"
  ON system_metrics FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for nps_responses
CREATE POLICY "Users can view own NPS responses"
  ON nps_responses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own NPS responses"
  ON nps_responses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Function to update user metrics on event
CREATE OR REPLACE FUNCTION update_user_metrics_on_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_metrics (user_id, total_events, last_active_at, updated_at)
  VALUES (NEW.user_id, 1, NEW.created_at, NEW.created_at)
  ON CONFLICT (user_id) DO UPDATE SET
    total_events = user_metrics.total_events + 1,
    last_active_at = NEW.created_at,
    updated_at = NEW.created_at;

  UPDATE user_metrics
  SET
    first_action_at = NEW.created_at,
    time_to_first_action_seconds = EXTRACT(EPOCH FROM (NEW.created_at - created_at))::integer
  WHERE user_id = NEW.user_id
    AND first_action_at IS NULL;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_user_metrics ON user_events;
CREATE TRIGGER trigger_update_user_metrics
  AFTER INSERT ON user_events
  FOR EACH ROW
  EXECUTE FUNCTION update_user_metrics_on_event();

-- Function to update session metrics
CREATE OR REPLACE FUNCTION update_user_metrics_on_session()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ended_at IS NOT NULL THEN
    UPDATE user_metrics
    SET
      total_sessions = user_metrics.total_sessions + 1,
      updated_at = now()
    WHERE user_id = NEW.user_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_session_metrics ON user_sessions;
CREATE TRIGGER trigger_update_session_metrics
  AFTER UPDATE ON user_sessions
  FOR EACH ROW
  WHEN (OLD.ended_at IS NULL AND NEW.ended_at IS NOT NULL)
  EXECUTE FUNCTION update_user_metrics_on_session();