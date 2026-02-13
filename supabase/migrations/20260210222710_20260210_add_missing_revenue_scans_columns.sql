/*
  # Add missing columns to revenue_scans table
  
  1. Add ai_analysis and revenue_opportunities columns
  2. These columns are referenced in the application but missing from schema
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'ai_analysis' AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.revenue_scans ADD COLUMN ai_analysis JSONB DEFAULT NULL;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'revenue_opportunities' AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.revenue_scans ADD COLUMN revenue_opportunities JSONB DEFAULT NULL;
  END IF;
END $$;
