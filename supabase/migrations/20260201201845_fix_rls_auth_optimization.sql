/*
  # Fix RLS Auth Function Performance
  
  1. Performance Improvements
    - Fix RLS policies that re-evaluate auth functions for each row
    - Replace auth.<function>() with (select auth.<function>())
    - This prevents the auth function from being called for every row
  
  2. Tables Updated
    - risk_assessments
    - risk_indicators
    - risk_alerts
    - data_source_status
    - business_metrics_hourly
    - default_predictions
    - ml_training_snapshots
    - ml_models
    - free_scans
    - ml_feature_importance
    - outcome_tracking
    - user_action_plans
    - intervention_experiments
*/

-- risk_assessments
DROP POLICY IF EXISTS "System can insert risk assessments" ON public.risk_assessments;
CREATE POLICY "System can insert risk assessments"
  ON public.risk_assessments
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- risk_indicators
DROP POLICY IF EXISTS "System can insert risk indicators" ON public.risk_indicators;
CREATE POLICY "System can insert risk indicators"
  ON public.risk_indicators
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- risk_alerts
DROP POLICY IF EXISTS "System can insert risk alerts" ON public.risk_alerts;
CREATE POLICY "System can insert risk alerts"
  ON public.risk_alerts
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- data_source_status
DROP POLICY IF EXISTS "System and users can manage data source status" ON public.data_source_status;
CREATE POLICY "System and users can manage data source status"
  ON public.data_source_status
  FOR ALL
  TO authenticated, service_role
  USING (true)
  WITH CHECK (true);

-- business_metrics_hourly
DROP POLICY IF EXISTS "System can insert business metrics" ON public.business_metrics_hourly;
CREATE POLICY "System can insert business metrics"
  ON public.business_metrics_hourly
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- default_predictions
DROP POLICY IF EXISTS "System can insert default predictions" ON public.default_predictions;
CREATE POLICY "System can insert default predictions"
  ON public.default_predictions
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- ml_training_snapshots
DROP POLICY IF EXISTS "System can insert training snapshots" ON public.ml_training_snapshots;
CREATE POLICY "System can insert training snapshots"
  ON public.ml_training_snapshots
  FOR INSERT
  TO service_role
  WITH CHECK (true);

DROP POLICY IF EXISTS "System can update training snapshots" ON public.ml_training_snapshots;
CREATE POLICY "System can update training snapshots"
  ON public.ml_training_snapshots
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ml_models
DROP POLICY IF EXISTS "System can manage ML models" ON public.ml_models;
CREATE POLICY "System can manage ML models"
  ON public.ml_models
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- free_scans (keep auth function but optimize it)
DROP POLICY IF EXISTS "Users can read own scans by email" ON public.free_scans;
CREATE POLICY "Users can read own scans by email"
  ON public.free_scans
  FOR SELECT
  TO authenticated
  USING (email = (SELECT auth.jwt()->>'email'));

-- ml_feature_importance
DROP POLICY IF EXISTS "System can manage feature importance" ON public.ml_feature_importance;
CREATE POLICY "System can manage feature importance"
  ON public.ml_feature_importance
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- outcome_tracking
DROP POLICY IF EXISTS "System and users can manage outcome tracking" ON public.outcome_tracking;
CREATE POLICY "Users can manage own outcome tracking"
  ON public.outcome_tracking
  FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "System can manage outcome tracking"
  ON public.outcome_tracking
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- user_action_plans
DROP POLICY IF EXISTS "Service role can insert action plans" ON public.user_action_plans;
CREATE POLICY "Service role can insert action plans"
  ON public.user_action_plans
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- intervention_experiments
DROP POLICY IF EXISTS "System can manage experiments" ON public.intervention_experiments;
CREATE POLICY "System can manage experiments"
  ON public.intervention_experiments
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view experiments" ON public.intervention_experiments;
CREATE POLICY "Users can view experiments"
  ON public.intervention_experiments
  FOR SELECT
  TO authenticated
  USING (true);
