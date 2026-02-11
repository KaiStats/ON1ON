/*
  # Fix Missing INSERT Policies for S.I. Monitoring Tables
  
  1. Changes
    - Add INSERT policies for si_alerts table
    - Add INSERT policies for si_opportunities table  
    - Add INSERT policies for si_predictions table
    - Add INSERT policies for si_monitoring_data table
    - Add INSERT policies for si_data_sources table
    
  2. Security
    - si_alerts: Only authenticated users can insert their own alerts
    - si_opportunities: Only authenticated users can insert their own opportunities
    - si_predictions: Only authenticated users can insert their own predictions
    - si_monitoring_data: Only authenticated users can insert data
    - si_data_sources: Only authenticated users can insert data sources
    
  3. Notes
    - These INSERT policies are critical for the S.I. monitoring system to function
    - Without them, edge functions cannot create alerts and opportunities
*/

-- Add INSERT policy for si_alerts
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'si_alerts' 
    AND policyname = 'Users can insert own alerts'
  ) THEN
    CREATE POLICY "Users can insert own alerts"
      ON si_alerts
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Add INSERT policy for si_opportunities
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'si_opportunities' 
    AND policyname = 'Users can insert own opportunities'
  ) THEN
    CREATE POLICY "Users can insert own opportunities"
      ON si_opportunities
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Add INSERT policy for si_predictions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'si_predictions' 
    AND policyname = 'Users can insert own predictions'
  ) THEN
    CREATE POLICY "Users can insert own predictions"
      ON si_predictions
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Add INSERT policy for si_monitoring_data
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'si_monitoring_data' 
    AND policyname = 'Authenticated users can insert monitoring data'
  ) THEN
    CREATE POLICY "Authenticated users can insert monitoring data"
      ON si_monitoring_data
      FOR INSERT
      TO authenticated
      WITH CHECK (true);
  END IF;
END $$;

-- Add INSERT policy for si_data_sources
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'si_data_sources' 
    AND policyname = 'Authenticated users can insert data sources'
  ) THEN
    CREATE POLICY "Authenticated users can insert data sources"
      ON si_data_sources
      FOR INSERT
      TO authenticated
      WITH CHECK (true);
  END IF;
END $$;
