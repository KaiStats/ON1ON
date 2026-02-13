/*
  # Comprehensive Security & Performance Fixes - Part 7
  
  Recreate functions with secure search_path (Part 2 of 3)
*/

CREATE OR REPLACE FUNCTION public.generate_training_snapshot(p_user_id UUID)
RETURNS UUID
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  snapshot_id UUID;
BEGIN
  INSERT INTO public.ml_training_snapshots (user_id, features, created_at)
  SELECT p_user_id, jsonb_build_object('risk_score', public.calculate_risk_score(p_user_id)), NOW()
  RETURNING id INTO snapshot_id;
  
  RETURN snapshot_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_model_accuracy(p_model_id UUID)
RETURNS NUMERIC
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  accuracy NUMERIC;
BEGIN
  SELECT AVG(CASE WHEN was_accurate THEN 1.0 ELSE 0.0 END) INTO accuracy
  FROM public.outcome_tracking
  WHERE prediction_id IN (
    SELECT id FROM public.default_predictions WHERE user_id IS NOT NULL
  );
  
  RETURN COALESCE(accuracy, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.cleanup_old_training_data()
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  DELETE FROM public.ml_training_snapshots
  WHERE created_at < NOW() - INTERVAL '180 days'
  AND used_for_training = true;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_action_success_rates()
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.intervention_actions ia
  SET success_rate = (
    SELECT AVG(CASE WHEN io.outcome_type = 'success' THEN 1.0 ELSE 0.0 END)
    FROM public.intervention_outcomes io
    JOIN public.action_assignments aa ON io.action_assignment_id = aa.id
    WHERE aa.action_id = ia.id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_active_action_plan(p_user_id UUID)
RETURNS UUID
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  plan_id UUID;
BEGIN
  SELECT id INTO plan_id
  FROM public.user_action_plans
  WHERE user_id = p_user_id
  AND is_active = true
  ORDER BY created_at DESC
  LIMIT 1;
  
  RETURN plan_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_intervention_effectiveness(p_action_id UUID)
RETURNS NUMERIC
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  effectiveness NUMERIC;
BEGIN
  SELECT AVG(revenue_impact) INTO effectiveness
  FROM public.intervention_outcomes
  WHERE action_assignment_id IN (
    SELECT id FROM public.action_assignments WHERE action_id = p_action_id
  )
  AND outcome_type = 'success';
  
  RETURN COALESCE(effectiveness, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.update_action_confidence_intervals()
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.intervention_actions ia
  SET confidence_lower = (
    SELECT PERCENTILE_CONT(0.025) WITHIN GROUP (ORDER BY revenue_impact)
    FROM public.intervention_outcomes io
    JOIN public.action_assignments aa ON io.action_assignment_id = aa.id
    WHERE aa.action_id = ia.id
  ),
  confidence_upper = (
    SELECT PERCENTILE_CONT(0.975) WITHIN GROUP (ORDER BY revenue_impact)
    FROM public.intervention_outcomes io
    JOIN public.action_assignments aa ON io.action_assignment_id = aa.id
    WHERE aa.action_id = ia.id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_personalized_success_rate(p_user_id UUID, p_action_id UUID)
RETURNS NUMERIC
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  success_rate NUMERIC;
BEGIN
  SELECT AVG(CASE WHEN outcome_type = 'success' THEN 1.0 ELSE 0.0 END) INTO success_rate
  FROM public.intervention_outcomes
  WHERE user_id = p_user_id
  AND action_assignment_id IN (
    SELECT id FROM public.action_assignments WHERE action_id = p_action_id
  );
  
  RETURN COALESCE(success_rate, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.find_action_synergies(p_action_id UUID)
RETURNS TABLE(action2_id UUID, synergy_boost NUMERIC)
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT action_id_2, avg_boost
  FROM public.action_synergies
  WHERE action_id_1 = p_action_id;
END;
$$;
