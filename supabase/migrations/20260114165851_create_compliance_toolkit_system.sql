/*
  # Create Compliance Toolkit & Violation Scanner System

  ## Summary
  Complete compliance management system with AI-powered violation scanning,
  permit tracking, document storage, and compliance checklists.

  ## Changes
  
  1. New Tables
     - `user_permits` - Track user's permits with expiration dates
     - `compliance_scans` - Store AI violation scan results
     - `scan_violations` - Individual violations found in scans
     - `compliance_checklists` - Daily/weekly/monthly compliance tasks

  2. Security
     - Enable RLS on all tables
     - Users can only access their own compliance data
     - Scan violations linked through compliance_scans relationship

  3. Indexes
     - Performance indexes for common query patterns
     - Expiration date tracking
     - Violation severity filtering

  ## Notes
  - Integrates with existing GPT-4 Vision AI system
  - Uses Supabase storage for photo/document uploads
  - Supports critical/major/minor severity levels
  - Tracks permit renewals and expiration alerts
*/

-- User Permits Table
CREATE TABLE IF NOT EXISTS public.user_permits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  permit_type_id UUID REFERENCES public.permit_requirements(id),
  permit_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'expiring_soon', 'expired', 'pending')) DEFAULT 'pending',
  issue_date DATE,
  expiration_date DATE,
  renewal_cost INTEGER,
  document_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Compliance Scans Table
CREATE TABLE IF NOT EXISTS public.compliance_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scan_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  photo_urls TEXT[],
  overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
  pass_fail_status TEXT,
  violations_found INTEGER DEFAULT 0,
  critical_issues INTEGER DEFAULT 0,
  major_issues INTEGER DEFAULT 0,
  minor_issues INTEGER DEFAULT 0,
  ai_analysis_raw JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Scan Violations Table
CREATE TABLE IF NOT EXISTS public.scan_violations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES public.compliance_scans(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('critical', 'major', 'minor')),
  description TEXT NOT NULL,
  remediation TEXT,
  regulation_code TEXT,
  photo_reference TEXT,
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Compliance Checklists Table
CREATE TABLE IF NOT EXISTS public.compliance_checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  checklist_type TEXT NOT NULL CHECK (checklist_type IN ('daily', 'weekly', 'monthly')),
  task_name TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_permits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scan_violations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_checklists ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_permits
CREATE POLICY "Users can view their own permits"
  ON public.user_permits FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own permits"
  ON public.user_permits FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own permits"
  ON public.user_permits FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own permits"
  ON public.user_permits FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for compliance_scans
CREATE POLICY "Users can view their own scans"
  ON public.compliance_scans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own scans"
  ON public.compliance_scans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scans"
  ON public.compliance_scans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scans"
  ON public.compliance_scans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for scan_violations
CREATE POLICY "Users can view violations from their scans"
  ON public.scan_violations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.compliance_scans 
      WHERE compliance_scans.id = scan_violations.scan_id 
      AND compliance_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert violations to their scans"
  ON public.scan_violations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.compliance_scans 
      WHERE compliance_scans.id = scan_violations.scan_id 
      AND compliance_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update violations in their scans"
  ON public.scan_violations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.compliance_scans 
      WHERE compliance_scans.id = scan_violations.scan_id 
      AND compliance_scans.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.compliance_scans 
      WHERE compliance_scans.id = scan_violations.scan_id 
      AND compliance_scans.user_id = auth.uid()
    )
  );

-- RLS Policies for compliance_checklists
CREATE POLICY "Users can view their own checklists"
  ON public.compliance_checklists FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own checklists"
  ON public.compliance_checklists FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own checklists"
  ON public.compliance_checklists FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own checklists"
  ON public.compliance_checklists FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_user_permits_user_id 
  ON public.user_permits(user_id);

CREATE INDEX IF NOT EXISTS idx_user_permits_expiration 
  ON public.user_permits(expiration_date) 
  WHERE status IN ('active', 'expiring_soon');

CREATE INDEX IF NOT EXISTS idx_user_permits_status 
  ON public.user_permits(user_id, status);

CREATE INDEX IF NOT EXISTS idx_compliance_scans_user_id 
  ON public.compliance_scans(user_id);

CREATE INDEX IF NOT EXISTS idx_compliance_scans_date 
  ON public.compliance_scans(user_id, scan_date DESC);

CREATE INDEX IF NOT EXISTS idx_scan_violations_scan_id 
  ON public.scan_violations(scan_id);

CREATE INDEX IF NOT EXISTS idx_scan_violations_severity 
  ON public.scan_violations(scan_id, severity);

CREATE INDEX IF NOT EXISTS idx_scan_violations_resolved 
  ON public.scan_violations(scan_id, resolved);

CREATE INDEX IF NOT EXISTS idx_compliance_checklists_user_id 
  ON public.compliance_checklists(user_id);

CREATE INDEX IF NOT EXISTS idx_compliance_checklists_due_date 
  ON public.compliance_checklists(user_id, due_date) 
  WHERE completed = FALSE;

-- Function to update permit status based on expiration
CREATE OR REPLACE FUNCTION public.update_permit_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.expiration_date IS NOT NULL THEN
    IF NEW.expiration_date < CURRENT_DATE THEN
      NEW.status := 'expired';
    ELSIF NEW.expiration_date <= CURRENT_DATE + INTERVAL '30 days' THEN
      NEW.status := 'expiring_soon';
    ELSIF NEW.status = 'pending' THEN
      NEW.status := 'active';
    END IF;
  END IF;
  
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-update permit status
DROP TRIGGER IF EXISTS update_permit_status_trigger ON public.user_permits;
CREATE TRIGGER update_permit_status_trigger
  BEFORE INSERT OR UPDATE ON public.user_permits
  FOR EACH ROW
  EXECUTE FUNCTION public.update_permit_status();

-- Seed default compliance checklist templates
INSERT INTO public.compliance_checklists (user_id, checklist_type, task_name, due_date)
SELECT 
  auth.uid(),
  'daily',
  task,
  CURRENT_DATE
FROM (
  VALUES 
    ('Check fire extinguisher pressure'),
    ('Verify handwashing station supplies'),
    ('Test water temperature (hot & cold)'),
    ('Check food storage temperatures'),
    ('Inspect propane tank security'),
    ('Clean and sanitize all surfaces')
) AS t(task)
WHERE auth.uid() IS NOT NULL
ON CONFLICT DO NOTHING;

-- Analyze for query planner
ANALYZE public.user_permits;
ANALYZE public.compliance_scans;
ANALYZE public.scan_violations;
ANALYZE public.compliance_checklists;