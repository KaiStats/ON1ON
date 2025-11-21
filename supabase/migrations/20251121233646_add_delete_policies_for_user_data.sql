/*
  # Add DELETE Policies for User-Owned Data
  
  1. Changes
    - Add DELETE policies for tables where users should be able to delete their own data
    - Focus on user-facing tables: alerts, opportunities, predictions, scans, preferences
    
  2. Security
    - Users can only delete their own data (verified by user_id)
    - System tables (data_sources, monitoring_data) remain protected from user deletion
    
  3. Notes
    - DELETE policies allow users to manage their own data
    - Improves user experience and data management
*/

-- si_alerts: Users can delete own alerts
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'si_alerts' 
    AND policyname = 'Users can delete own alerts'
  ) THEN
    CREATE POLICY "Users can delete own alerts"
      ON si_alerts
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- si_opportunities: Users can delete own opportunities
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'si_opportunities' 
    AND policyname = 'Users can delete own opportunities'
  ) THEN
    CREATE POLICY "Users can delete own opportunities"
      ON si_opportunities
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- si_predictions: Users can delete own predictions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'si_predictions' 
    AND policyname = 'Users can delete own predictions'
  ) THEN
    CREATE POLICY "Users can delete own predictions"
      ON si_predictions
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- revenue_scans: Users can delete own scans
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'revenue_scans' 
    AND policyname = 'Users can delete own scans'
  ) THEN
    CREATE POLICY "Users can delete own scans"
      ON revenue_scans
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- permit_predictions: Users can delete own predictions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'permit_predictions' 
    AND policyname = 'Users can delete own permit predictions'
  ) THEN
    CREATE POLICY "Users can delete own permit predictions"
      ON permit_predictions
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- user_preferences: Users can delete own preferences
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_preferences' 
    AND policyname = 'Users can delete own preferences'
  ) THEN
    CREATE POLICY "Users can delete own preferences"
      ON user_preferences
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;
