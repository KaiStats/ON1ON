/*
  # Add Onboarding Fields to User Profiles

  ## Overview
  Adds fields for photo uploads, revenue tracking, and pain points to support the onboarding flow.

  ## Changes
  
  ### Modified Tables: `user_profiles`
  Adding new columns:
  - `truck_photo_url` (text) - URL to truck exterior photo
  - `menu_photo_url` (text) - URL to menu board photo
  - `interior_photo_url` (text) - URL to truck interior photo
  - `monthly_revenue` (numeric) - Approximate monthly revenue
  - `pain_point` (text) - User's biggest business challenge

  ## Important Notes
  - All fields are optional (nullable) to support gradual onboarding
  - Photo URLs will be from Supabase Storage
  - Monthly revenue is stored as numeric for potential analytics
*/

-- Add onboarding fields to user_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'truck_photo_url'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN truck_photo_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'menu_photo_url'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN menu_photo_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'interior_photo_url'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN interior_photo_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'monthly_revenue'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN monthly_revenue numeric(10,2);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'pain_point'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN pain_point text;
  END IF;
END $$;
