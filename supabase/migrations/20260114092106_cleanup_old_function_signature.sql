/*
  # Cleanup Old Function Signature
  
  ## Overview
  Remove old function signature that doesn't have proper search_path set
  
  ## Changes
  - Drop old get_user_monthly_ai_cost(uuid) function
  - Keep only the new version with proper search_path
*/

-- Drop old function signature without search_path
DROP FUNCTION IF EXISTS public.get_user_monthly_ai_cost(uuid);

-- The correct version with search_path already exists from previous migration