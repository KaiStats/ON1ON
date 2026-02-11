/*
  # Fix User Profile Creation & Revenue Scan Functions
  
  1. Functions Updated
    - `handle_new_user()`: Improved user profile creation on auth signup
    - `create_revenue_scan()`: Create revenue scan records
    - `update_scan_results()`: Update scan analysis results
  
  2. Triggers Updated
    - `on_auth_user_created`: Recreated to call fixed function
  
  3. RLS Policies Updated
    - Profile insert policies for authenticated and service role users
    - Enables proper permission handling for user data
  
  4. Security
    - All functions use SECURITY DEFINER for trusted operations
    - Proper error handling with EXCEPTION blocks
    - Service role can create profiles during signup flow
*/

DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (
    id,
    email,
    created_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Failed to create user profile: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
CREATE POLICY "Users can insert own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Service role can insert profiles" ON user_profiles;
CREATE POLICY "Service role can insert profiles"
  ON user_profiles
  FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE OR REPLACE FUNCTION create_revenue_scan(
  p_user_id UUID,
  p_menu_url TEXT,
  p_interior_url TEXT,
  p_exterior_url TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_scan_id UUID;
BEGIN
  INSERT INTO revenue_scans (
    user_id,
    menu_photo_url,
    interior_photo_url,
    exterior_photo_url,
    scan_status
  ) VALUES (
    p_user_id,
    p_menu_url,
    p_interior_url,
    p_exterior_url,
    'processing'
  )
  RETURNING id INTO new_scan_id;
  
  RETURN new_scan_id;
END;
$$;

CREATE OR REPLACE FUNCTION update_scan_results(
  p_scan_id UUID,
  p_ai_analysis JSONB,
  p_scan_results JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE revenue_scans
  SET
    ai_analysis = p_ai_analysis,
    scan_results = p_scan_results,
    scan_status = 'completed'
  WHERE id = p_scan_id;
END;
$$;
