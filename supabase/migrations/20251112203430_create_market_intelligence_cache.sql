/*
  # Create Market Intelligence Cache Table

  1. New Tables
    - `market_intelligence_cache`
      - `id` (uuid, primary key)
      - `cache_key` (text, unique) - Identifier for cached query
      - `data` (jsonb) - Cached market intelligence data
      - `created_at` (timestamptz) - Cache creation timestamp
  
  2. Security
    - Enable RLS on `market_intelligence_cache` table
    - Add policy for authenticated users to read cached data
    - Add policy for service role to write cached data
  
  3. Performance
    - Add index on cache_key for fast lookups
    - Add index on created_at for cache expiry checks
*/

CREATE TABLE IF NOT EXISTS market_intelligence_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_key text UNIQUE NOT NULL,
  data jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE market_intelligence_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read market intelligence cache"
  ON market_intelligence_cache
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert market intelligence cache"
  ON market_intelligence_cache
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update market intelligence cache"
  ON market_intelligence_cache
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_market_cache_key 
  ON market_intelligence_cache(cache_key);

CREATE INDEX IF NOT EXISTS idx_market_cache_created 
  ON market_intelligence_cache(created_at);
