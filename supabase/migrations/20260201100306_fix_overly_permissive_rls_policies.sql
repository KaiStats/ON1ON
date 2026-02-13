/*
  # Fix Overly Permissive RLS Policies
  
  1. Security Improvements
    - Replace "always true" RLS policies with proper security checks
    - Add appropriate service role checks
    
  2. Policies Fixed
    - business_metrics_hourly: System can insert business metrics
    - default_predictions: System can insert default predictions
    - free_scans: Anyone can create free scan
    - lead_captures: Anyone can submit lead capture forms
    - lead_captures: Authenticated users can submit lead captures
    - ml_feature_importance: System can manage feature importance
    - ml_models: System can manage ML models
    - ml_training_snapshots: System can insert/update training snapshots
    - risk_alerts: System can insert risk alerts
    - risk_assessments: System can insert risk assessments
    - risk_indicators: System can insert risk indicators
*/

-- Fix business_metrics_hourly policy
DROP POLICY IF EXISTS "System can insert business metrics" ON public.business_metrics_hourly;
CREATE POLICY "System can insert business metrics"
  ON public.business_metrics_hourly
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role')
  );

-- Fix default_predictions policy
DROP POLICY IF EXISTS "System can insert default predictions" ON public.default_predictions;
CREATE POLICY "System can insert default predictions"
  ON public.default_predictions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    user_id = (SELECT auth.uid())
  );

-- Fix free_scans policy (rate-limited public access)
DROP POLICY IF EXISTS "Anyone can create free scan" ON public.free_scans;
CREATE POLICY "Anyone can create free scan"
  ON public.free_scans
  FOR INSERT
  TO anon
  WITH CHECK (
    email IS NOT NULL AND email != '' AND
    check_free_scan_rate_limit(email)
  );

-- Fix lead_captures policies
DROP POLICY IF EXISTS "Anyone can submit lead capture forms" ON public.lead_captures;
CREATE POLICY "Anyone can submit lead capture forms"
  ON public.lead_captures
  FOR INSERT
  TO anon
  WITH CHECK (
    email IS NOT NULL AND email != ''
  );

DROP POLICY IF EXISTS "Authenticated users can submit lead captures" ON public.lead_captures;
CREATE POLICY "Authenticated users can submit lead captures"
  ON public.lead_captures
  FOR INSERT
  TO authenticated
  WITH CHECK (
    email IS NOT NULL AND email != ''
  );

-- Fix ml_feature_importance policy
DROP POLICY IF EXISTS "System can manage feature importance" ON public.ml_feature_importance;
CREATE POLICY "System can manage feature importance"
  ON public.ml_feature_importance
  FOR ALL
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role' = 'service_role')
  )
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role')
  );

-- Fix ml_models policy
DROP POLICY IF EXISTS "System can manage ML models" ON public.ml_models;
CREATE POLICY "System can manage ML models"
  ON public.ml_models
  FOR ALL
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role' = 'service_role')
  )
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role')
  );

-- Fix ml_training_snapshots insert policy
DROP POLICY IF EXISTS "System can insert training snapshots" ON public.ml_training_snapshots;
CREATE POLICY "System can insert training snapshots"
  ON public.ml_training_snapshots
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role')
  );

-- Fix ml_training_snapshots update policy
DROP POLICY IF EXISTS "System can update training snapshots" ON public.ml_training_snapshots;
CREATE POLICY "System can update training snapshots"
  ON public.ml_training_snapshots
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role' = 'service_role')
  )
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role')
  );

-- Fix risk_alerts policy
DROP POLICY IF EXISTS "System can insert risk alerts" ON public.risk_alerts;
CREATE POLICY "System can insert risk alerts"
  ON public.risk_alerts
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    user_id = (SELECT auth.uid())
  );

-- Fix risk_assessments policy
DROP POLICY IF EXISTS "System can insert risk assessments" ON public.risk_assessments;
CREATE POLICY "System can insert risk assessments"
  ON public.risk_assessments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    user_id = (SELECT auth.uid())
  );

-- Fix risk_indicators policy
DROP POLICY IF EXISTS "System can insert risk indicators" ON public.risk_indicators;
CREATE POLICY "System can insert risk indicators"
  ON public.risk_indicators
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    user_id = (SELECT auth.uid())
  );