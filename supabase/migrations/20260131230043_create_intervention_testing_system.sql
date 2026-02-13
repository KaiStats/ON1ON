/*
  # Intervention Testing System

  1. New Tables
    - `intervention_test_assignments`
      - Tracks which test group each user is assigned to
      - Uses consistent hashing for stable assignments
    - `intervention_test_outcomes`
      - Records outcomes for each test group
      - Tracks success metrics, completion rates, satisfaction

  2. Security
    - Enable RLS on both tables
    - Users can only read their own assignments
    - Service role can read/write all data for analysis

  3. Performance
    - Index on user_id + test_name for quick lookups
    - Index on test_name + test_group for analysis queries
*/

-- Test assignments table
CREATE TABLE IF NOT EXISTS intervention_test_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  test_name text NOT NULL CHECK (test_name IN (
    'WARNING_THRESHOLD',
    'MESSAGE_URGENCY',
    'INTERVENTION_TIMING',
    'RECOMMENDATION_QUANTITY',
    'LENDER_INVOLVEMENT'
  )),
  test_group text NOT NULL CHECK (test_group IN ('A', 'B', 'C')),
  assigned_at timestamptz DEFAULT now() NOT NULL,

  UNIQUE(user_id, test_name)
);

-- Test outcomes table
CREATE TABLE IF NOT EXISTS intervention_test_outcomes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  test_name text NOT NULL CHECK (test_name IN (
    'WARNING_THRESHOLD',
    'MESSAGE_URGENCY',
    'INTERVENTION_TIMING',
    'RECOMMENDATION_QUANTITY',
    'LENDER_INVOLVEMENT'
  )),
  test_group text NOT NULL CHECK (test_group IN ('A', 'B', 'C')),

  -- Outcome metrics
  default_avoided boolean NOT NULL,
  actions_completed integer NOT NULL DEFAULT 0,
  revenue_improvement numeric(10,2) NOT NULL DEFAULT 0,
  risk_score_reduction numeric(5,2) NOT NULL DEFAULT 0,
  operator_satisfaction integer CHECK (operator_satisfaction BETWEEN 1 AND 5),
  days_to_first_action integer NOT NULL DEFAULT 0,
  lender_notified boolean NOT NULL DEFAULT false,

  measured_at timestamptz DEFAULT now() NOT NULL,

  created_at timestamptz DEFAULT now() NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_test_assignments_user_test
  ON intervention_test_assignments(user_id, test_name);

CREATE INDEX IF NOT EXISTS idx_test_outcomes_test_group
  ON intervention_test_outcomes(test_name, test_group);

CREATE INDEX IF NOT EXISTS idx_test_outcomes_user
  ON intervention_test_outcomes(user_id);

CREATE INDEX IF NOT EXISTS idx_test_outcomes_measured_at
  ON intervention_test_outcomes(measured_at DESC);

-- Enable RLS
ALTER TABLE intervention_test_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE intervention_test_outcomes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for intervention_test_assignments

-- Users can read their own assignments
CREATE POLICY "Users can read own test assignments"
  ON intervention_test_assignments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Service role can insert assignments
CREATE POLICY "Service role can insert test assignments"
  ON intervention_test_assignments FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Service role can read all assignments for analysis
CREATE POLICY "Service role can read all test assignments"
  ON intervention_test_assignments FOR SELECT
  TO service_role
  USING (true);

-- RLS Policies for intervention_test_outcomes

-- Users can read their own outcomes
CREATE POLICY "Users can read own test outcomes"
  ON intervention_test_outcomes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Service role can insert outcomes
CREATE POLICY "Service role can insert test outcomes"
  ON intervention_test_outcomes FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Service role can read all outcomes for analysis
CREATE POLICY "Service role can read all test outcomes"
  ON intervention_test_outcomes FOR SELECT
  TO service_role
  USING (true);

-- Service role can update outcomes
CREATE POLICY "Service role can update test outcomes"
  ON intervention_test_outcomes FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Function to get test results summary
CREATE OR REPLACE FUNCTION get_test_results_summary(p_test_name text)
RETURNS TABLE (
  test_group text,
  sample_size bigint,
  success_rate numeric,
  avg_actions_completed numeric,
  avg_revenue_improvement numeric,
  avg_risk_reduction numeric,
  avg_operator_satisfaction numeric,
  avg_days_to_first_action numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    o.test_group,
    COUNT(*) as sample_size,
    ROUND(
      SUM(CASE WHEN o.default_avoided THEN 1 ELSE 0 END)::numeric / COUNT(*),
      3
    ) as success_rate,
    ROUND(AVG(o.actions_completed), 2) as avg_actions_completed,
    ROUND(AVG(o.revenue_improvement), 2) as avg_revenue_improvement,
    ROUND(AVG(o.risk_score_reduction), 2) as avg_risk_reduction,
    ROUND(AVG(o.operator_satisfaction), 2) as avg_operator_satisfaction,
    ROUND(AVG(o.days_to_first_action), 2) as avg_days_to_first_action
  FROM intervention_test_outcomes o
  WHERE o.test_name = p_test_name
  GROUP BY o.test_group
  ORDER BY o.test_group;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get all active tests with sample sizes
CREATE OR REPLACE FUNCTION get_active_tests_summary()
RETURNS TABLE (
  test_name text,
  total_assignments bigint,
  total_outcomes bigint,
  completion_rate numeric,
  days_running integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    a.test_name,
    COUNT(DISTINCT a.user_id) as total_assignments,
    (
      SELECT COUNT(*)
      FROM intervention_test_outcomes o
      WHERE o.test_name = a.test_name
    ) as total_outcomes,
    ROUND(
      (
        SELECT COUNT(*)::numeric
        FROM intervention_test_outcomes o
        WHERE o.test_name = a.test_name
      ) / COUNT(DISTINCT a.user_id),
      3
    ) as completion_rate,
    DATE_PART('day', NOW() - MIN(a.assigned_at))::integer as days_running
  FROM intervention_test_assignments a
  GROUP BY a.test_name
  ORDER BY days_running DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comments for documentation
COMMENT ON TABLE intervention_test_assignments IS
  'Tracks which A/B/C test group each user is assigned to for intervention optimization';

COMMENT ON TABLE intervention_test_outcomes IS
  'Records outcomes for intervention tests to measure effectiveness of different approaches';

COMMENT ON FUNCTION get_test_results_summary IS
  'Returns summarized results for a specific test including success rates and metrics by group';

COMMENT ON FUNCTION get_active_tests_summary IS
  'Returns overview of all active tests with sample sizes and completion rates';
