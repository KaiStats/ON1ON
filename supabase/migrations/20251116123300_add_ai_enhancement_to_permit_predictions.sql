/*
  # Add AI Enhancement Fields to Permit Predictions

  1. Changes
    - Add `ai_enhanced_text` (text) - AI-generated personalized strategy
    - Add `ai_model` (text) - AI model used (e.g., 'claude-3-5-sonnet')
    - Add `ai_tokens_used` (integer) - Token count for AI generation
    - Add `ai_generated_at` (timestamptz) - When AI enhancement was created
    
  2. Notes
    - These fields are nullable since AI enhancement happens after initial prediction
    - AI enhancement may fail or be skipped, so not all predictions will have it
*/

-- Add AI enhancement fields to permit_predictions table
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'permit_predictions' AND column_name = 'ai_enhanced_text'
  ) THEN
    ALTER TABLE permit_predictions ADD COLUMN ai_enhanced_text text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'permit_predictions' AND column_name = 'ai_model'
  ) THEN
    ALTER TABLE permit_predictions ADD COLUMN ai_model text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'permit_predictions' AND column_name = 'ai_tokens_used'
  ) THEN
    ALTER TABLE permit_predictions ADD COLUMN ai_tokens_used integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'permit_predictions' AND column_name = 'ai_generated_at'
  ) THEN
    ALTER TABLE permit_predictions ADD COLUMN ai_generated_at timestamptz;
  END IF;
END $$;
