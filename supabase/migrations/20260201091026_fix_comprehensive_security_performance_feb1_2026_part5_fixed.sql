/*
  # Comprehensive Security & Performance Fixes - Part 5 (Fixed)
  
  Optimize RLS policies - action plans, interventions, experiments
*/

-- user_action_plans table
DROP POLICY IF EXISTS "Service role can insert action plans" ON public.user_action_plans;
DROP POLICY IF EXISTS "Users can update own action plans" ON public.user_action_plans;
DROP POLICY IF EXISTS "Users can view own action plans" ON public.user_action_plans;

CREATE POLICY "Service role can insert action plans"
  ON public.user_action_plans FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.jwt()->>'role') = 'service_role' OR
    user_id = (SELECT auth.uid())
  );

CREATE POLICY "Users can update own action plans"
  ON public.user_action_plans FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can view own action plans"
  ON public.user_action_plans FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- action_assignments table
DROP POLICY IF EXISTS "Users can update own action assignments" ON public.action_assignments;
DROP POLICY IF EXISTS "Users can view own action assignments" ON public.action_assignments;

CREATE POLICY "Users can update own action assignments"
  ON public.action_assignments FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can view own action assignments"
  ON public.action_assignments FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- intervention_outcomes table
DROP POLICY IF EXISTS "Users can view own intervention outcomes" ON public.intervention_outcomes;

CREATE POLICY "Users can view own intervention outcomes"
  ON public.intervention_outcomes FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- intervention_test_assignments table
DROP POLICY IF EXISTS "Users can read own test assignments" ON public.intervention_test_assignments;

CREATE POLICY "Users can read own test assignments"
  ON public.intervention_test_assignments FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- intervention_test_outcomes table
DROP POLICY IF EXISTS "Users can read own test outcomes" ON public.intervention_test_outcomes;

CREATE POLICY "Users can read own test outcomes"
  ON public.intervention_test_outcomes FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- prediction_outcomes table
DROP POLICY IF EXISTS "Users can view own prediction outcomes" ON public.prediction_outcomes;

CREATE POLICY "Users can view own prediction outcomes"
  ON public.prediction_outcomes FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- experiment_assignments table
DROP POLICY IF EXISTS "Users can view own experiment assignments" ON public.experiment_assignments;

CREATE POLICY "Users can view own experiment assignments"
  ON public.experiment_assignments FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- =====================================================
-- ADD MISSING RLS POLICIES FOR intervention_experiments
-- =====================================================

CREATE POLICY "System can manage experiments"
  ON public.intervention_experiments FOR ALL
  TO authenticated
  USING ((SELECT auth.jwt()->>'role') = 'service_role')
  WITH CHECK ((SELECT auth.jwt()->>'role') = 'service_role');

CREATE POLICY "Users can view active experiments"
  ON public.intervention_experiments FOR SELECT
  TO authenticated
  USING (status IN ('running', 'completed'));

-- =====================================================
-- CONSOLIDATE ML POLICIES
-- =====================================================

-- ml_feature_importance: Keep system policy, drop duplicate
DROP POLICY IF EXISTS "Anyone can read feature importance" ON public.ml_feature_importance;

-- ml_models: Keep system policy, drop duplicate
DROP POLICY IF EXISTS "Anyone can read ML models" ON public.ml_models;
