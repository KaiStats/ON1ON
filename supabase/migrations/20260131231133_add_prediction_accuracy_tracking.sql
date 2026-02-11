/*
  # Prediction Accuracy Tracking System

  1. New Tables
    - `prediction_outcomes` - Tracks predicted vs actual outcomes
    - `accuracy_snapshots` - Monthly accuracy metrics

  2. Functions
    - `get_prediction_outcomes()` - Fetch predictions with outcomes
    - `get_accuracy_history_by_month()` - Monthly accuracy trends
    - `get_calibration_curve()` - Predicted vs actual rates

  3. Security
    - RLS enabled on all tables
    - Lenders can view aggregate stats only
    - Service role for computations
*/

-- Prediction outcomes tracking table
CREATE TABLE IF NOT EXISTS prediction_outcomes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Prediction data
  predicted_at timestamptz NOT NULL DEFAULT now(),
  risk_score numeric(5,2) NOT NULL,
  predicted_default boolean NOT NULL,
  confidence_score numeric(5,4),
  
  -- Actual outcome
  actually_defaulted boolean,
  default_date timestamptz,
  outcome_verified_at timestamptz,
  
  -- Intervention tracking
  intervention_occurred boolean DEFAULT false,
  actions_recommended integer DEFAULT 0,
  actions_completed integer DEFAULT 0,
  intervention_revenue_impact numeric(10,2),
  
  -- Lead time
  lead_time_days integer,
  
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Monthly accuracy snapshots
CREATE TABLE IF NOT EXISTS accuracy_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_month date NOT NULL UNIQUE,
  
  -- Confusion matrix
  true_positives integer NOT NULL DEFAULT 0,
  true_negatives integer NOT NULL DEFAULT 0,
  false_positives integer NOT NULL DEFAULT 0,
  false_negatives integer NOT NULL DEFAULT 0,
  
  -- Metrics
  accuracy_score numeric(5,4) NOT NULL,
  precision_score numeric(5,4) NOT NULL,
  recall_score numeric(5,4) NOT NULL,
  f1_score numeric(5,4) NOT NULL,
  
  -- Intervention metrics
  total_interventions integer NOT NULL DEFAULT 0,
  successful_interventions integer NOT NULL DEFAULT 0,
  intervention_success_rate numeric(5,4),
  
  -- Lead time
  avg_lead_time_days numeric(6,2),
  median_lead_time_days integer,
  
  -- Sample size
  total_predictions integer NOT NULL DEFAULT 0,
  
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_prediction_outcomes_user
  ON prediction_outcomes(user_id);

CREATE INDEX IF NOT EXISTS idx_prediction_outcomes_predicted_at
  ON prediction_outcomes(predicted_at DESC);

CREATE INDEX IF NOT EXISTS idx_prediction_outcomes_verified
  ON prediction_outcomes(outcome_verified_at DESC)
  WHERE outcome_verified_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_accuracy_snapshots_month
  ON accuracy_snapshots(snapshot_month DESC);

-- Enable RLS
ALTER TABLE prediction_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE accuracy_snapshots ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users can view their own prediction outcomes
CREATE POLICY "Users can view own prediction outcomes"
  ON prediction_outcomes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Service role can manage all prediction outcomes
CREATE POLICY "Service role can manage prediction outcomes"
  ON prediction_outcomes FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Anyone can view accuracy snapshots (public transparency)
CREATE POLICY "Public can view accuracy snapshots"
  ON accuracy_snapshots FOR SELECT
  TO public
  USING (true);

-- Service role can manage snapshots
CREATE POLICY "Service role can manage accuracy snapshots"
  ON accuracy_snapshots FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Function: Get prediction outcomes for analysis
CREATE OR REPLACE FUNCTION get_prediction_outcomes(
  start_date timestamptz DEFAULT NOW() - INTERVAL '90 days',
  end_date timestamptz DEFAULT NOW()
)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  risk_score numeric,
  predicted_default boolean,
  actually_defaulted boolean,
  intervention_occurred boolean,
  lead_time_days integer,
  predicted_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    po.id,
    po.user_id,
    po.risk_score,
    po.predicted_default,
    po.actually_defaulted,
    po.intervention_occurred,
    po.lead_time_days,
    po.predicted_at
  FROM prediction_outcomes po
  WHERE po.predicted_at >= start_date
    AND po.predicted_at <= end_date
    AND po.outcome_verified_at IS NOT NULL
  ORDER BY po.predicted_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get accuracy history by month
CREATE OR REPLACE FUNCTION get_accuracy_history_by_month(
  months_back integer DEFAULT 12
)
RETURNS TABLE (
  month text,
  accuracy numeric,
  precision_val numeric,
  recall_val numeric,
  intervention_success numeric,
  sample_size integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    TO_CHAR(snapshot_month, 'Mon YYYY') as month,
    accuracy_score as accuracy,
    precision_score as precision_val,
    recall_score as recall_val,
    intervention_success_rate as intervention_success,
    total_predictions as sample_size
  FROM accuracy_snapshots
  WHERE snapshot_month >= DATE_TRUNC('month', NOW()) - (months_back || ' months')::INTERVAL
  ORDER BY snapshot_month ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get calibration curve (predicted vs actual)
CREATE OR REPLACE FUNCTION get_calibration_curve()
RETURNS TABLE (
  predicted_rate numeric,
  actual_rate numeric,
  count bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ROUND((FLOOR(risk_score / 10) * 10)::numeric, 0) as predicted_rate,
    ROUND(AVG(CASE WHEN actually_defaulted THEN 100 ELSE 0 END), 2) as actual_rate,
    COUNT(*) as count
  FROM prediction_outcomes
  WHERE outcome_verified_at IS NOT NULL
  GROUP BY FLOOR(risk_score / 10)
  HAVING COUNT(*) >= 5
  ORDER BY predicted_rate;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Calculate and save monthly snapshot
CREATE OR REPLACE FUNCTION calculate_monthly_accuracy_snapshot()
RETURNS void AS $$
DECLARE
  target_month date;
  tp integer;
  tn integer;
  fp integer;
  fn integer;
  total_preds integer;
  acc numeric;
  prec numeric;
  rec numeric;
  f1 numeric;
  total_int integer;
  success_int integer;
  int_success numeric;
  avg_lead numeric;
  med_lead integer;
BEGIN
  -- Calculate for previous month
  target_month := DATE_TRUNC('month', NOW() - INTERVAL '1 month');
  
  -- Get confusion matrix values
  SELECT
    COUNT(*) FILTER (WHERE predicted_default AND actually_defaulted),
    COUNT(*) FILTER (WHERE NOT predicted_default AND NOT actually_defaulted),
    COUNT(*) FILTER (WHERE predicted_default AND NOT actually_defaulted),
    COUNT(*) FILTER (WHERE NOT predicted_default AND actually_defaulted),
    COUNT(*)
  INTO tp, tn, fp, fn, total_preds
  FROM prediction_outcomes
  WHERE DATE_TRUNC('month', predicted_at) = target_month
    AND outcome_verified_at IS NOT NULL;
  
  -- Skip if no data
  IF total_preds = 0 THEN
    RETURN;
  END IF;
  
  -- Calculate metrics
  acc := (tp + tn)::numeric / total_preds;
  prec := CASE WHEN (tp + fp) > 0 THEN tp::numeric / (tp + fp) ELSE 0 END;
  rec := CASE WHEN (tp + fn) > 0 THEN tp::numeric / (tp + fn) ELSE 0 END;
  f1 := CASE WHEN (prec + rec) > 0 THEN 2 * prec * rec / (prec + rec) ELSE 0 END;
  
  -- Get intervention metrics
  SELECT
    COUNT(*) FILTER (WHERE intervention_occurred),
    COUNT(*) FILTER (WHERE intervention_occurred AND NOT actually_defaulted)
  INTO total_int, success_int
  FROM prediction_outcomes
  WHERE DATE_TRUNC('month', predicted_at) = target_month
    AND outcome_verified_at IS NOT NULL;
  
  int_success := CASE WHEN total_int > 0 THEN success_int::numeric / total_int ELSE 0 END;
  
  -- Get lead time metrics
  SELECT
    AVG(lead_time_days),
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY lead_time_days)
  INTO avg_lead, med_lead
  FROM prediction_outcomes
  WHERE DATE_TRUNC('month', predicted_at) = target_month
    AND outcome_verified_at IS NOT NULL
    AND lead_time_days IS NOT NULL;
  
  -- Insert snapshot
  INSERT INTO accuracy_snapshots (
    snapshot_month,
    true_positives,
    true_negatives,
    false_positives,
    false_negatives,
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    total_interventions,
    successful_interventions,
    intervention_success_rate,
    avg_lead_time_days,
    median_lead_time_days,
    total_predictions
  ) VALUES (
    target_month,
    tp,
    tn,
    fp,
    fn,
    acc,
    prec,
    rec,
    f1,
    total_int,
    success_int,
    int_success,
    avg_lead,
    med_lead,
    total_preds
  )
  ON CONFLICT (snapshot_month)
  DO UPDATE SET
    true_positives = EXCLUDED.true_positives,
    true_negatives = EXCLUDED.true_negatives,
    false_positives = EXCLUDED.false_positives,
    false_negatives = EXCLUDED.false_negatives,
    accuracy_score = EXCLUDED.accuracy_score,
    precision_score = EXCLUDED.precision_score,
    recall_score = EXCLUDED.recall_score,
    f1_score = EXCLUDED.f1_score,
    total_interventions = EXCLUDED.total_interventions,
    successful_interventions = EXCLUDED.successful_interventions,
    intervention_success_rate = EXCLUDED.intervention_success_rate,
    avg_lead_time_days = EXCLUDED.avg_lead_time_days,
    median_lead_time_days = EXCLUDED.median_lead_time_days,
    total_predictions = EXCLUDED.total_predictions,
    created_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comments
COMMENT ON TABLE prediction_outcomes IS
  'Tracks predicted vs actual outcomes for early warning system accuracy measurement';

COMMENT ON TABLE accuracy_snapshots IS
  'Monthly snapshots of prediction accuracy metrics for trend analysis';

COMMENT ON FUNCTION get_prediction_outcomes IS
  'Returns prediction outcomes with verification for accuracy calculations';

COMMENT ON FUNCTION get_accuracy_history_by_month IS
  'Returns monthly accuracy metrics for trend visualization';

COMMENT ON FUNCTION get_calibration_curve IS
  'Returns calibration data showing predicted vs actual default rates by risk score bucket';

COMMENT ON FUNCTION calculate_monthly_accuracy_snapshot IS
  'Calculates and saves monthly accuracy metrics snapshot';
