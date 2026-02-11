/*
  # Critical Security and Performance Fixes - Part 5 (Corrected)
  
  ## Changes
  1. Fix function search paths for security
  2. Fix overly permissive RLS policy on data_source_status
*/

-- Fix aggregate_location_performance function
CREATE OR REPLACE FUNCTION public.aggregate_location_performance()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO location_performance (
    user_id,
    location_id,
    date,
    total_revenue,
    event_count,
    weather_impact
  )
  SELECT
    user_id,
    location_id,
    CURRENT_DATE,
    SUM(revenue) as total_revenue,
    COUNT(*) as event_count,
    AVG(weather_score) as weather_impact
  FROM location_history
  WHERE created_at >= CURRENT_DATE - INTERVAL '1 day'
  GROUP BY user_id, location_id
  ON CONFLICT (user_id, location_id, date)
  DO UPDATE SET
    total_revenue = EXCLUDED.total_revenue,
    event_count = EXCLUDED.event_count,
    weather_impact = EXCLUDED.weather_impact,
    updated_at = NOW();
END;
$$;

-- Fix categorize_bank_transaction function
CREATE OR REPLACE FUNCTION public.categorize_bank_transaction(
  transaction_name text,
  transaction_amount numeric
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  category text;
BEGIN
  IF transaction_name ILIKE '%food%' OR transaction_name ILIKE '%restaurant%' THEN
    category := 'food_supplies';
  ELSIF transaction_name ILIKE '%fuel%' OR transaction_name ILIKE '%gas%' THEN
    category := 'fuel';
  ELSIF transaction_name ILIKE '%insurance%' THEN
    category := 'insurance';
  ELSIF transaction_name ILIKE '%permit%' OR transaction_name ILIKE '%license%' THEN
    category := 'permits';
  ELSIF transaction_amount < 0 THEN
    category := 'revenue';
  ELSE
    category := 'other_expense';
  END IF;

  RETURN category;
END;
$$;

-- Fix overly permissive RLS policy on data_source_status
DROP POLICY IF EXISTS "System and users can manage data source status" ON public.data_source_status;

-- Create proper restrictive policies
CREATE POLICY "Users can view data source status"
  ON public.data_source_status
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Service role can manage data source status"
  ON public.data_source_status
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Block direct user modifications (INSERT uses WITH CHECK, not USING)
CREATE POLICY "No direct user inserts"
  ON public.data_source_status
  FOR INSERT
  TO authenticated
  WITH CHECK (false);

CREATE POLICY "No direct user updates"
  ON public.data_source_status
  FOR UPDATE
  TO authenticated
  USING (false)
  WITH CHECK (false);

CREATE POLICY "No direct user deletes"
  ON public.data_source_status
  FOR DELETE
  TO authenticated
  USING (false);