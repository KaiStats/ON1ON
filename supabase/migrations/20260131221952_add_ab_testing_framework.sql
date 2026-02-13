/*
  # A/B Testing Framework for Intervention Optimization

  1. New Tables
    - `intervention_experiments` - Active A/B tests
      - Experiment name, variants, metrics
      - Start/end dates, status

    - `experiment_assignments` - Which users got which variant
      - User ID, experiment ID, variant
      - Assignment timestamp

    - `experiment_results` - Track variant performance
      - Variant metrics, conversion rates
      - Statistical significance

  2. Security
    - RLS policies for user privacy
    - Service role only for experiment management

  3. Use Cases
    - Test ranking algorithms
    - Test success rate formulas
    - Test UI variations
*/

-- ==========================================
-- EXPERIMENTS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS intervention_experiments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experiment_name text UNIQUE NOT NULL,
  experiment_type text NOT NULL CHECK (experiment_type IN (
    'RANKING_ALGORITHM',
    'SUCCESS_RATE_FORMULA',
    'UI_VARIATION',
    'ACTION_SELECTION'
  )),
  description text,

  -- Variants (e.g., ['control', 'variant_a', 'variant_b'])
  variants jsonb NOT NULL DEFAULT '[]'::jsonb,

  -- Traffic allocation (e.g., {'control': 0.5, 'variant_a': 0.5})
  traffic_allocation jsonb NOT NULL DEFAULT '{}'::jsonb,

  -- Success metrics to track
  primary_metric text NOT NULL,
  secondary_metrics text[],

  -- Status
  status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
    'DRAFT',
    'RUNNING',
    'PAUSED',
    'COMPLETED',
    'STOPPED'
  )),

  -- Dates
  start_date timestamptz,
  end_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_intervention_experiments_status
  ON intervention_experiments(status);

CREATE INDEX IF NOT EXISTS idx_intervention_experiments_dates
  ON intervention_experiments(start_date, end_date)
  WHERE status = 'RUNNING';

-- ==========================================
-- EXPERIMENT ASSIGNMENTS
-- ==========================================

CREATE TABLE IF NOT EXISTS experiment_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  experiment_id uuid NOT NULL REFERENCES intervention_experiments(id) ON DELETE CASCADE,

  variant text NOT NULL,
  assigned_at timestamptz DEFAULT now(),

  -- Metadata
  user_agent text,
  assignment_context jsonb DEFAULT '{}'::jsonb,

  CONSTRAINT experiment_assignments_unique UNIQUE (user_id, experiment_id)
);

CREATE INDEX IF NOT EXISTS idx_experiment_assignments_user
  ON experiment_assignments(user_id);

CREATE INDEX IF NOT EXISTS idx_experiment_assignments_experiment
  ON experiment_assignments(experiment_id);

CREATE INDEX IF NOT EXISTS idx_experiment_assignments_variant
  ON experiment_assignments(experiment_id, variant);

-- ==========================================
-- EXPERIMENT RESULTS
-- ==========================================

CREATE TABLE IF NOT EXISTS experiment_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experiment_id uuid NOT NULL REFERENCES intervention_experiments(id) ON DELETE CASCADE,
  variant text NOT NULL,

  -- Sample size
  users_assigned integer DEFAULT 0,
  users_converted integer DEFAULT 0,

  -- Primary metric
  conversion_rate numeric(5,4),
  confidence_level numeric(5,4),

  -- Secondary metrics
  avg_success_rate numeric(5,4),
  avg_revenue_impact numeric(10,2),
  avg_risk_reduction numeric(5,2),
  avg_completion_time_days numeric(5,2),

  -- Statistical significance
  p_value numeric(6,5),
  is_significant boolean DEFAULT false,

  -- Comparison to control
  relative_lift numeric(6,4),

  -- Timestamps
  calculated_at timestamptz DEFAULT now(),

  CONSTRAINT experiment_results_unique UNIQUE (experiment_id, variant)
);

CREATE INDEX IF NOT EXISTS idx_experiment_results_experiment
  ON experiment_results(experiment_id);

CREATE INDEX IF NOT EXISTS idx_experiment_results_significant
  ON experiment_results(experiment_id, is_significant)
  WHERE is_significant = true;

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE intervention_experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiment_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiment_results ENABLE ROW LEVEL SECURITY;

-- Only service role can manage experiments
-- Users can see their own assignments (for transparency)
CREATE POLICY "Users can view own experiment assignments"
  ON experiment_assignments
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Experiment results are public (aggregated data)
CREATE POLICY "Experiment results are viewable by authenticated users"
  ON experiment_results
  FOR SELECT
  TO authenticated
  USING (true);

-- ==========================================
-- FUNCTIONS
-- ==========================================

-- Assign user to experiment variant
CREATE OR REPLACE FUNCTION assign_experiment_variant(
  p_user_id uuid,
  p_experiment_id uuid
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_existing_variant text;
  v_variants jsonb;
  v_allocation jsonb;
  v_random numeric;
  v_cumulative numeric;
  v_variant text;
  v_variant_obj jsonb;
BEGIN
  -- Check if already assigned
  SELECT variant INTO v_existing_variant
  FROM experiment_assignments
  WHERE user_id = p_user_id
    AND experiment_id = p_experiment_id;

  IF v_existing_variant IS NOT NULL THEN
    RETURN v_existing_variant;
  END IF;

  -- Get experiment details
  SELECT variants, traffic_allocation
  INTO v_variants, v_allocation
  FROM intervention_experiments
  WHERE id = p_experiment_id
    AND status = 'RUNNING';

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  -- Random assignment based on traffic allocation
  v_random := random();
  v_cumulative := 0;

  FOR v_variant_obj IN SELECT * FROM jsonb_array_elements(v_variants)
  LOOP
    v_variant := v_variant_obj#>>'{}';
    v_cumulative := v_cumulative + (v_allocation->>v_variant)::numeric;

    IF v_random <= v_cumulative THEN
      -- Assign this variant
      INSERT INTO experiment_assignments (user_id, experiment_id, variant)
      VALUES (p_user_id, p_experiment_id, v_variant);

      RETURN v_variant;
    END IF;
  END LOOP;

  -- Fallback to first variant
  v_variant := v_variants->0#>>'{}';
  INSERT INTO experiment_assignments (user_id, experiment_id, variant)
  VALUES (p_user_id, p_experiment_id, v_variant);

  RETURN v_variant;
END;
$$;

-- Calculate experiment results
CREATE OR REPLACE FUNCTION calculate_experiment_results(
  p_experiment_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_variant record;
BEGIN
  -- For each variant in the experiment
  FOR v_variant IN
    SELECT DISTINCT variant
    FROM experiment_assignments
    WHERE experiment_id = p_experiment_id
  LOOP
    -- Calculate metrics
    WITH variant_data AS (
      SELECT
        COUNT(DISTINCT ea.user_id) as users_assigned,
        COUNT(DISTINCT CASE
          WHEN aa.status = 'COMPLETED' THEN ea.user_id
        END) as users_converted,
        AVG(CASE
          WHEN io.outcome_type IN ('SUCCESSFUL', 'PARTIALLY_SUCCESSFUL') THEN 1.0
          ELSE 0.0
        END) as avg_success_rate,
        AVG(io.revenue_change) as avg_revenue_impact,
        AVG(io.risk_score_change) as avg_risk_reduction,
        AVG(EXTRACT(EPOCH FROM (aa.completed_at - aa.assigned_at)) / 86400) as avg_completion_days
      FROM experiment_assignments ea
      LEFT JOIN action_assignments aa ON aa.user_id = ea.user_id
      LEFT JOIN intervention_outcomes io ON io.action_assignment_id = aa.id
      WHERE ea.experiment_id = p_experiment_id
        AND ea.variant = v_variant.variant
    )
    INSERT INTO experiment_results (
      experiment_id,
      variant,
      users_assigned,
      users_converted,
      conversion_rate,
      avg_success_rate,
      avg_revenue_impact,
      avg_risk_reduction,
      avg_completion_time_days,
      calculated_at
    )
    SELECT
      p_experiment_id,
      v_variant.variant,
      users_assigned,
      users_converted,
      CASE WHEN users_assigned > 0
        THEN users_converted::numeric / users_assigned
        ELSE 0
      END,
      avg_success_rate,
      avg_revenue_impact,
      avg_risk_reduction,
      avg_completion_days,
      now()
    FROM variant_data
    ON CONFLICT (experiment_id, variant)
    DO UPDATE SET
      users_assigned = EXCLUDED.users_assigned,
      users_converted = EXCLUDED.users_converted,
      conversion_rate = EXCLUDED.conversion_rate,
      avg_success_rate = EXCLUDED.avg_success_rate,
      avg_revenue_impact = EXCLUDED.avg_revenue_impact,
      avg_risk_reduction = EXCLUDED.avg_risk_reduction,
      avg_completion_time_days = EXCLUDED.avg_completion_time_days,
      calculated_at = now();
  END LOOP;
END;
$$;
