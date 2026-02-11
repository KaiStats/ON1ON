/*
  # Fix Function Search Paths - Corrected
  
  1. Security Improvements
    - Set explicit search_path for all functions
    - Prevents search_path manipulation attacks
    - Drop old versions and recreate with proper signatures
    
  2. Functions Fixed
    - check_free_scan_rate_limit(user_email text)
    - calculate_risk_score(p_user_id uuid)
    - generate_training_snapshot(p_user_id uuid)
    - calculate_model_accuracy(p_model_version text)
    - calculate_intervention_effectiveness(p_action_id uuid)
    - find_action_synergies(p_action_code text)
    - get_test_results_summary(p_test_name text)
    - get_prediction_outcomes(p_user_id uuid)
    - get_accuracy_history_by_month()
*/

-- Fix check_free_scan_rate_limit
DROP FUNCTION IF EXISTS public.check_free_scan_rate_limit(text);
CREATE OR REPLACE FUNCTION public.check_free_scan_rate_limit(user_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  scan_count integer;
BEGIN
  SELECT COUNT(*) INTO scan_count
  FROM free_scans
  WHERE email = user_email
    AND created_at > NOW() - INTERVAL '24 hours';
  
  RETURN scan_count < 3;
END;
$$;

-- Fix calculate_risk_score
DROP FUNCTION IF EXISTS public.calculate_risk_score(uuid);
CREATE OR REPLACE FUNCTION public.calculate_risk_score(p_user_id uuid)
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
    AND detected_at > NOW() - INTERVAL '30 days';
  
  RETURN risk_score;
END;
$$;

-- Fix generate_training_snapshot
DROP FUNCTION IF EXISTS public.generate_training_snapshot(uuid);
CREATE OR REPLACE FUNCTION public.generate_training_snapshot(p_user_id uuid)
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
    feature_count
  ) VALUES (
    p_user_id,
    CURRENT_DATE,
    (SELECT COUNT(*) FROM ground_truth_outcomes WHERE user_id = p_user_id AND outcome_date >= CURRENT_DATE - INTERVAL '90 days'),
    (SELECT COUNT(DISTINCT feature_name) FROM ml_feature_importance)
  )
  RETURNING id INTO snapshot_id;
  
  RETURN snapshot_id;
END;
$$;

-- Fix calculate_model_accuracy
DROP FUNCTION IF EXISTS public.calculate_model_accuracy(text);
CREATE OR REPLACE FUNCTION public.calculate_model_accuracy(p_model_version text)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  accuracy numeric;
BEGIN
  WITH predictions AS (
    SELECT 
      prediction_id,
      predicted_outcome,
      actual_outcome
    FROM prediction_outcomes
    WHERE model_version = p_model_version
      AND actual_outcome IS NOT NULL
  )
  SELECT 
    CASE 
      WHEN COUNT(*) = 0 THEN 0
      ELSE (COUNT(*) FILTER (WHERE predicted_outcome = actual_outcome)::numeric / COUNT(*)::numeric) * 100
    END INTO accuracy
  FROM predictions;
  
  RETURN COALESCE(accuracy, 0);
END;
$$;

-- Fix calculate_intervention_effectiveness
DROP FUNCTION IF EXISTS public.calculate_intervention_effectiveness(uuid);
CREATE OR REPLACE FUNCTION public.calculate_intervention_effectiveness(p_action_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  effectiveness numeric;
BEGIN
  SELECT AVG(outcome_value) INTO effectiveness
  FROM intervention_outcomes
  WHERE action_id = p_action_id
    AND measured_at > NOW() - INTERVAL '30 days';
  
  RETURN COALESCE(effectiveness, 0);
END;
$$;

-- Fix find_action_synergies
DROP FUNCTION IF EXISTS public.find_action_synergies(text);
CREATE OR REPLACE FUNCTION public.find_action_synergies(p_action_code text)
RETURNS TABLE(synergy_action_code text, synergy_score numeric)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(action2::text, '') as synergy_action_code,
    synergy_multiplier as synergy_score
  FROM action_synergies
  WHERE action1::text = p_action_code
    AND synergy_multiplier > 1.0
  ORDER BY synergy_multiplier DESC
  LIMIT 5;
END;
$$;

-- Fix get_test_results_summary
DROP FUNCTION IF EXISTS public.get_test_results_summary(text);
CREATE OR REPLACE FUNCTION public.get_test_results_summary(p_test_name text)
RETURNS TABLE(
  total_users integer,
  success_count integer,
  success_rate numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::integer as total_users,
    COUNT(*) FILTER (WHERE outcome = 'success')::integer as success_count,
    CASE 
      WHEN COUNT(*) = 0 THEN 0
      ELSE (COUNT(*) FILTER (WHERE outcome = 'success')::numeric / COUNT(*)::numeric) * 100
    END as success_rate
  FROM intervention_test_outcomes
  WHERE test_name = p_test_name;
END;
$$;

-- Fix get_prediction_outcomes
DROP FUNCTION IF EXISTS public.get_prediction_outcomes(uuid);
CREATE OR REPLACE FUNCTION public.get_prediction_outcomes(p_user_id uuid)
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
  WHERE po.user_id = p_user_id
    AND po.prediction_date >= CURRENT_DATE - 30
    AND po.actual_outcome IS NOT NULL
  ORDER BY po.prediction_date DESC;
END;
$$;

-- Fix get_accuracy_history_by_month
DROP FUNCTION IF EXISTS public.get_accuracy_history_by_month();
CREATE OR REPLACE FUNCTION public.get_accuracy_history_by_month()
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
    AND prediction_date >= CURRENT_DATE - INTERVAL '12 months'
  GROUP BY DATE_TRUNC('month', prediction_date)
  ORDER BY month_date DESC;
END;
$$;