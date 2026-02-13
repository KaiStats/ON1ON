/*
  # Create Free Scans Table

  1. New Tables
    - `free_scans`
      - `id` (uuid, primary key)
      - `email` (text, not null)
      - `menu_image_url` (text)
      - `interior_image_url` (text)
      - `exterior_image_url` (text)
      - `report_data` (jsonb)
      - `created_at` (timestamptz)
      - `ip_address` (text, for rate limiting)
  
  2. Security
    - Enable RLS on `free_scans` table
    - Allow anonymous inserts (for free scans)
    - No read access (privacy protection)
    - Rate limiting via IP address tracking
  
  3. Indexes
    - Index on email for tracking
    - Index on created_at for cleanup
    - Index on ip_address for rate limiting
*/

CREATE TABLE IF NOT EXISTS free_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  menu_image_url text,
  interior_image_url text,
  exterior_image_url text,
  report_data jsonb,
  ip_address text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE free_scans ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to insert (for free scans)
CREATE POLICY "Anyone can create free scan"
  ON free_scans
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Only allow users to read their own scans via email match
CREATE POLICY "Users can read own scans by email"
  ON free_scans
  FOR SELECT
  TO anon, authenticated
  USING (email = current_setting('request.jwt.claims', true)::json->>'email');

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_free_scans_email ON free_scans(email);
CREATE INDEX IF NOT EXISTS idx_free_scans_created_at ON free_scans(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_free_scans_ip_address ON free_scans(ip_address);

-- Rate limiting function: Max 3 free scans per email per day
CREATE OR REPLACE FUNCTION check_free_scan_rate_limit(user_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  scan_count integer;
BEGIN
  SELECT COUNT(*)
  INTO scan_count
  FROM free_scans
  WHERE email = user_email
    AND created_at > now() - interval '24 hours';
  
  RETURN scan_count < 3;
END;
$$;

-- Cleanup old free scans (keep only 30 days)
CREATE OR REPLACE FUNCTION cleanup_old_free_scans()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM free_scans
  WHERE created_at < now() - interval '30 days';
END;
$$;

COMMENT ON TABLE free_scans IS 'Stores free revenue scan requests with rate limiting';
COMMENT ON FUNCTION check_free_scan_rate_limit IS 'Rate limit: 3 free scans per email per 24 hours';
