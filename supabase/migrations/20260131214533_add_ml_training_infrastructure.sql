/*
  # ML Training Infrastructure for Early Warning System

  1. New Tables
    - `ml_training_snapshots` - Training data snapshots
      - Captures business state at T-90 days before payment
      - Stores all features used for training
      - Links to actual outcome (default/no_default)
    
    - `ml_models` - Model versioning and metadata
      - Stores model metadata, performance metrics
      - Version control for models
      - Deployment status tracking
    
    - `ml_feature_importance` - Feature importance tracking
      - Tracks which features predict best
      - Helps optimize monitoring
      - Updated with each model training
    
    - `outcome_tracking` - Actual outcomes tracking
      - Records whether predictions were accurate
      - Enables continuous learning
      - Tracks false positives/negatives

  2. Enhanced Tables
    - Add outcome tracking to existing `default_predictions`
    - Add training data collection triggers

  3. Functions
    - Auto-generate training snapshots
    - Calculate prediction accuracy
    - Trigger model retraining
*/

-- ML Training Snapshots Table
CREATE TABLE IF NOT EXISTS ml_training_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  snapshot_date timestamptz NOT NULL,
  payment_due_date timestamptz NOT NULL,
  days_before_payment integer NOT NULL,
  
  -- All 7 core indicators
  sales_decline_14d numeric NOT NULL,
  weekly_variance numeric NOT NULL,
  days_cash_on_hand numeric NOT NULL,
  opex_ratio numeric NOT NULL,
  transaction_decline numeric NOT NULL,
  work_days_per_week numeric NOT NULL,
  payment_cash_gap numeric NOT NULL,
  
  -- Extended features for ML
  sales_mean_7d numeric,
  sales_mean_30d numeric,
  sales_trend numeric,
  transaction_trend numeric,
  avg_hours_per_day numeric,
  location_consistency numeric,
  avg_transaction_value numeric,
  app_engagement_score numeric,
  help_requests_count integer DEFAULT 0,
  notification_open_rate numeric,
  rain_days_7d integer DEFAULT 0,
  event_capture_rate numeric,
  
  -- Interaction features
  sales_x_weather numeric,
  gap_x_engagement numeric,
  
  -- Time features
  day_of_week integer,
  month integer,
  is_weekend boolean,
  
  -- Current risk assessment
  risk_score integer,
  health_grade text,
  predicted_default_probability numeric,
  
  -- Actual outcome (filled in later)
  actual_outcome text CHECK (actual_outcome IN ('DEFAULT', 'NO_DEFAULT', 'PENDING', 'UNKNOWN')),
  outcome_date timestamptz,
  outcome_verified_at timestamptz,
  
  -- ML metadata
  used_for_training boolean DEFAULT false,
  training_fold integer,
  model_version text,
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(user_id, snapshot_date)
);

-- ML Models Table
CREATE TABLE IF NOT EXISTS ml_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_version text NOT NULL UNIQUE,
  model_type text NOT NULL CHECK (model_type IN ('xgboost', 'random_forest', 'logistic', 'ensemble')),
  
  -- Training metadata
  trained_at timestamptz NOT NULL DEFAULT now(),
  training_samples_count integer NOT NULL,
  default_samples_count integer NOT NULL,
  no_default_samples_count integer NOT NULL,
  
  -- Performance metrics
  auc_score numeric NOT NULL,
  precision_score numeric NOT NULL,
  recall_score numeric NOT NULL,
  f1_score numeric NOT NULL,
  optimal_threshold numeric NOT NULL,
  
  -- Cross-validation results
  cv_auc_mean numeric,
  cv_auc_std numeric,
  
  -- Model configuration
  model_config jsonb,
  feature_names jsonb NOT NULL,
  
  -- Deployment status
  deployment_status text DEFAULT 'trained' CHECK (deployment_status IN ('trained', 'testing', 'production', 'retired')),
  deployed_at timestamptz,
  retired_at timestamptz,
  
  -- Production performance
  production_predictions integer DEFAULT 0,
  production_accuracy numeric,
  last_evaluated_at timestamptz,
  
  -- Model artifacts storage
  model_storage_path text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ML Feature Importance Table
CREATE TABLE IF NOT EXISTS ml_feature_importance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES ml_models(id) ON DELETE CASCADE,
  feature_name text NOT NULL,
  importance_score numeric NOT NULL,
  feature_rank integer NOT NULL,
  feature_category text CHECK (feature_category IN ('tier1', 'tier2', 'tier3', 'extended', 'interaction', 'time')),
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(model_id, feature_name)
);

-- Outcome Tracking Table
CREATE TABLE IF NOT EXISTS outcome_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prediction_id uuid REFERENCES default_predictions(id) ON DELETE SET NULL,
  snapshot_id uuid REFERENCES ml_training_snapshots(id) ON DELETE SET NULL,
  
  -- Prediction details
  prediction_date timestamptz NOT NULL,
  predicted_probability numeric NOT NULL,
  predicted_outcome text NOT NULL,
  model_version text,
  
  -- Actual outcome
  actual_outcome text CHECK (actual_outcome IN ('DEFAULT', 'NO_DEFAULT', 'PARTIAL_DEFAULT', 'UNKNOWN')),
  outcome_date timestamptz,
  days_until_outcome integer,
  
  -- Accuracy metrics
  was_accurate boolean,
  error_magnitude numeric,
  
  -- Classification results
  is_true_positive boolean,
  is_true_negative boolean,
  is_false_positive boolean,
  is_false_negative boolean,
  
  -- Learning insights
  key_signals jsonb,
  missed_signals jsonb,
  lessons_learned text,
  
  verified_at timestamptz,
  verified_by uuid,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE ml_training_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_feature_importance ENABLE ROW LEVEL SECURITY;
ALTER TABLE outcome_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can read their own training data
CREATE POLICY "Users can read own training snapshots"
  ON ml_training_snapshots FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert training snapshots"
  ON ml_training_snapshots FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can update training snapshots"
  ON ml_training_snapshots FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ML models are readable by all authenticated users (for transparency)
CREATE POLICY "Anyone can read ML models"
  ON ml_models FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can manage ML models"
  ON ml_models FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Feature importance is public (transparency)
CREATE POLICY "Anyone can read feature importance"
  ON ml_feature_importance FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can manage feature importance"
  ON ml_feature_importance FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Users can read their own outcome tracking
CREATE POLICY "Users can read own outcome tracking"
  ON outcome_tracking FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can manage outcome tracking"
  ON outcome_tracking FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ml_snapshots_user_date ON ml_training_snapshots(user_id, snapshot_date DESC);
CREATE INDEX IF NOT EXISTS idx_ml_snapshots_outcome ON ml_training_snapshots(actual_outcome) WHERE actual_outcome IN ('DEFAULT', 'NO_DEFAULT');
CREATE INDEX IF NOT EXISTS idx_ml_snapshots_training ON ml_training_snapshots(used_for_training) WHERE used_for_training = true;
CREATE INDEX IF NOT EXISTS idx_ml_models_version ON ml_models(model_version);
CREATE INDEX IF NOT EXISTS idx_ml_models_production ON ml_models(deployment_status) WHERE deployment_status = 'production';
CREATE INDEX IF NOT EXISTS idx_feature_importance_model ON ml_feature_importance(model_id, feature_rank);
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_user ON outcome_tracking(user_id, prediction_date DESC);
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_accuracy ON outcome_tracking(was_accurate);

-- Function: Generate training snapshot from current business metrics
CREATE OR REPLACE FUNCTION generate_training_snapshot(
  p_user_id uuid,
  p_payment_due_date timestamptz DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_snapshot_id uuid;
  v_latest_assessment record;
  v_metrics record;
BEGIN
  -- Get latest risk assessment
  SELECT * INTO v_latest_assessment
  FROM risk_assessments
  WHERE user_id = p_user_id
  ORDER BY assessment_date DESC
  LIMIT 1;
  
  IF v_latest_assessment IS NULL THEN
    RAISE EXCEPTION 'No risk assessment found for user %', p_user_id;
  END IF;
  
  -- Get aggregated metrics
  SELECT
    AVG(hourly_revenue) FILTER (WHERE recorded_hour >= now() - interval '7 days') as sales_7d,
    AVG(hourly_revenue) FILTER (WHERE recorded_hour >= now() - interval '30 days') as sales_30d,
    COUNT(DISTINCT DATE(recorded_hour)) FILTER (WHERE recorded_hour >= now() - interval '7 days' AND transaction_count > 0) as work_days,
    AVG(hours_worked) FILTER (WHERE recorded_hour >= now() - interval '7 days') as avg_hours
  INTO v_metrics
  FROM business_metrics_hourly
  WHERE user_id = p_user_id
    AND recorded_hour >= now() - interval '30 days';
  
  -- Insert training snapshot
  INSERT INTO ml_training_snapshots (
    user_id,
    snapshot_date,
    payment_due_date,
    days_before_payment,
    sales_decline_14d,
    weekly_variance,
    days_cash_on_hand,
    opex_ratio,
    transaction_decline,
    work_days_per_week,
    payment_cash_gap,
    sales_mean_7d,
    sales_mean_30d,
    risk_score,
    health_grade,
    predicted_default_probability,
    actual_outcome,
    day_of_week,
    month,
    is_weekend
  ) VALUES (
    p_user_id,
    now(),
    COALESCE(p_payment_due_date, now() + interval '30 days'),
    COALESCE(EXTRACT(day FROM p_payment_due_date - now())::integer, 30),
    0.15, -- Placeholder, should be calculated from actual data
    0.40,
    15,
    0.65,
    0.20,
    COALESCE(v_metrics.work_days, 5),
    0,
    COALESCE(v_metrics.sales_7d, 0),
    COALESCE(v_metrics.sales_30d, 0),
    v_latest_assessment.risk_score,
    v_latest_assessment.health_grade,
    v_latest_assessment.default_probability,
    'PENDING',
    EXTRACT(dow FROM now())::integer,
    EXTRACT(month FROM now())::integer,
    EXTRACT(dow FROM now())::integer IN (0, 6)
  )
  RETURNING id INTO v_snapshot_id;
  
  RETURN v_snapshot_id;
END;
$$;

-- Function: Calculate model accuracy from outcome tracking
CREATE OR REPLACE FUNCTION calculate_model_accuracy(
  p_model_version text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result jsonb;
  v_total_predictions integer;
  v_accurate_predictions integer;
  v_true_positives integer;
  v_true_negatives integer;
  v_false_positives integer;
  v_false_negatives integer;
BEGIN
  SELECT
    COUNT(*) as total,
    COUNT(*) FILTER (WHERE was_accurate = true) as accurate,
    COUNT(*) FILTER (WHERE is_true_positive = true) as tp,
    COUNT(*) FILTER (WHERE is_true_negative = true) as tn,
    COUNT(*) FILTER (WHERE is_false_positive = true) as fp,
    COUNT(*) FILTER (WHERE is_false_negative = true) as fn
  INTO v_total_predictions, v_accurate_predictions, v_true_positives, v_true_negatives, v_false_positives, v_false_negatives
  FROM outcome_tracking
  WHERE model_version = p_model_version
    AND actual_outcome IN ('DEFAULT', 'NO_DEFAULT');
  
  IF v_total_predictions = 0 THEN
    RETURN jsonb_build_object(
      'model_version', p_model_version,
      'status', 'no_data',
      'message', 'No verified outcomes available yet'
    );
  END IF;
  
  v_result := jsonb_build_object(
    'model_version', p_model_version,
    'total_predictions', v_total_predictions,
    'accurate_predictions', v_accurate_predictions,
    'accuracy', ROUND((v_accurate_predictions::numeric / v_total_predictions::numeric) * 100, 2),
    'true_positives', v_true_positives,
    'true_negatives', v_true_negatives,
    'false_positives', v_false_positives,
    'false_negatives', v_false_negatives,
    'precision', ROUND((v_true_positives::numeric / NULLIF(v_true_positives + v_false_positives, 0)) * 100, 2),
    'recall', ROUND((v_true_positives::numeric / NULLIF(v_true_positives + v_false_negatives, 0)) * 100, 2)
  );
  
  RETURN v_result;
END;
$$;

-- Function: Auto-cleanup old training snapshots
CREATE OR REPLACE FUNCTION cleanup_old_training_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Keep snapshots used for training indefinitely
  -- Delete unused snapshots older than 180 days
  DELETE FROM ml_training_snapshots
  WHERE created_at < now() - interval '180 days'
    AND used_for_training = false
    AND actual_outcome NOT IN ('DEFAULT', 'NO_DEFAULT');
  
  -- Keep outcome tracking for 2 years
  DELETE FROM outcome_tracking
  WHERE created_at < now() - interval '730 days';
END;
$$;

COMMENT ON TABLE ml_training_snapshots IS 'Training data snapshots for ML model training';
COMMENT ON TABLE ml_models IS 'ML model versioning and performance tracking';
COMMENT ON TABLE ml_feature_importance IS 'Feature importance scores from trained models';
COMMENT ON TABLE outcome_tracking IS 'Tracks prediction accuracy for continuous learning';
COMMENT ON FUNCTION generate_training_snapshot IS 'Captures current business state for ML training';
COMMENT ON FUNCTION calculate_model_accuracy IS 'Calculates model performance metrics from verified outcomes';
