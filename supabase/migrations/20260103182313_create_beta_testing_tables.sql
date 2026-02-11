/*
  # Beta Testing Infrastructure - Tables

  1. New Tables
    - `beta_testers`: Beta user information and status
    - `beta_feedback`: User feedback submissions
    - `beta_feature_tracking`: Feature usage analytics
    - `beta_bug_reports`: Bug tracking during beta
    - `beta_session_analytics`: Detailed session tracking

  2. Security
    - RLS enabled on all tables
    - Policies for authenticated users only
*/

-- Beta Testers Table
CREATE TABLE IF NOT EXISTS beta_testers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  invite_code text UNIQUE NOT NULL,
  invited_at timestamptz DEFAULT now(),
  joined_at timestamptz,
  status text DEFAULT 'invited' CHECK (status IN ('invited', 'active', 'inactive', 'churned')),
  cohort text,
  tier text,
  total_sessions integer DEFAULT 0,
  total_feedback_submitted integer DEFAULT 0,
  total_bugs_reported integer DEFAULT 0,
  last_active_at timestamptz,
  satisfaction_score integer CHECK (satisfaction_score BETWEEN 1 AND 10),
  would_recommend boolean,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Beta Feedback Table
CREATE TABLE IF NOT EXISTS beta_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  feedback_type text NOT NULL CHECK (feedback_type IN ('feature_request', 'improvement', 'praise', 'complaint', 'general')),
  title text NOT NULL,
  description text NOT NULL,
  category text,
  status text DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'planned', 'in_progress', 'completed', 'wont_fix')),
  votes integer DEFAULT 0,
  page_url text,
  user_agent text,
  screenshot_url text,
  metadata jsonb DEFAULT '{}'::jsonb,
  admin_notes text,
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Beta Feature Tracking Table
CREATE TABLE IF NOT EXISTS beta_feature_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  feature_name text NOT NULL,
  feature_category text,
  action text NOT NULL,
  success boolean DEFAULT true,
  duration_ms integer,
  error_message text,
  metadata jsonb DEFAULT '{}'::jsonb,
  session_id text,
  created_at timestamptz DEFAULT now()
);

-- Beta Bug Reports Table
CREATE TABLE IF NOT EXISTS beta_bug_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  severity text CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status text DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'fixed', 'duplicate', 'wont_fix')),
  steps_to_reproduce text[],
  expected_behavior text,
  actual_behavior text,
  browser text,
  os text,
  device_type text,
  page_url text,
  screenshot_urls text[],
  error_stack text,
  reproduced_count integer DEFAULT 1,
  duplicate_of uuid REFERENCES beta_bug_reports(id),
  fixed_in_version text,
  metadata jsonb DEFAULT '{}'::jsonb,
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Beta Session Analytics Table
CREATE TABLE IF NOT EXISTS beta_session_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  duration_seconds integer,
  pages_visited text[],
  features_used text[],
  errors_encountered integer DEFAULT 0,
  satisfaction_rating integer CHECK (satisfaction_rating BETWEEN 1 AND 5),
  exit_survey jsonb,
  browser text,
  os text,
  device_type text,
  viewport_width integer,
  viewport_height integer,
  connection_type text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE beta_testers ENABLE ROW LEVEL SECURITY;
ALTER TABLE beta_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE beta_feature_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE beta_bug_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE beta_session_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for beta_testers
CREATE POLICY "Users can view own beta tester record"
  ON beta_testers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own beta tester record"
  ON beta_testers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for beta_feedback
CREATE POLICY "Users can view own feedback"
  ON beta_feedback FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create feedback"
  ON beta_feedback FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own feedback"
  ON beta_feedback FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for beta_feature_tracking
CREATE POLICY "Users can view own feature tracking"
  ON beta_feature_tracking FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create feature tracking"
  ON beta_feature_tracking FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for beta_bug_reports
CREATE POLICY "Users can view own bug reports"
  ON beta_bug_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create bug reports"
  ON beta_bug_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bug reports"
  ON beta_bug_reports FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for beta_session_analytics
CREATE POLICY "Users can view own session analytics"
  ON beta_session_analytics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create session analytics"
  ON beta_session_analytics FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_beta_testers_user_id ON beta_testers(user_id);
CREATE INDEX IF NOT EXISTS idx_beta_testers_status ON beta_testers(status, last_active_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_beta_feedback_user_status ON beta_feedback(user_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_beta_feedback_type ON beta_feedback(feedback_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_beta_feature_tracking_user_feature ON beta_feature_tracking(user_id, feature_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_beta_feature_tracking_session ON beta_feature_tracking(session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_beta_bug_reports_user_status ON beta_bug_reports(user_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_beta_session_analytics_user ON beta_session_analytics(user_id, started_at DESC);
