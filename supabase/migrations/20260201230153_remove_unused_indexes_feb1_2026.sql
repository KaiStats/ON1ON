/*
  # Remove Unused Indexes
  
  1. Cleanup
    - Remove indexes that are not being used
    - Improves write performance and reduces storage
    
  2. Indexes Removed
    - idx_lender_communications_replied_to
    - idx_lender_communications_sender_id
*/

-- Remove unused indexes on lender_communications table
DROP INDEX IF EXISTS idx_lender_communications_replied_to;
DROP INDEX IF EXISTS idx_lender_communications_sender_id;
