/*
  # Intervention Optimization - Personalization & Synergies

  1. New Tables
    - `action_synergies` - Tracks which actions work better together
      - Action pairs, combined success rate, synergy boost
      - Observations count, last updated

  2. User Profile Enhancements
    - Add personality traits for better personalization
    - Track effort preferences, risk tolerance

  3. Action Enhancements
    - Add confidence intervals
    - Track variance in success rates

  4. Indexes
    - Synergy lookups
    - Profile matching queries
*/

-- ==========================================
-- ACTION SYNERGIES TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS action_synergies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action1 text NOT NULL REFERENCES intervention_actions(action_code) ON DELETE CASCADE,
  action2 text NOT NULL REFERENCES intervention_actions(action_code) ON DELETE CASCADE,

  -- Synergy metrics
  combined_success_rate numeric(4,3) NOT NULL,
  individual_average numeric(4,3) NOT NULL,
  synergy_boost numeric(4,3) NOT NULL,

  -- Statistical confidence
  observations integer NOT NULL DEFAULT 0,
  confidence numeric(4,3),

  -- Metadata
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),

  -- Ensure action1 < action2 alphabetically (prevent duplicates)
  CONSTRAINT action_synergies_order CHECK (action1 < action2),
  CONSTRAINT action_synergies_unique UNIQUE (action1, action2)
);

CREATE INDEX IF NOT EXISTS idx_action_synergies_action1
  ON action_synergies(action1);

CREATE INDEX IF NOT EXISTS idx_action_synergies_action2
  ON action_synergies(action2);

CREATE INDEX IF NOT EXISTS idx_action_synergies_boost
  ON action_synergies(synergy_boost DESC) WHERE synergy_boost > 0.05;

-- ==========================================
-- ENHANCE USER PROFILES FOR PERSONALIZATION
-- ==========================================

DO $$
BEGIN
  -- Add personality traits if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'risk_tolerance'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN risk_tolerance text DEFAULT 'MEDIUM'
      CHECK (risk_tolerance IN ('LOW', 'MEDIUM', 'HIGH'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'effort_preference'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN effort_preference text DEFAULT 'MODERATE'
      CHECK (effort_preference IN ('LOW', 'MODERATE', 'HIGH'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'response_time'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN response_time text DEFAULT 'DELIBERATE'
      CHECK (response_time IN ('IMMEDIATE', 'DELIBERATE'));
  END IF;

  -- Add business characteristics
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'months_in_business'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN months_in_business integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'average_monthly_revenue'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN average_monthly_revenue integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'team_size'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN team_size integer DEFAULT 1;
  END IF;
END $$;

-- ==========================================
-- ENHANCE INTERVENTION ACTIONS
-- ==========================================

DO $$
BEGIN
  -- Add variance tracking
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'intervention_actions' AND column_name = 'success_rate_variance'
  ) THEN
    ALTER TABLE intervention_actions ADD COLUMN success_rate_variance numeric(5,4) DEFAULT 0.0;
  END IF;

  -- Add confidence interval bounds
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'intervention_actions' AND column_name = 'confidence_lower'
  ) THEN
    ALTER TABLE intervention_actions ADD COLUMN confidence_lower numeric(4,3);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'intervention_actions' AND column_name = 'confidence_upper'
  ) THEN
    ALTER TABLE intervention_actions ADD COLUMN confidence_upper numeric(4,3);
  END IF;

  -- Add last optimization timestamp
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'intervention_actions' AND column_name = 'last_optimized_at'
  ) THEN
    ALTER TABLE intervention_actions ADD COLUMN last_optimized_at timestamptz;
  END IF;
END $$;

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE action_synergies ENABLE ROW LEVEL SECURITY;

-- Action synergies are readable by all authenticated users
CREATE POLICY "Action synergies are viewable by authenticated users"
  ON action_synergies
  FOR SELECT
  TO authenticated
  USING (true);

-- ==========================================
-- FUNCTIONS
-- ==========================================

-- Update confidence intervals for all actions
CREATE OR REPLACE FUNCTION update_action_confidence_intervals()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE intervention_actions ia
  SET
    confidence_lower = (
      SELECT
        CASE
          WHEN times_completed > 0 THEN
            GREATEST(0, (
              (base_success_rate + 1.96 * 1.96 / (2 * times_completed)) /
              (1 + 1.96 * 1.96 / times_completed) -
              1.96 * SQRT((base_success_rate * (1 - base_success_rate) + 1.96 * 1.96 / (4 * times_completed)) / times_completed) /
              (1 + 1.96 * 1.96 / times_completed)
            ))
          ELSE 0
        END
    ),
    confidence_upper = (
      SELECT
        CASE
          WHEN times_completed > 0 THEN
            LEAST(1, (
              (base_success_rate + 1.96 * 1.96 / (2 * times_completed)) /
              (1 + 1.96 * 1.96 / times_completed) +
              1.96 * SQRT((base_success_rate * (1 - base_success_rate) + 1.96 * 1.96 / (4 * times_completed)) / times_completed) /
              (1 + 1.96 * 1.96 / times_completed)
            ))
          ELSE 1
        END
    ),
    success_rate_variance = (
      SELECT
        CASE
          WHEN times_completed > 1 THEN
            base_success_rate * (1 - base_success_rate) / times_completed
          ELSE 0
        END
    ),
    last_optimized_at = now()
  WHERE times_completed > 0;
END;
$$;

-- Get personalized success rate for user
CREATE OR REPLACE FUNCTION get_personalized_success_rate(
  p_action_id uuid,
  p_user_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_action record;
  v_profile record;
  v_base_rate numeric;
  v_personalized_rate numeric;
  v_boost numeric;
BEGIN
  -- Get action
  SELECT * INTO v_action
  FROM intervention_actions
  WHERE id = p_action_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Action not found');
  END IF;

  v_base_rate := COALESCE(v_action.base_success_rate, 0.5);
  v_personalized_rate := v_base_rate;
  v_boost := 0;

  -- Get user profile
  SELECT * INTO v_profile
  FROM user_profiles
  WHERE user_id = p_user_id;

  IF FOUND THEN
    -- Business type matching
    IF v_profile.business_type IS NOT NULL THEN
      SELECT COALESCE(AVG(
        CASE
          WHEN io.outcome_type IN ('SUCCESSFUL', 'PARTIALLY_SUCCESSFUL') THEN 1.0
          ELSE 0.0
        END
      ), v_base_rate)
      INTO v_boost
      FROM intervention_outcomes io
      JOIN user_profiles up ON io.user_id = up.user_id
      WHERE io.action_id = p_action_id
        AND up.business_type = v_profile.business_type
      HAVING COUNT(*) >= 3;

      IF v_boost IS NOT NULL AND v_boost != v_base_rate THEN
        v_personalized_rate := v_personalized_rate + ((v_boost - v_base_rate) * 0.5);
      END IF;
    END IF;

    -- Effort alignment
    IF v_profile.effort_preference = v_action.effort_level THEN
      v_personalized_rate := v_personalized_rate + 0.05;
    END IF;
  END IF;

  -- Clamp between 0.1 and 0.95
  v_personalized_rate := GREATEST(0.1, LEAST(0.95, v_personalized_rate));

  RETURN jsonb_build_object(
    'base_rate', v_base_rate,
    'personalized_rate', v_personalized_rate,
    'boost', v_personalized_rate - v_base_rate
  );
END;
$$;

-- Find action synergies
CREATE OR REPLACE FUNCTION find_action_synergies(
  p_action_code text
)
RETURNS TABLE (
  paired_action text,
  synergy_boost numeric,
  observations integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    CASE
      WHEN s.action1 = p_action_code THEN s.action2
      ELSE s.action1
    END as paired_action,
    s.synergy_boost,
    s.observations
  FROM action_synergies s
  WHERE (s.action1 = p_action_code OR s.action2 = p_action_code)
    AND s.synergy_boost > 0.05
  ORDER BY s.synergy_boost DESC;
END;
$$;
