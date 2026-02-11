/*
  # Add Permit Requirements Table

  ## Summary
  Creates the permit_requirements table to store information about various permits
  required for food truck operations in Las Vegas.

  ## Changes
  1. New Table: permit_requirements
     - Stores permit details, costs, renewal periods, and requirements
     - Public read access for all authenticated users
  
  2. Security
     - RLS enabled with public read policy
     - Proper indexes for performance
*/

-- Create permit_requirements table
CREATE TABLE IF NOT EXISTS public.permit_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  permit_name TEXT NOT NULL,
  issuing_authority TEXT NOT NULL,
  cost_min INTEGER,
  cost_max INTEGER,
  renewal_period TEXT,
  application_url TEXT,
  required_for TEXT[],
  processing_time TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.permit_requirements ENABLE ROW LEVEL SECURITY;

-- Public read access (all users can see permit data)
CREATE POLICY "Public read access to permits"
  ON public.permit_requirements
  FOR SELECT
  USING (true);

-- Add indexes for common queries
CREATE INDEX IF NOT EXISTS idx_permit_requirements_permit_name 
  ON public.permit_requirements(permit_name);

CREATE INDEX IF NOT EXISTS idx_permit_requirements_issuing_authority 
  ON public.permit_requirements(issuing_authority);

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_permit_requirements_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER permit_requirements_updated_at
  BEFORE UPDATE ON public.permit_requirements
  FOR EACH ROW
  EXECUTE FUNCTION public.update_permit_requirements_updated_at();

-- Analyze for query planner
ANALYZE public.permit_requirements;