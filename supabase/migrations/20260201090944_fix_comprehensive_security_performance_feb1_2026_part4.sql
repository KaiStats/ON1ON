/*
  # Comprehensive Security & Performance Fixes - Part 4
  
  Optimize RLS policies - risk tables, data sources, business metrics, predictions
*/

-- risk_assessments table
DROP POLICY IF EXISTS "Users can read own risk assessments" ON public.risk_assessments;

CREATE POLICY "Users can read own risk assessments"
  ON public.risk_assessments FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- risk_indicators table
DROP POLICY IF EXISTS "Users can read own risk indicators" ON public.risk_indicators;

CREATE POLICY "Users can read own risk indicators"
  ON public.risk_indicators FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- risk_alerts table
DROP POLICY IF EXISTS "Users can read own risk alerts" ON public.risk_alerts;
DROP POLICY IF EXISTS "Users can update own risk alerts" ON public.risk_alerts;

CREATE POLICY "Users can read own risk alerts"
  ON public.risk_alerts FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own risk alerts"
  ON public.risk_alerts FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- data_source_status table - consolidate policies
DROP POLICY IF EXISTS "Users can read own data source status" ON public.data_source_status;
DROP POLICY IF EXISTS "System can insert/update data source status" ON public.data_source_status;

CREATE POLICY "System and users can manage data source status"
  ON public.data_source_status FOR ALL
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role') = 'service_role' OR
    user_id = (SELECT auth.uid())
  )
  WITH CHECK (
    (SELECT auth.jwt()->>'role') = 'service_role' OR
    user_id = (SELECT auth.uid())
  );

-- business_metrics_hourly table
DROP POLICY IF EXISTS "Users can read own business metrics" ON public.business_metrics_hourly;

CREATE POLICY "Users can read own business metrics"
  ON public.business_metrics_hourly FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- default_predictions table
DROP POLICY IF EXISTS "Users can read own default predictions" ON public.default_predictions;

CREATE POLICY "Users can read own default predictions"
  ON public.default_predictions FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ml_training_snapshots table
DROP POLICY IF EXISTS "Users can read own training snapshots" ON public.ml_training_snapshots;

CREATE POLICY "Users can read own training snapshots"
  ON public.ml_training_snapshots FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- free_scans table
DROP POLICY IF EXISTS "Users can read own scans by email" ON public.free_scans;

CREATE POLICY "Users can read own scans by email"
  ON public.free_scans FOR SELECT
  TO authenticated
  USING (
    email = (SELECT auth.jwt()->>'email') OR
    email IN (SELECT email FROM auth.users WHERE id = (SELECT auth.uid()))
  );

-- outcome_tracking table - consolidate policies
DROP POLICY IF EXISTS "Users can read own outcome tracking" ON public.outcome_tracking;
DROP POLICY IF EXISTS "System can manage outcome tracking" ON public.outcome_tracking;

CREATE POLICY "System and users can manage outcome tracking"
  ON public.outcome_tracking FOR ALL
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role') = 'service_role' OR
    user_id = (SELECT auth.uid())
  )
  WITH CHECK (
    (SELECT auth.jwt()->>'role') = 'service_role' OR
    user_id = (SELECT auth.uid())
  );
