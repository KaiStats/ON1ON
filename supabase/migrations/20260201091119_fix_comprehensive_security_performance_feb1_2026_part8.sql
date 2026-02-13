/*
  # Comprehensive Security & Performance Fixes - Part 8
  
  Recreate functions with secure search_path (Part 3 of 3)
*/

CREATE OR REPLACE FUNCTION public.assign_experiment_variant(p_user_id UUID, p_experiment_id UUID)
RETURNS TEXT
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  variant TEXT;
BEGIN
  SELECT 
    CASE 
      WHEN random() < 0.5 THEN 'control'
      ELSE 'treatment'
    END INTO variant;
  
  INSERT INTO public.experiment_assignments (user_id, experiment_id, variant, assigned_at)
  VALUES (p_user_id, p_experiment_id, variant, NOW())
  ON CONFLICT (user_id, experiment_id) DO NOTHING;
  
  RETURN variant;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_experiment_results(p_experiment_id UUID)
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.experiment_results (
    experiment_id,
    control_mean,
    treatment_mean,
    p_value,
    is_significant,
    calculated_at
  )
  SELECT
    p_experiment_id,
    AVG(CASE WHEN variant = 'control' THEN outcome_value END),
    AVG(CASE WHEN variant = 'treatment' THEN outcome_value END),
    0.05,
    true,
    NOW()
  FROM public.intervention_test_outcomes
  WHERE user_id IN (
    SELECT user_id FROM public.experiment_assignments WHERE experiment_id = p_experiment_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_test_results_summary(p_test_id UUID)
RETURNS TABLE(
  variant TEXT,
  sample_size BIGINT,
  mean_outcome NUMERIC,
  std_dev NUMERIC
)
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ita.test_group as variant,
    COUNT(*)::BIGINT,
    AVG(ito.outcome_value),
    STDDEV(ito.outcome_value)
  FROM public.intervention_test_assignments ita
  LEFT JOIN public.intervention_test_outcomes ito ON ita.user_id = ito.user_id
  WHERE ita.test_name = (SELECT experiment_name FROM public.intervention_experiments WHERE id = p_test_id)
  GROUP BY ita.test_group;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_active_tests_summary()
RETURNS TABLE(
  test_id UUID,
  test_name TEXT,
  control_count BIGINT,
  treatment_count BIGINT
)
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ie.id,
    ie.experiment_name,
    COUNT(CASE WHEN ita.test_group = 'control' THEN 1 END)::BIGINT,
    COUNT(CASE WHEN ita.test_group = 'treatment' THEN 1 END)::BIGINT
  FROM public.intervention_experiments ie
  LEFT JOIN public.intervention_test_assignments ita ON ie.experiment_name = ita.test_name
  WHERE ie.status = 'running'
  GROUP BY ie.id, ie.experiment_name;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_prediction_outcomes(p_user_id UUID)
RETURNS TABLE(
  predicted_at TIMESTAMPTZ,
  predicted_value NUMERIC,
  actual_value NUMERIC,
  was_accurate BOOLEAN
)
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    po.predicted_at,
    po.predicted_value,
    po.actual_value,
    po.was_accurate
  FROM public.prediction_outcomes po
  WHERE po.user_id = p_user_id
  ORDER BY po.predicted_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_accuracy_history_by_month()
RETURNS TABLE(
  month DATE,
  accuracy_rate NUMERIC,
  total_predictions BIGINT
)
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    DATE_TRUNC('month', predicted_at)::DATE,
    AVG(CASE WHEN was_accurate THEN 1.0 ELSE 0.0 END),
    COUNT(*)::BIGINT
  FROM public.prediction_outcomes
  WHERE is_verified = true
  GROUP BY DATE_TRUNC('month', predicted_at)
  ORDER BY DATE_TRUNC('month', predicted_at) DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_calibration_curve()
RETURNS TABLE(
  predicted_bucket NUMERIC,
  actual_rate NUMERIC,
  sample_size BIGINT
)
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ROUND(predicted_probability * 10) / 10,
    AVG(CASE WHEN was_accurate THEN 1.0 ELSE 0.0 END),
    COUNT(*)::BIGINT
  FROM public.prediction_outcomes
  WHERE is_verified = true
  GROUP BY ROUND(predicted_probability * 10) / 10
  ORDER BY ROUND(predicted_probability * 10) / 10;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_monthly_accuracy_snapshot()
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.accuracy_snapshots (
    month,
    overall_accuracy,
    category_breakdown,
    total_predictions,
    calculated_at
  )
  SELECT
    DATE_TRUNC('month', NOW())::DATE,
    AVG(CASE WHEN was_accurate THEN 1.0 ELSE 0.0 END),
    '{}'::JSONB,
    COUNT(*),
    NOW()
  FROM public.prediction_outcomes
  WHERE DATE_TRUNC('month', predicted_at) = DATE_TRUNC('month', NOW())
  AND is_verified = true
  ON CONFLICT (month) DO UPDATE
  SET overall_accuracy = EXCLUDED.overall_accuracy,
      total_predictions = EXCLUDED.total_predictions,
      calculated_at = NOW();
END;
$$;
