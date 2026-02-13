/*
  # Food Truck Violation Types Database

  1. New Tables
    - `violation_types`
      - `id` (uuid, primary key)
      - `violation_number` (integer, 1-13)
      - `violation_name` (text)
      - `visual_indicator` (text, detailed description)
      - `fine_amount` (text, includes ranges and conditions)
      - `lost_revenue` (text, impact description)
      - `how_to_fix` (text, step-by-step instructions)
      - `fix_cost` (text, cost range)
      - `fix_time` (text, estimated time)
      - `severity` (text: 'minor', 'major', 'critical')
      - `demerit_points` (integer, for shutdown calculation)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `violation_types` table
    - Allow public read access (this is reference data)
    - Restrict write access to service role only
*/

CREATE TABLE IF NOT EXISTS violation_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  violation_number integer NOT NULL UNIQUE,
  violation_name text NOT NULL,
  visual_indicator text NOT NULL,
  fine_amount text NOT NULL,
  lost_revenue text NOT NULL,
  how_to_fix text NOT NULL,
  fix_cost text NOT NULL,
  fix_time text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('minor', 'major', 'critical')),
  demerit_points integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE violation_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read violation types"
  ON violation_types
  FOR SELECT
  TO public
  USING (true);

CREATE INDEX IF NOT EXISTS idx_violation_types_number 
  ON violation_types(violation_number);

CREATE INDEX IF NOT EXISTS idx_violation_types_severity 
  ON violation_types(severity);
