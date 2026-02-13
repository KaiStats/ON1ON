/*
  # Autopilot Revenue Optimization System

  1. New Tables
    - `autopilot_settings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key) - Owner
      - `enabled` (boolean) - Master toggle
      - `auto_monitor_competitors` (boolean) - Track competitor prices daily
      - `auto_weather_recommendations` (boolean) - Send weather-based tips
      - `auto_apply_to_events` (boolean) - Auto-apply to profitable events
      - `auto_price_adjustments` (boolean) - Auto-adjust prices (future)
      - `max_auto_spend` (integer) - Max $ for auto-applications
      - `min_event_profit_threshold` (integer) - Min expected profit for auto-apply
      - `notification_time` (time) - Preferred time for daily SMS (default 8am)
      - `notification_method` (text) - sms|email|both
      - `learning_enabled` (boolean) - Adjust based on performance
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `autopilot_recommendations`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `recommendation_date` (date) - When generated
      - `recommendation_type` (text) - weather|competitor|event|pricing|menu
      - `priority` (integer) - 1-5 (5 = must do today)
      - `title` (text) - "Rain today: Promote hot drinks"
      - `message` (text) - Full recommendation
      - `action_required` (text) - Specific action to take
      - `expected_impact` (integer) - Expected $ today
      - `confidence_score` (integer) - 0-100
      - `auto_applied` (boolean) - Was it auto-applied?
      - `status` (text) - pending|sent|viewed|acted_on|skipped|expired
      - `data` (jsonb) - Context data
      - `sent_at` (timestamptz)
      - `acted_on_at` (timestamptz)
      - `created_at` (timestamptz)

    - `autopilot_performance`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `recommendation_id` (uuid, foreign key)
      - `recommendation_type` (text)
      - `action_taken` (boolean)
      - `expected_revenue` (integer)
      - `actual_revenue` (integer)
      - `variance` (integer) - Actual - Expected
      - `variance_percentage` (numeric)
      - `success` (boolean) - Did it work?
      - `feedback` (text) - User feedback
      - `tracked_date` (date)
      - `created_at` (timestamptz)

    - `autopilot_weekly_reports`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `week_start` (date)
      - `week_end` (date)
      - `total_recommendations` (integer)
      - `recommendations_acted_on` (integer)
      - `total_expected_revenue` (integer)
      - `total_actual_revenue` (integer)
      - `total_variance` (integer)
      - `success_rate` (numeric)
      - `top_recommendation_type` (text)
      - `biggest_win` (jsonb)
      - `report_data` (jsonb)
      - `sent_at` (timestamptz)
      - `created_at` (timestamptz)

    - `autopilot_learning_data`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `learning_category` (text) - weather|events|competitors|timing|pricing
      - `pattern_name` (text) - "rain_drinks", "friday_lunch_rush"
      - `confidence_level` (numeric) - 0-100
      - `success_count` (integer)
      - `failure_count` (integer)
      - `total_attempts` (integer)
      - `avg_revenue_impact` (integer)
      - `last_applied` (timestamptz)
      - `data` (jsonb) - Pattern-specific data
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own data
    - Service role can manage all data

  3. Indexes
    - Performance indexes on user_id, dates, status
    - Compound indexes for common queries
*/

-- Create autopilot_settings table
CREATE TABLE IF NOT EXISTS autopilot_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  auto_monitor_competitors boolean NOT NULL DEFAULT true,
  auto_weather_recommendations boolean NOT NULL DEFAULT true,
  auto_apply_to_events boolean NOT NULL DEFAULT false,
  auto_price_adjustments boolean NOT NULL DEFAULT false,
  max_auto_spend integer NOT NULL DEFAULT 500,
  min_event_profit_threshold integer NOT NULL DEFAULT 1000,
  notification_time time NOT NULL DEFAULT '08:00:00',
  notification_method text NOT NULL DEFAULT 'sms' CHECK (notification_method IN ('sms', 'email', 'both')),
  learning_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create autopilot_recommendations table
CREATE TABLE IF NOT EXISTS autopilot_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recommendation_date date NOT NULL DEFAULT CURRENT_DATE,
  recommendation_type text NOT NULL CHECK (recommendation_type IN ('weather', 'competitor', 'event', 'pricing', 'menu', 'timing')),
  priority integer NOT NULL DEFAULT 3 CHECK (priority BETWEEN 1 AND 5),
  title text NOT NULL,
  message text NOT NULL,
  action_required text NOT NULL,
  expected_impact integer NOT NULL DEFAULT 0,
  confidence_score integer NOT NULL DEFAULT 80 CHECK (confidence_score BETWEEN 0 AND 100),
  auto_applied boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'viewed', 'acted_on', 'skipped', 'expired')),
  data jsonb DEFAULT '{}'::jsonb,
  sent_at timestamptz,
  acted_on_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create autopilot_performance table
CREATE TABLE IF NOT EXISTS autopilot_performance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recommendation_id uuid REFERENCES autopilot_recommendations(id) ON DELETE SET NULL,
  recommendation_type text NOT NULL,
  action_taken boolean NOT NULL DEFAULT false,
  expected_revenue integer NOT NULL DEFAULT 0,
  actual_revenue integer NOT NULL DEFAULT 0,
  variance integer NOT NULL DEFAULT 0,
  variance_percentage numeric(5, 2) NOT NULL DEFAULT 0,
  success boolean NOT NULL DEFAULT false,
  feedback text,
  tracked_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create autopilot_weekly_reports table
CREATE TABLE IF NOT EXISTS autopilot_weekly_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  week_end date NOT NULL,
  total_recommendations integer NOT NULL DEFAULT 0,
  recommendations_acted_on integer NOT NULL DEFAULT 0,
  total_expected_revenue integer NOT NULL DEFAULT 0,
  total_actual_revenue integer NOT NULL DEFAULT 0,
  total_variance integer NOT NULL DEFAULT 0,
  success_rate numeric(5, 2) NOT NULL DEFAULT 0,
  top_recommendation_type text,
  biggest_win jsonb DEFAULT '{}'::jsonb,
  report_data jsonb DEFAULT '{}'::jsonb,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create autopilot_learning_data table
CREATE TABLE IF NOT EXISTS autopilot_learning_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  learning_category text NOT NULL CHECK (learning_category IN ('weather', 'events', 'competitors', 'timing', 'pricing', 'menu')),
  pattern_name text NOT NULL,
  confidence_level numeric(5, 2) NOT NULL DEFAULT 50 CHECK (confidence_level BETWEEN 0 AND 100),
  success_count integer NOT NULL DEFAULT 0,
  failure_count integer NOT NULL DEFAULT 0,
  total_attempts integer NOT NULL DEFAULT 0,
  avg_revenue_impact integer NOT NULL DEFAULT 0,
  last_applied timestamptz,
  data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, learning_category, pattern_name)
);

-- Enable RLS
ALTER TABLE autopilot_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE autopilot_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE autopilot_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE autopilot_weekly_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE autopilot_learning_data ENABLE ROW LEVEL SECURITY;

-- Policies for autopilot_settings
CREATE POLICY "Users can view own autopilot settings"
  ON autopilot_settings
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own autopilot settings"
  ON autopilot_settings
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own autopilot settings"
  ON autopilot_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage autopilot settings"
  ON autopilot_settings
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies for autopilot_recommendations
CREATE POLICY "Users can view own recommendations"
  ON autopilot_recommendations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own recommendations"
  ON autopilot_recommendations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage recommendations"
  ON autopilot_recommendations
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies for autopilot_performance
CREATE POLICY "Users can view own performance"
  ON autopilot_performance
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own performance"
  ON autopilot_performance
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage performance"
  ON autopilot_performance
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies for autopilot_weekly_reports
CREATE POLICY "Users can view own weekly reports"
  ON autopilot_weekly_reports
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage weekly reports"
  ON autopilot_weekly_reports
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies for autopilot_learning_data
CREATE POLICY "Users can view own learning data"
  ON autopilot_learning_data
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage learning data"
  ON autopilot_learning_data
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_autopilot_settings_user_id
  ON autopilot_settings(user_id);

CREATE INDEX IF NOT EXISTS idx_autopilot_recommendations_user_id
  ON autopilot_recommendations(user_id);

CREATE INDEX IF NOT EXISTS idx_autopilot_recommendations_date_status
  ON autopilot_recommendations(recommendation_date, status);

CREATE INDEX IF NOT EXISTS idx_autopilot_recommendations_user_date
  ON autopilot_recommendations(user_id, recommendation_date DESC);

CREATE INDEX IF NOT EXISTS idx_autopilot_performance_user_id
  ON autopilot_performance(user_id);

CREATE INDEX IF NOT EXISTS idx_autopilot_performance_date
  ON autopilot_performance(tracked_date DESC);

CREATE INDEX IF NOT EXISTS idx_autopilot_performance_recommendation_id
  ON autopilot_performance(recommendation_id);

CREATE INDEX IF NOT EXISTS idx_autopilot_weekly_reports_user_id
  ON autopilot_weekly_reports(user_id);

CREATE INDEX IF NOT EXISTS idx_autopilot_weekly_reports_dates
  ON autopilot_weekly_reports(week_start DESC, week_end DESC);

CREATE INDEX IF NOT EXISTS idx_autopilot_learning_user_category
  ON autopilot_learning_data(user_id, learning_category);

-- Triggers for updated_at
CREATE TRIGGER update_autopilot_settings_updated_at
  BEFORE UPDATE ON autopilot_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_autopilot_learning_data_updated_at
  BEFORE UPDATE ON autopilot_learning_data
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to initialize autopilot settings for new user
CREATE OR REPLACE FUNCTION initialize_autopilot_settings(p_user_id uuid)
RETURNS void AS $$
BEGIN
  INSERT INTO autopilot_settings (
    user_id,
    enabled,
    auto_monitor_competitors,
    auto_weather_recommendations,
    auto_apply_to_events,
    max_auto_spend,
    min_event_profit_threshold,
    notification_time,
    notification_method,
    learning_enabled
  ) VALUES (
    p_user_id,
    false,
    true,
    true,
    false,
    500,
    1000,
    '08:00:00',
    'sms',
    true
  )
  ON CONFLICT (user_id) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get today's recommendations for user
CREATE OR REPLACE FUNCTION get_todays_recommendations(p_user_id uuid)
RETURNS TABLE(
  recommendation_id uuid,
  recommendation_type text,
  priority integer,
  title text,
  message text,
  action_required text,
  expected_impact integer,
  confidence_score integer,
  auto_applied boolean,
  status text,
  data jsonb,
  created_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ar.id,
    ar.recommendation_type,
    ar.priority,
    ar.title,
    ar.message,
    ar.action_required,
    ar.expected_impact,
    ar.confidence_score,
    ar.auto_applied,
    ar.status,
    ar.data,
    ar.created_at
  FROM autopilot_recommendations ar
  WHERE ar.user_id = p_user_id
    AND ar.recommendation_date = CURRENT_DATE
    AND ar.status NOT IN ('expired', 'skipped')
  ORDER BY ar.priority DESC, ar.created_at ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark recommendation as acted on
CREATE OR REPLACE FUNCTION act_on_recommendation(
  p_user_id uuid,
  p_recommendation_id uuid
)
RETURNS void AS $$
BEGIN
  UPDATE autopilot_recommendations
  SET
    status = 'acted_on',
    acted_on_at = now()
  WHERE id = p_recommendation_id
    AND user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record performance
CREATE OR REPLACE FUNCTION record_recommendation_performance(
  p_user_id uuid,
  p_recommendation_id uuid,
  p_actual_revenue integer,
  p_feedback text DEFAULT NULL
)
RETURNS void AS $$
DECLARE
  v_recommendation autopilot_recommendations%ROWTYPE;
  v_variance integer;
  v_variance_percentage numeric;
  v_success boolean;
BEGIN
  SELECT * INTO v_recommendation
  FROM autopilot_recommendations
  WHERE id = p_recommendation_id
    AND user_id = p_user_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Recommendation not found';
  END IF;
  
  v_variance := p_actual_revenue - v_recommendation.expected_impact;
  
  IF v_recommendation.expected_impact > 0 THEN
    v_variance_percentage := (v_variance::numeric / v_recommendation.expected_impact::numeric) * 100;
  ELSE
    v_variance_percentage := 0;
  END IF;
  
  v_success := p_actual_revenue >= (v_recommendation.expected_impact * 0.8);
  
  INSERT INTO autopilot_performance (
    user_id,
    recommendation_id,
    recommendation_type,
    action_taken,
    expected_revenue,
    actual_revenue,
    variance,
    variance_percentage,
    success,
    feedback,
    tracked_date
  ) VALUES (
    p_user_id,
    p_recommendation_id,
    v_recommendation.recommendation_type,
    true,
    v_recommendation.expected_impact,
    p_actual_revenue,
    v_variance,
    v_variance_percentage,
    v_success,
    p_feedback,
    CURRENT_DATE
  );
  
  IF v_recommendation.recommendation_type IS NOT NULL THEN
    INSERT INTO autopilot_learning_data (
      user_id,
      learning_category,
      pattern_name,
      confidence_level,
      success_count,
      failure_count,
      total_attempts,
      avg_revenue_impact,
      last_applied,
      data
    ) VALUES (
      p_user_id,
      v_recommendation.recommendation_type,
      COALESCE(v_recommendation.data->>'pattern_name', 'default'),
      v_recommendation.confidence_score,
      CASE WHEN v_success THEN 1 ELSE 0 END,
      CASE WHEN v_success THEN 0 ELSE 1 END,
      1,
      p_actual_revenue,
      now(),
      v_recommendation.data
    )
    ON CONFLICT (user_id, learning_category, pattern_name)
    DO UPDATE SET
      success_count = autopilot_learning_data.success_count + CASE WHEN v_success THEN 1 ELSE 0 END,
      failure_count = autopilot_learning_data.failure_count + CASE WHEN v_success THEN 0 ELSE 1 END,
      total_attempts = autopilot_learning_data.total_attempts + 1,
      avg_revenue_impact = (autopilot_learning_data.avg_revenue_impact * autopilot_learning_data.total_attempts + p_actual_revenue) / (autopilot_learning_data.total_attempts + 1),
      confidence_level = CASE
        WHEN v_success THEN LEAST(autopilot_learning_data.confidence_level + 5, 100)
        ELSE GREATEST(autopilot_learning_data.confidence_level - 10, 0)
      END,
      last_applied = now(),
      updated_at = now();
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate weekly report
CREATE OR REPLACE FUNCTION generate_weekly_report(
  p_user_id uuid,
  p_week_start date,
  p_week_end date
)
RETURNS uuid AS $$
DECLARE
  v_report_id uuid;
  v_total_recommendations integer;
  v_recommendations_acted_on integer;
  v_total_expected integer;
  v_total_actual integer;
  v_total_variance integer;
  v_success_rate numeric;
  v_top_type text;
  v_biggest_win jsonb;
BEGIN
  SELECT
    COUNT(*),
    COUNT(*) FILTER (WHERE status = 'acted_on'),
    COALESCE(SUM(expected_impact), 0),
    COALESCE(SUM(
      CASE WHEN status = 'acted_on' THEN
        (SELECT actual_revenue FROM autopilot_performance 
         WHERE recommendation_id = ar.id LIMIT 1)
      ELSE 0 END
    ), 0)
  INTO
    v_total_recommendations,
    v_recommendations_acted_on,
    v_total_expected,
    v_total_actual
  FROM autopilot_recommendations ar
  WHERE ar.user_id = p_user_id
    AND ar.recommendation_date BETWEEN p_week_start AND p_week_end;
  
  v_total_variance := v_total_actual - v_total_expected;
  
  IF v_recommendations_acted_on > 0 THEN
    SELECT COUNT(*) * 100.0 / v_recommendations_acted_on
    INTO v_success_rate
    FROM autopilot_performance
    WHERE user_id = p_user_id
      AND tracked_date BETWEEN p_week_start AND p_week_end
      AND success = true;
  ELSE
    v_success_rate := 0;
  END IF;
  
  SELECT recommendation_type
  INTO v_top_type
  FROM autopilot_recommendations
  WHERE user_id = p_user_id
    AND recommendation_date BETWEEN p_week_start AND p_week_end
    AND status = 'acted_on'
  GROUP BY recommendation_type
  ORDER BY COUNT(*) DESC
  LIMIT 1;
  
  SELECT jsonb_build_object(
    'title', ar.title,
    'expected', ar.expected_impact,
    'actual', ap.actual_revenue,
    'variance', ap.variance
  )
  INTO v_biggest_win
  FROM autopilot_performance ap
  JOIN autopilot_recommendations ar ON ar.id = ap.recommendation_id
  WHERE ap.user_id = p_user_id
    AND ap.tracked_date BETWEEN p_week_start AND p_week_end
  ORDER BY ap.actual_revenue DESC
  LIMIT 1;
  
  INSERT INTO autopilot_weekly_reports (
    user_id,
    week_start,
    week_end,
    total_recommendations,
    recommendations_acted_on,
    total_expected_revenue,
    total_actual_revenue,
    total_variance,
    success_rate,
    top_recommendation_type,
    biggest_win
  ) VALUES (
    p_user_id,
    p_week_start,
    p_week_end,
    v_total_recommendations,
    v_recommendations_acted_on,
    v_total_expected,
    v_total_actual,
    v_total_variance,
    v_success_rate,
    v_top_type,
    v_biggest_win
  )
  RETURNING id INTO v_report_id;
  
  RETURN v_report_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's autopilot stats
CREATE OR REPLACE FUNCTION get_autopilot_stats(p_user_id uuid)
RETURNS TABLE(
  enabled boolean,
  total_recommendations_sent integer,
  total_acted_on integer,
  total_revenue_generated integer,
  avg_daily_impact integer,
  success_rate numeric,
  best_performing_category text
) AS $$
BEGIN
  RETURN QUERY
  WITH stats AS (
    SELECT
      (SELECT enabled FROM autopilot_settings WHERE user_id = p_user_id) as is_enabled,
      COUNT(ar.id) as total_recs,
      COUNT(*) FILTER (WHERE ar.status = 'acted_on') as acted_on,
      COALESCE(SUM(ap.actual_revenue), 0) as total_rev,
      COUNT(DISTINCT ap.tracked_date) as days_active
    FROM autopilot_recommendations ar
    LEFT JOIN autopilot_performance ap ON ap.recommendation_id = ar.id
    WHERE ar.user_id = p_user_id
  ),
  best_category AS (
    SELECT ald.learning_category
    FROM autopilot_learning_data ald
    WHERE ald.user_id = p_user_id
    ORDER BY ald.avg_revenue_impact DESC
    LIMIT 1
  )
  SELECT
    COALESCE(s.is_enabled, false),
    COALESCE(s.total_recs::integer, 0),
    COALESCE(s.acted_on::integer, 0),
    COALESCE(s.total_rev::integer, 0),
    CASE WHEN s.days_active > 0 
      THEN (s.total_rev / s.days_active)::integer 
      ELSE 0 
    END,
    CASE WHEN s.acted_on > 0 
      THEN (s.acted_on::numeric / s.total_recs::numeric * 100) 
      ELSE 0 
    END,
    COALESCE(bc.learning_category, 'weather')
  FROM stats s
  LEFT JOIN best_category bc ON true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;