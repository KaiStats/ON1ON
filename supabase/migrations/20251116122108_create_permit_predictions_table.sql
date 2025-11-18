/*
  # Create permit_predictions table

  1. New Tables
    - `permit_predictions`
      - `id` (uuid, primary key) - Unique prediction ID
      - `user_id` (uuid, foreign key) - References auth.users
      - `prediction_id` (text, unique) - Human-readable prediction identifier
      - `answers` (jsonb) - All 8 question answers
      - `approval_score` (integer) - Calculated score (0-100)
      - `status` (text) - Status: strong, decent, or weak
      - `status_message` (text) - Human-readable status
      - `color` (text) - UI color: green, yellow, or red
      - `confidence` (integer) - Confidence level (60-85)
      - `feedback` (jsonb) - Array of feedback items
      - `recommendations` (jsonb) - Array of recommendations
      - `quick_fixes` (jsonb) - Top 3 quick fixes
      - `estimated_time_to_ready` (text) - Time estimate like "1-2 weeks"
      - `created_at` (timestamptz) - When prediction was created
      - `updated_at` (timestamptz) - When prediction was last updated

  2. Security
    - Enable RLS on `permit_predictions` table
    - Add policy for authenticated users to insert their own predictions
    - Add policy for authenticated users to read their own predictions
    - Add policy for authenticated users to update their own predictions

  3. Indexes
    - Index on user_id for fast user queries
    - Index on prediction_id for fast lookup
    - Index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS permit_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prediction_id text UNIQUE NOT NULL,
  answers jsonb NOT NULL,
  approval_score integer NOT NULL CHECK (approval_score >= 0 AND approval_score <= 100),
  status text NOT NULL CHECK (status IN ('strong', 'decent', 'weak')),
  status_message text NOT NULL DEFAULT '',
  color text NOT NULL CHECK (color IN ('green', 'yellow', 'red')),
  confidence integer NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  feedback jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommendations jsonb NOT NULL DEFAULT '[]'::jsonb,
  quick_fixes jsonb NOT NULL DEFAULT '[]'::jsonb,
  estimated_time_to_ready text NOT NULL DEFAULT 'Ready now',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS permit_predictions_user_id_idx ON permit_predictions(user_id);
CREATE INDEX IF NOT EXISTS permit_predictions_prediction_id_idx ON permit_predictions(prediction_id);
CREATE INDEX IF NOT EXISTS permit_predictions_created_at_idx ON permit_predictions(created_at DESC);

-- Enable RLS
ALTER TABLE permit_predictions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can insert their own predictions
CREATE POLICY "Users can create own predictions"
  ON permit_predictions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can read their own predictions
CREATE POLICY "Users can view own predictions"
  ON permit_predictions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can update their own predictions
CREATE POLICY "Users can update own predictions"
  ON permit_predictions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_permit_predictions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_permit_predictions_updated_at_trigger ON permit_predictions;
CREATE TRIGGER update_permit_predictions_updated_at_trigger
  BEFORE UPDATE ON permit_predictions
  FOR EACH ROW
  EXECUTE FUNCTION update_permit_predictions_updated_at();
