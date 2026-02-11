/*
  # Comprehensive Security & Performance Fixes - Part 6
  
  Recreate functions with secure search_path (Part 1 of 3)
*/

CREATE OR REPLACE FUNCTION public.update_permit_requirements_updated_at()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_permit_status()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.expiration_date < CURRENT_DATE THEN
    NEW.status = 'expired';
  ELSIF NEW.expiration_date <= CURRENT_DATE + INTERVAL '30 days' THEN
    NEW.status = 'expiring_soon';
  ELSE
    NEW.status = 'active';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_lead_captures_updated_at()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.check_free_scan_rate_limit(p_email TEXT, p_ip TEXT)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  email_count INTEGER;
  ip_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO email_count
  FROM public.free_scans
  WHERE email = p_email
  AND created_at > NOW() - INTERVAL '24 hours';
  
  SELECT COUNT(*) INTO ip_count
  FROM public.free_scans
  WHERE ip_address = p_ip
  AND created_at > NOW() - INTERVAL '24 hours';
  
  RETURN (email_count < 3 AND ip_count < 5);
END;
$$;

CREATE OR REPLACE FUNCTION public.cleanup_old_free_scans()
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  DELETE FROM public.free_scans
  WHERE created_at < NOW() - INTERVAL '90 days';
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_platform_metric(p_metric_name TEXT, p_increment_by INTEGER DEFAULT 1)
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.platform_metrics (name, value, updated_at)
  VALUES (p_metric_name, p_increment_by, NOW())
  ON CONFLICT (name) DO UPDATE
  SET value = public.platform_metrics.value + p_increment_by,
      updated_at = NOW();
END;
$$;

CREATE OR REPLACE FUNCTION public.get_platform_metric(p_metric_name TEXT)
RETURNS INTEGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  metric_value INTEGER;
BEGIN
  SELECT value INTO metric_value
  FROM public.platform_metrics
  WHERE name = p_metric_name;
  
  RETURN COALESCE(metric_value, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.cleanup_old_risk_data()
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  DELETE FROM public.risk_indicators WHERE created_at < NOW() - INTERVAL '90 days';
  DELETE FROM public.risk_assessments WHERE created_at < NOW() - INTERVAL '90 days';
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_risk_score(p_user_id UUID)
RETURNS NUMERIC
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  risk_score NUMERIC;
BEGIN
  SELECT AVG(severity) INTO risk_score
  FROM public.risk_indicators
  WHERE user_id = p_user_id
  AND triggered = true
  AND created_at > NOW() - INTERVAL '7 days';
  
  RETURN COALESCE(risk_score, 0);
END;
$$;
