/*
  # Comprehensive Security and Performance Fixes - Part 2 (Corrected)
  
  1. RLS Policy Optimization (Part 2)
    - Fix location tracking tables RLS policies
    - Fix financial tables RLS policies
*/

-- Fix Location History RLS Policies
DROP POLICY IF EXISTS "Users can insert own location history" ON public.location_history;
DROP POLICY IF EXISTS "Users can view own location history" ON public.location_history;

CREATE POLICY "Users can insert own location history"
  ON public.location_history FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can view own location history"
  ON public.location_history FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix Location Performance RLS Policies
DROP POLICY IF EXISTS "Users can manage own location performance" ON public.location_performance;
DROP POLICY IF EXISTS "Users can view own location performance" ON public.location_performance;

CREATE POLICY "Users can view own location performance"
  ON public.location_performance FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can manage own location performance"
  ON public.location_performance FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- Fix Scheduled Payments RLS Policies
DROP POLICY IF EXISTS "Users can manage own scheduled payments" ON public.scheduled_payments;
DROP POLICY IF EXISTS "Users can view own scheduled payments" ON public.scheduled_payments;

CREATE POLICY "Users can view own scheduled payments"
  ON public.scheduled_payments FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can manage own scheduled payments"
  ON public.scheduled_payments FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- Fix PL Statements RLS Policies
DROP POLICY IF EXISTS "Users can insert own P&L statements" ON public.pl_statements;
DROP POLICY IF EXISTS "Users can view own P&L statements" ON public.pl_statements;
DROP POLICY IF EXISTS "Users can view own PL statements" ON public.pl_statements;

CREATE POLICY "Users can insert own PL statements"
  ON public.pl_statements FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can view own PL statements"
  ON public.pl_statements FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix Cash Flow Forecasts RLS Policies
DROP POLICY IF EXISTS "Users can manage own cash flow forecasts" ON public.cash_flow_forecasts;
DROP POLICY IF EXISTS "Users can view own cash flow forecasts" ON public.cash_flow_forecasts;
DROP POLICY IF EXISTS "Users can view own forecasts" ON public.cash_flow_forecasts;

CREATE POLICY "Users can view own forecasts"
  ON public.cash_flow_forecasts FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can manage own forecasts"
  ON public.cash_flow_forecasts FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));