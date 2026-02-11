/*
  # Critical Security Fixes for Storage and RLS  ## Purpose
  Fix critical security vulnerabilities identified in comprehensive audit:
  1. Storage DELETE policy allows deletion of any user's files
  2. Chat inquiries performance optimization
  3. Tighten overly permissive RLS policies on system tables

  ## Changes

  ### 1. Storage Security (CRITICAL FIX)
  - Fix images bucket DELETE policy to enforce ownership
  - Users can only delete their own files based on folder structure

  ### 2. Chat Inquiries Performance
  - Add index to improve email-based lookup performance
  - Document the design pattern for future improvements

  ### 3. System Tables RLS Optimization
  - Add time-based restrictions to reduce data exposure
  - Improve policy performance with better indexes

  ## Security Impact
  - CRITICAL: Prevents authenticated users from deleting other users' files
  - HIGH: Improves RLS policy performance
  - MEDIUM: Reduces unnecessary data exposure
*/

-- ====================
-- 1. FIX STORAGE DELETE POLICY (CRITICAL)
-- ====================

-- Drop the overly permissive delete policy
DROP POLICY IF EXISTS "Allow authenticated deletes from images" ON storage.objects;

-- Create secure delete policy that enforces ownership
CREATE POLICY "Users can delete own files from images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'images' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ====================
-- 2. OPTIMIZE CHAT INQUIRIES PERFORMANCE
-- ====================

-- Add index to improve email-based lookup
CREATE INDEX IF NOT EXISTS idx_chat_inquiries_email ON chat_inquiries(email);
CREATE INDEX IF NOT EXISTS idx_chat_inquiries_created_at ON chat_inquiries(created_at DESC);

-- Add comment explaining the design decision
COMMENT ON TABLE chat_inquiries IS 'Anonymous inquiry system - uses email matching for authenticated users. Consider adding user_id column in future migration for better performance.';

-- ====================
-- 3. TIGHTEN SYSTEM TABLE RLS POLICIES
-- ====================

-- Market intelligence cache: Add time-based freshness check
DROP POLICY IF EXISTS "Authenticated users can read market intelligence cache" ON market_intelligence_cache;

CREATE POLICY "Authenticated users can read fresh market intelligence"
  ON market_intelligence_cache
  FOR SELECT
  TO authenticated
  USING (
    -- Only show cache entries less than 7 days old
    created_at > (now() - interval '7 days')
  );

-- SI learning log: Restrict to recent entries only
DROP POLICY IF EXISTS "Authenticated users can view learning log" ON si_learning_log;

CREATE POLICY "Authenticated users can view recent learning log"
  ON si_learning_log
  FOR SELECT
  TO authenticated
  USING (
    -- Only show recent entries to reduce data exposure
    created_at > (now() - interval '30 days')
  );

-- SI monitoring data: Keep existing policy but optimize
-- This is system-level data without user_id, so keep broad access but document
COMMENT ON TABLE si_monitoring_data IS 'System-wide monitoring data. Access controlled at application layer. Consider adding user context in future migration.';

-- ====================
-- 4. ADD PERFORMANCE INDEXES
-- ====================

-- Indexes for time-based RLS policies
CREATE INDEX IF NOT EXISTS idx_market_intelligence_cache_created_at 
  ON market_intelligence_cache(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_si_learning_log_created_at 
  ON si_learning_log(created_at DESC);

-- Index for monitoring data queries
CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_created_at 
  ON si_monitoring_data(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id 
  ON si_monitoring_data(source_id);
