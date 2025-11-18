/*
  # Add Revenue Analysis Fields to revenue_scans

  1. Changes
    - Add `status` column (pending, completed, failed)
    - Add `leaks` column (JSONB array of leak objects)
    - Add `total_annual_loss` column (numeric)
    - Add `efficiency_score` column (integer 0-100)
    - Add `completed_at` column (timestamp)
    - Add `error_message` column (text, nullable)
    - Add index on user_id for faster queries
    - Add index on status for filtering

  2. Notes
    - Keeps existing scan_status and scan_results for backward compatibility
    - New columns are nullable to support existing records
*/

-- Add new columns for revenue analysis
DO $$
BEGIN
  -- Add status column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'status'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN status text DEFAULT 'pending';
  END IF;

  -- Add leaks column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'leaks'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN leaks jsonb;
  END IF;

  -- Add total_annual_loss column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'total_annual_loss'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN total_annual_loss numeric;
  END IF;

  -- Add efficiency_score column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'efficiency_score'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN efficiency_score integer;
  END IF;

  -- Add completed_at column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'completed_at'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN completed_at timestamptz;
  END IF;

  -- Add error_message column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'error_message'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN error_message text;
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_revenue_scans_user_id ON revenue_scans(user_id);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_status ON revenue_scans(status);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_created_at ON revenue_scans(created_at DESC);

-- Add check constraint for efficiency_score
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'efficiency_score_range'
  ) THEN
    ALTER TABLE revenue_scans 
    ADD CONSTRAINT efficiency_score_range 
    CHECK (efficiency_score >= 0 AND efficiency_score <= 100);
  END IF;
END $$;

-- Add check constraint for status
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'valid_status'
  ) THEN
    ALTER TABLE revenue_scans 
    ADD CONSTRAINT valid_status 
    CHECK (status IN ('pending', 'completed', 'failed'));
  END IF;
END $$;
