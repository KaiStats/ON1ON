/*
  # Add Email Tracking Fields

  1. Changes
    - Add `email_sent` boolean column (default false)
    - Add `email_sent_at` timestamp column
    - Add index on email_sent_at for analytics

  2. Notes
    - Tracks when users email reports to themselves
    - Helps measure engagement and conversion
*/

-- Add email tracking columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'email_sent'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN email_sent boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'email_sent_at'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN email_sent_at timestamptz;
  END IF;
END $$;

-- Add index for analytics queries
CREATE INDEX IF NOT EXISTS idx_revenue_scans_email_sent_at ON revenue_scans(email_sent_at) WHERE email_sent = true;
