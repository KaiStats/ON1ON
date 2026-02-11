/*
  # Add Operating Days Field to User Profiles

  1. Changes
    - Add `operating_days_per_month` column to `user_profiles` table
      - Type: integer
      - Default: 22 (average operating days for a food truck)
      - Constraint: Value must be between 1 and 31

  2. Notes
    - This field helps calculate daily revenue averages
    - Used by revenue analysis and AI recommendations
    - Non-nullable with sensible default value
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles'
    AND column_name = 'operating_days_per_month'
  ) THEN
    ALTER TABLE user_profiles
    ADD COLUMN operating_days_per_month integer DEFAULT 22 NOT NULL
    CHECK (operating_days_per_month >= 1 AND operating_days_per_month <= 31);
  END IF;
END $$;
