/*
  # Fix Remaining Function Search Paths - February 1, 2026
  
  1. Security Improvements
    - Set explicit search_path for overloaded function versions
    - Prevents search_path manipulation attacks
    
  2. Functions Fixed (Overloaded Versions)
    - calculate_risk_score(p_user_id uuid, p_lookback_days integer)
    - generate_training_snapshot(p_user_id uuid, p_payment_due_date timestamptz)
    - calculate_intervention_effectiveness(p_action_id uuid, p_category text)
    - get_prediction_outcomes(start_date timestamptz, end_date timestamptz)
    - get_accuracy_history_by_month(months_back integer)
*/

-- Fix calculate_risk_score with lookback_days parameter
DROP FUNCTION IF EXISTS public.calculate_risk_score(uuid, integer);
CREATE OR REPLACE FUNCTION public.calculate_risk_score(p_user_id uuid, p_lookback_days integer DEFAULT 30)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  risk_score numeric := 0;
BEGIN
  SELECT COALESCE(AVG(severity_score), 0) INTO risk_score
  FROM risk_indicators
  WHERE user_id = p_user_id
    AND detected_at > NOW() - (p_lookback_days || ' days')::interval;
  
  RETURN risk_score;
END;
$$;

-- Fix generate_training_snapshot with payment_due_date parameter
DROP FUNCTION IF EXISTS public.generate_training_snapshot(uuid, timestamptz);
CREATE OR REPLACE FUNCTION public.generate_training_snapshot(
  p_user_id uuid, 
  p_payment_due_date timestamp with time zone DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  snapshot_id uuid;
BEGIN
  INSERT INTO ml_training_snapshots (
    user_id,
    snapshot_date,
    total_records,
    feature_count,
    metadata
  ) VALUES (
    p_user_id,
    CURRENT_DATE,
    (SELECT COUNT(*) FROM ground_truth_outcomes WHERE user_id = p_user_id AND outcome_date >= CURRENT_DATE - INTERVAL '90 days'),
    (SELECT COUNT(DISTINCT feature_name) FROM ml_feature_importance),
    CASE 
      WHEN p_payment_due_date IS NOT NULL THEN 
        jsonb_build_object('payment_due_date', p_payment_due_date)
      ELSE NULL
    END
  )
  RETURNING id INTO snapshot_id;
  
  RETURN snapshot_id;
END;
$$;

-- Fix calculate_intervention_effectiveness with category parameter
DROP FUNCTION IF EXISTS public.calculate_intervention_effectiveness(uuid, text);
CREATE OR REPLACE FUNCTION public.calculate_intervention_effectiveness(
  p_action_id uuid DEFAULT NULL,
  p_category text DEFAULT NULL
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  effectiveness numeric;
BEGIN
  IF p_action_id IS NOT NULL THEN
    SELECT AVG(outcome_value) INTO effectiveness
    FROM intervention_outcomes
    WHERE action_id = p_action_id
      AND measured_at > NOW() - INTERVAL '30 days';
  ELSIF p_category IS NOT NULL THEN
    SELECT AVG(outcome_value) INTO effectiveness
    FROM intervention_outcomes
    WHERE category = p_category
      AND measured_at > NOW() - INTERVAL '30 days';
  ELSE
    SELECT AVG(outcome_value) INTO effectiveness
    FROM intervention_outcomes
    WHERE measured_at > NOW() - INTERVAL '30 days';
  END IF;
  
  RETURN COALESCE(effectiveness, 0);
END;
$$;

-- Fix get_prediction_outcomes with date range parameters
DROP FUNCTION IF EXISTS public.get_prediction_outcomes(timestamptz, timestamptz);
CREATE OR REPLACE FUNCTION public.get_prediction_outcomes(
  start_date timestamp with time zone DEFAULT (now() - '90 days'::interval),
  end_date timestamp with time zone DEFAULT now()
)
RETURNS TABLE(
  prediction_date date,
  predicted_value numeric,
  actual_value numeric,
  accuracy_pct numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    po.prediction_date::date,
    po.predicted_outcome,
    po.actual_outcome,
    CASE 
      WHEN po.actual_outcome = 0 THEN 0
      ELSE ABS(1 - (po.predicted_outcome / po.actual_outcome)) * 100
    END as accuracy_pct
  FROM prediction_outcomes po
  WHERE po.prediction_date >= start_date::date
    AND po.prediction_date <= end_date::date
    AND po.actual_outcome IS NOT NULL
  ORDER BY po.prediction_date DESC;
END;
$$;

-- Fix get_accuracy_history_by_month with months_back parameter
DROP FUNCTION IF EXISTS public.get_accuracy_history_by_month(integer);
CREATE OR REPLACE FUNCTION public.get_accuracy_history_by_month(months_back integer DEFAULT 12)
RETURNS TABLE(
  month_date date,
  avg_accuracy numeric,
  prediction_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    DATE_TRUNC('month', prediction_date)::date as month_date,
    AVG(accuracy_score) as avg_accuracy,
    COUNT(*) as prediction_count
  FROM prediction_outcomes
  WHERE actual_outcome IS NOT NULL
    AND prediction_date >= CURRENT_DATE - (months_back || ' months')::interval
  GROUP BY DATE_TRUNC('month', prediction_date)
  ORDER BY month_date DESC;
END;
$$;