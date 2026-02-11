/*
  # Fix Function Search Paths
  
  1. Security Improvements
    - Fix functions with role mutable search_path
    - Set search_path to 'public' for security
  
  2. Functions Fixed
    - aggregate_location_performance
    - categorize_bank_transaction
  
  3. Notes
    - Setting search_path prevents potential security issues
    - Functions will only look in the public schema
*/

-- Fix aggregate_location_performance
CREATE OR REPLACE FUNCTION public.aggregate_location_performance()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Aggregate hourly location performance data
  INSERT INTO location_performance (user_id, location_id, date, metrics, created_at)
  SELECT 
    user_id,
    location_id,
    date_trunc('day', timestamp) as date,
    jsonb_build_object(
      'revenue', sum((metrics->>'revenue')::decimal),
      'transactions', sum((metrics->>'transactions')::integer),
      'average_ticket', avg((metrics->>'average_ticket')::decimal)
    ) as metrics,
    now() as created_at
  FROM location_history
  WHERE timestamp >= now() - interval '1 day'
  GROUP BY user_id, location_id, date_trunc('day', timestamp)
  ON CONFLICT (user_id, location_id, date) 
  DO UPDATE SET
    metrics = EXCLUDED.metrics,
    updated_at = now();
END;
$$;

-- Fix categorize_bank_transaction
CREATE OR REPLACE FUNCTION public.categorize_bank_transaction()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Simple categorization based on transaction name
  IF NEW.category IS NULL THEN
    NEW.category := CASE
      WHEN NEW.name ILIKE '%restaurant%' OR NEW.name ILIKE '%food%' THEN 'food_sales'
      WHEN NEW.name ILIKE '%supplier%' OR NEW.name ILIKE '%wholesale%' THEN 'supplies'
      WHEN NEW.name ILIKE '%rent%' OR NEW.name ILIKE '%lease%' THEN 'rent'
      WHEN NEW.name ILIKE '%payroll%' OR NEW.name ILIKE '%salary%' THEN 'payroll'
      WHEN NEW.name ILIKE '%utility%' OR NEW.name ILIKE '%electric%' OR NEW.name ILIKE '%water%' THEN 'utilities'
      WHEN NEW.amount > 0 THEN 'revenue'
      ELSE 'expense'
    END;
  END IF;
  
  RETURN NEW;
END;
$$;
