/*
  # Create Revenue Scans Table

  ## Overview
  This migration creates the table for storing revenue auditor scan data.

  ## New Tables
  
  ### `revenue_scans`
  - `id` (uuid, primary key) - Unique scan ID
  - `user_id` (uuid, foreign key) - References user_profiles.id
  - `menu_photo_url` (text) - URL to menu photo in storage
  - `interior_photo_url` (text) - URL to interior photo in storage
  - `exterior_photo_url` (text) - URL to exterior photo in storage
  - `scan_status` (text) - Status: 'pending', 'processing', 'completed', 'failed'
  - `scan_results` (jsonb) - AI scan results stored as JSON
  - `created_at` (timestamptz) - Scan creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on revenue_scans table
  - Users can only view and create their own scans
  - Only authenticated users can access data

  ## Important Notes
  1. All photo URLs reference Supabase Storage bucket 'truck-photos'
  2. scan_results stored as JSONB for flexible AI response storage
  3. scan_status tracks processing pipeline
*/

-- Create revenue_scans table
CREATE TABLE IF NOT EXISTS revenue_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  menu_photo_url text NOT NULL,
  interior_photo_url text NOT NULL,
  exterior_photo_url text NOT NULL,
  scan_status text DEFAULT 'pending' NOT NULL,
  scan_results jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE revenue_scans ENABLE ROW LEVEL SECURITY;

-- RLS Policies for revenue_scans
CREATE POLICY "Users can view own scans"
  ON revenue_scans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scans"
  ON revenue_scans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own scans"
  ON revenue_scans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_revenue_scans_user_id ON revenue_scans(user_id);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_status ON revenue_scans(scan_status);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_created_at ON revenue_scans(created_at DESC);

-- Add trigger to revenue_scans
DROP TRIGGER IF EXISTS update_revenue_scans_updated_at ON revenue_scans;
CREATE TRIGGER update_revenue_scans_updated_at
  BEFORE UPDATE ON revenue_scans
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();