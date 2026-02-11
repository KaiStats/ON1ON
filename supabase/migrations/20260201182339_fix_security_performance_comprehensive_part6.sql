/*
  # Comprehensive Security and Performance Fixes - Part 6
  
  1. Remove Unused Indexes (Batch 4 - Final batch)
  2. Fix Function Search Paths
*/

-- Remove Unused Indexes - Remaining Tables
DROP INDEX IF EXISTS public.idx_user_sessions_user_id;
DROP INDEX IF EXISTS public.idx_user_events_user_id;
DROP INDEX IF EXISTS public.idx_user_permits_user_id;
DROP INDEX IF EXISTS public.idx_user_permits_permit_type_id;
DROP INDEX IF EXISTS public.idx_user_quick_wins_quick_win_id;
DROP INDEX IF EXISTS public.idx_food_trucks_user_id;
DROP INDEX IF EXISTS public.idx_permit_predictions_user_id;
DROP INDEX IF EXISTS public.idx_permit_predictions_subscription_id;
DROP INDEX IF EXISTS public.idx_scan_violations_scan_id;
DROP INDEX IF EXISTS public.idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS public.idx_performance_metrics_user_id;
DROP INDEX IF EXISTS public.idx_page_transitions_user_id;
DROP INDEX IF EXISTS public.idx_nps_responses_user_id;
DROP INDEX IF EXISTS public.idx_si_alerts_user_id;
DROP INDEX IF EXISTS public.idx_si_opportunities_user_id;
DROP INDEX IF EXISTS public.idx_si_predictions_user_id;
DROP INDEX IF EXISTS public.idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS public.idx_vegas_events_location_id;
DROP INDEX IF EXISTS public.idx_encryption_audit_log_user_id;

-- Fix Function Search Paths
-- Drop and recreate update_updated_at_column function with STABLE search_path
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate triggers that used the old function
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN 
    SELECT DISTINCT trigger_schema, event_object_table
    FROM information_schema.triggers
    WHERE trigger_name LIKE '%update_updated_at%'
      AND trigger_schema = 'public'
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS update_updated_at ON %I.%I', r.trigger_schema, r.event_object_table);
    EXECUTE format('CREATE TRIGGER update_updated_at BEFORE UPDATE ON %I.%I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', r.trigger_schema, r.event_object_table);
  END LOOP;
END;
$$;

-- Fix aggregate_location_performance function
DROP FUNCTION IF EXISTS public.aggregate_location_performance(uuid, decimal, decimal, integer) CASCADE;

CREATE OR REPLACE FUNCTION public.aggregate_location_performance(
  p_user_id uuid,
  p_latitude decimal,
  p_longitude decimal,
  p_radius_meters integer DEFAULT 100
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_location_id uuid;
  v_total_revenue decimal;
  v_total_days integer;
  v_avg_revenue decimal;
  v_best_day integer;
BEGIN
  -- Find or create location performance record
  SELECT id INTO v_location_id
  FROM location_performance
  WHERE user_id = p_user_id
    AND ST_DWithin(
      ST_MakePoint(longitude, latitude)::geography,
      ST_MakePoint(p_longitude, p_latitude)::geography,
      p_radius_meters
    )
  LIMIT 1;

  -- Aggregate data
  SELECT 
    SUM(COALESCE(daily_revenue, 0)),
    COUNT(DISTINCT DATE(timestamp)),
    AVG(COALESCE(daily_revenue, 0)),
    MODE() WITHIN GROUP (ORDER BY EXTRACT(DOW FROM timestamp))
  INTO v_total_revenue, v_total_days, v_avg_revenue, v_best_day
  FROM location_history
  WHERE user_id = p_user_id
    AND ST_DWithin(
      ST_MakePoint(longitude, latitude)::geography,
      ST_MakePoint(p_longitude, p_latitude)::geography,
      p_radius_meters
    );

  IF v_location_id IS NULL THEN
    INSERT INTO location_performance (
      user_id, latitude, longitude, total_revenue, 
      total_days_worked, avg_daily_revenue, best_day_of_week, last_worked_at
    ) VALUES (
      p_user_id, p_latitude, p_longitude, v_total_revenue,
      v_total_days, v_avg_revenue, v_best_day, now()
    );
  ELSE
    UPDATE location_performance
    SET 
      total_revenue = v_total_revenue,
      total_days_worked = v_total_days,
      avg_daily_revenue = v_avg_revenue,
      best_day_of_week = v_best_day,
      last_worked_at = now()
    WHERE id = v_location_id;
  END IF;
END;
$$;

-- Fix categorize_bank_transaction function
DROP FUNCTION IF EXISTS public.categorize_bank_transaction(text, text, text[]) CASCADE;

CREATE OR REPLACE FUNCTION public.categorize_bank_transaction(
  p_name text,
  p_merchant_name text,
  p_plaid_category text[]
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_category text;
  v_search_text text;
BEGIN
  v_search_text := LOWER(COALESCE(p_merchant_name, '') || ' ' || COALESCE(p_name, ''));

  SELECT category_name INTO v_category
  FROM expense_categories
  WHERE v_search_text ~* ANY(keywords)
     OR (p_plaid_category IS NOT NULL AND p_plaid_category && plaid_categories)
  ORDER BY 
    CASE 
      WHEN v_search_text ~* ANY(keywords) THEN 1
      WHEN p_plaid_category && plaid_categories THEN 2
      ELSE 3
    END
  LIMIT 1;

  RETURN COALESCE(v_category, 'Other');
END;
$$;