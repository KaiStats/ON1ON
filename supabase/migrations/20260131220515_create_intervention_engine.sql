/*
  # Intervention Engine - AI-Powered Action Recommendations

  1. New Tables
    - `intervention_actions` - Library of possible interventions
      - Action type, category, description
      - Historical success rates
      - Effort level, timeframe

    - `user_action_plans` - Generated action plans per user
      - User ID, risk score, root causes
      - Top recommendations
      - Estimated impact

    - `action_assignments` - Specific actions assigned to users
      - Action ID, user ID, plan ID
      - Status (pending, in_progress, completed, skipped)
      - Due date, completion date

    - `intervention_outcomes` - Track effectiveness
      - Action ID, user ID
      - Outcome (successful, failed, partial)
      - Impact metrics (revenue change, expense change)
      - Actual vs estimated impact

  2. Security
    - Enable RLS on all tables
    - Users can only see their own action plans
    - Service role for generating recommendations

  3. Indexes
    - User lookups
    - Action category filtering
    - Outcome tracking queries
*/

-- ==========================================
-- INTERVENTION ACTIONS LIBRARY
-- ==========================================

CREATE TABLE IF NOT EXISTS intervention_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action_code text UNIQUE NOT NULL,
  action_category text NOT NULL CHECK (action_category IN (
    'REVENUE_OPTIMIZATION',
    'CASH_FLOW_MANAGEMENT',
    'EXPENSE_REDUCTION',
    'OPERATIONAL_EFFICIENCY',
    'ENGAGEMENT',
    'FINANCIAL_PLANNING'
  )),
  action_name text NOT NULL,
  action_description text NOT NULL,

  -- Targeting criteria
  applies_to_root_cause text[] NOT NULL,
  min_risk_score integer DEFAULT 0,
  max_risk_score integer DEFAULT 100,

  -- Historical performance
  base_success_rate numeric(4,3) DEFAULT 0.500,
  times_recommended integer DEFAULT 0,
  times_completed integer DEFAULT 0,
  times_successful integer DEFAULT 0,

  -- Effort and impact
  effort_level text NOT NULL CHECK (effort_level IN ('LOW', 'MODERATE', 'HIGH')),
  timeframe text NOT NULL CHECK (timeframe IN ('IMMEDIATELY', 'THIS_WEEK', 'THIS_MONTH', 'ONGOING')),
  estimated_revenue_impact integer DEFAULT 0,
  estimated_expense_impact integer DEFAULT 0,
  estimated_days_gained integer DEFAULT 0,

  -- Details
  instruction_text text,
  additional_data jsonb DEFAULT '{}'::jsonb,

  -- Status
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_intervention_actions_category
  ON intervention_actions(action_category);

CREATE INDEX IF NOT EXISTS idx_intervention_actions_root_cause
  ON intervention_actions USING gin(applies_to_root_cause);

CREATE INDEX IF NOT EXISTS idx_intervention_actions_active
  ON intervention_actions(is_active) WHERE is_active = true;

-- ==========================================
-- USER ACTION PLANS
-- ==========================================

CREATE TABLE IF NOT EXISTS user_action_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Risk context
  risk_assessment_id uuid REFERENCES risk_assessments(id) ON DELETE SET NULL,
  risk_score integer NOT NULL,
  health_grade text NOT NULL,
  days_to_default integer,

  -- Root cause analysis
  root_causes jsonb NOT NULL DEFAULT '[]'::jsonb,
  top_risk_factors jsonb NOT NULL DEFAULT '[]'::jsonb,

  -- Generated recommendations (top 5)
  recommended_actions jsonb NOT NULL DEFAULT '[]'::jsonb,

  -- Estimated impact if all actions completed
  estimated_revenue_gain integer DEFAULT 0,
  estimated_expense_reduction integer DEFAULT 0,
  estimated_days_gained integer DEFAULT 0,
  estimated_success_probability numeric(4,3),

  -- Status
  plan_status text NOT NULL DEFAULT 'ACTIVE' CHECK (plan_status IN (
    'ACTIVE',
    'COMPLETED',
    'EXPIRED',
    'SUPERSEDED'
  )),

  -- Metadata
  generated_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  completed_at timestamptz,

  -- AI metadata
  model_version text,
  generation_method text DEFAULT 'ML_BASED'
);

CREATE INDEX IF NOT EXISTS idx_user_action_plans_user
  ON user_action_plans(user_id);

CREATE INDEX IF NOT EXISTS idx_user_action_plans_status
  ON user_action_plans(plan_status);

CREATE INDEX IF NOT EXISTS idx_user_action_plans_active
  ON user_action_plans(user_id, plan_status)
  WHERE plan_status = 'ACTIVE';

-- ==========================================
-- ACTION ASSIGNMENTS
-- ==========================================

CREATE TABLE IF NOT EXISTS action_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_plan_id uuid NOT NULL REFERENCES user_action_plans(id) ON DELETE CASCADE,
  action_id uuid NOT NULL REFERENCES intervention_actions(id) ON DELETE CASCADE,

  -- Assignment details
  assigned_at timestamptz DEFAULT now(),
  due_date timestamptz,
  priority integer DEFAULT 3 CHECK (priority BETWEEN 1 AND 5),

  -- Status tracking
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN (
    'PENDING',
    'IN_PROGRESS',
    'COMPLETED',
    'SKIPPED',
    'FAILED',
    'EXPIRED'
  )),

  -- Completion tracking
  started_at timestamptz,
  completed_at timestamptz,
  completion_notes text,

  -- User feedback
  user_rating integer CHECK (user_rating BETWEEN 1 AND 5),
  user_feedback text,
  was_helpful boolean,

  -- Impact tracking
  estimated_impact jsonb DEFAULT '{}'::jsonb,
  actual_impact jsonb DEFAULT '{}'::jsonb,

  -- Metadata
  reminder_sent boolean DEFAULT false,
  reminder_count integer DEFAULT 0,
  last_reminder_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_action_assignments_user
  ON action_assignments(user_id);

CREATE INDEX IF NOT EXISTS idx_action_assignments_plan
  ON action_assignments(action_plan_id);

CREATE INDEX IF NOT EXISTS idx_action_assignments_status
  ON action_assignments(user_id, status);

CREATE INDEX IF NOT EXISTS idx_action_assignments_active
  ON action_assignments(user_id, status, due_date)
  WHERE status IN ('PENDING', 'IN_PROGRESS');

-- ==========================================
-- INTERVENTION OUTCOMES
-- ==========================================

CREATE TABLE IF NOT EXISTS intervention_outcomes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_assignment_id uuid NOT NULL REFERENCES action_assignments(id) ON DELETE CASCADE,
  action_id uuid NOT NULL REFERENCES intervention_actions(id) ON DELETE CASCADE,

  -- Context
  initial_risk_score integer NOT NULL,
  initial_health_grade text NOT NULL,

  -- Outcome measurement
  outcome_type text NOT NULL CHECK (outcome_type IN (
    'SUCCESSFUL',
    'PARTIALLY_SUCCESSFUL',
    'NO_IMPACT',
    'NEGATIVE_IMPACT',
    'NOT_COMPLETED'
  )),

  -- Measured impact (7-14 days after completion)
  days_after_completion integer,

  revenue_before integer,
  revenue_after integer,
  revenue_change integer,

  expenses_before integer,
  expenses_after integer,
  expense_change integer,

  risk_score_before integer,
  risk_score_after integer,
  risk_score_change integer,

  -- Did it prevent default?
  default_prevented boolean,
  days_gained integer,

  -- Analysis
  attribution_confidence numeric(4,3) DEFAULT 0.500,
  confounding_factors text[],

  -- Metadata
  measured_at timestamptz DEFAULT now(),
  measurement_window_days integer DEFAULT 14,
  notes text
);

CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_user
  ON intervention_outcomes(user_id);

CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_action
  ON intervention_outcomes(action_id);

CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_type
  ON intervention_outcomes(outcome_type);

CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_success
  ON intervention_outcomes(action_id, outcome_type)
  WHERE outcome_type IN ('SUCCESSFUL', 'PARTIALLY_SUCCESSFUL');

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE intervention_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_action_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE action_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE intervention_outcomes ENABLE ROW LEVEL SECURITY;

-- Intervention actions (library) - readable by all authenticated users
CREATE POLICY "Intervention actions are viewable by authenticated users"
  ON intervention_actions
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- User action plans - users can only see their own
CREATE POLICY "Users can view own action plans"
  ON user_action_plans
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert action plans"
  ON user_action_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own action plans"
  ON user_action_plans
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Action assignments - users can only see their own
CREATE POLICY "Users can view own action assignments"
  ON action_assignments
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own action assignments"
  ON action_assignments
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Intervention outcomes - users can only see their own
CREATE POLICY "Users can view own intervention outcomes"
  ON intervention_outcomes
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ==========================================
-- FUNCTIONS
-- ==========================================

-- Update action success rates based on outcomes
CREATE OR REPLACE FUNCTION update_action_success_rates()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE intervention_actions ia
  SET
    times_successful = (
      SELECT COUNT(*)
      FROM intervention_outcomes io
      WHERE io.action_id = ia.id
        AND io.outcome_type IN ('SUCCESSFUL', 'PARTIALLY_SUCCESSFUL')
    ),
    base_success_rate = (
      SELECT
        CASE
          WHEN COUNT(*) > 0 THEN
            COUNT(*) FILTER (
              WHERE outcome_type IN ('SUCCESSFUL', 'PARTIALLY_SUCCESSFUL')
            )::numeric / COUNT(*)
          ELSE ia.base_success_rate
        END
      FROM intervention_outcomes io
      WHERE io.action_id = ia.id
    ),
    updated_at = now()
  WHERE EXISTS (
    SELECT 1
    FROM intervention_outcomes io
    WHERE io.action_id = ia.id
  );
END;
$$;

-- Get active action plan for user
CREATE OR REPLACE FUNCTION get_active_action_plan(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_plan jsonb;
BEGIN
  SELECT jsonb_build_object(
    'plan', row_to_json(uap.*),
    'assignments', (
      SELECT jsonb_agg(
        jsonb_build_object(
          'assignment', row_to_json(aa.*),
          'action', row_to_json(ia.*)
        )
      )
      FROM action_assignments aa
      JOIN intervention_actions ia ON aa.action_id = ia.id
      WHERE aa.action_plan_id = uap.id
        AND aa.status IN ('PENDING', 'IN_PROGRESS')
      ORDER BY aa.priority ASC, aa.due_date ASC
    )
  )
  INTO v_plan
  FROM user_action_plans uap
  WHERE uap.user_id = p_user_id
    AND uap.plan_status = 'ACTIVE'
  ORDER BY uap.generated_at DESC
  LIMIT 1;

  RETURN COALESCE(v_plan, '{}'::jsonb);
END;
$$;

-- Calculate intervention effectiveness
CREATE OR REPLACE FUNCTION calculate_intervention_effectiveness(
  p_action_id uuid DEFAULT NULL,
  p_category text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'total_outcomes', COUNT(*),
    'successful', COUNT(*) FILTER (WHERE outcome_type = 'SUCCESSFUL'),
    'partially_successful', COUNT(*) FILTER (WHERE outcome_type = 'PARTIALLY_SUCCESSFUL'),
    'no_impact', COUNT(*) FILTER (WHERE outcome_type = 'NO_IMPACT'),
    'success_rate',
      CASE
        WHEN COUNT(*) > 0 THEN
          COUNT(*) FILTER (
            WHERE outcome_type IN ('SUCCESSFUL', 'PARTIALLY_SUCCESSFUL')
          )::numeric / COUNT(*)
        ELSE 0
      END,
    'avg_revenue_change', AVG(revenue_change),
    'avg_expense_change', AVG(expense_change),
    'avg_risk_reduction', AVG(risk_score_change),
    'defaults_prevented', COUNT(*) FILTER (WHERE default_prevented = true),
    'avg_days_gained', AVG(days_gained) FILTER (WHERE days_gained IS NOT NULL)
  )
  INTO v_result
  FROM intervention_outcomes io
  JOIN intervention_actions ia ON io.action_id = ia.id
  WHERE (p_action_id IS NULL OR io.action_id = p_action_id)
    AND (p_category IS NULL OR ia.action_category = p_category);

  RETURN v_result;
END;
$$;