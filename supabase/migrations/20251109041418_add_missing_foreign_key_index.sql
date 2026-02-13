/*
  # Add Missing Foreign Key Index

  ## Overview
  This migration adds a missing index on the foreign key column to optimize query performance.

  ## Changes Made

  ### 1. Add Index on Foreign Key
  - **Table:** revenue_scans
  - **Column:** user_id
  - **Purpose:** Optimize foreign key lookups and JOIN operations
  
  The previous migration removed this index thinking it was unused, but foreign key
  columns should always be indexed for optimal query performance, especially for:
  - JOIN operations between revenue_scans and user_profiles
  - Cascading delete operations
  - Foreign key constraint validation

  ## Performance Impact
  This index will significantly improve:
  - Queries that filter revenue_scans by user_id
  - JOINs between revenue_scans and user_profiles tables
  - DELETE operations on user_profiles (cascading to revenue_scans)
*/

-- Add index on foreign key column for optimal performance
CREATE INDEX IF NOT EXISTS idx_revenue_scans_user_id ON revenue_scans(user_id);
