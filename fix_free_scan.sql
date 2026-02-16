-- Update the update_scan_results function to be more flexible
CREATE OR REPLACE FUNCTION update_scan_results(
  p_scan_id UUID,
  p_ai_analysis JSONB,
  p_scan_results JSONB
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE revenue_scans
  SET
    scan_status = 'completed',
    ai_analysis = p_ai_analysis,
    scan_results = p_scan_results,
    updated_at = NOW()
  WHERE id = p_scan_id;
END;
$$;
