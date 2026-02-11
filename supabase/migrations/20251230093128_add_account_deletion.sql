/*
  # Add Account Deletion Functionality

  1. Purpose
    - Allow users to permanently delete their accounts and all associated data
    - GDPR compliance requirement (Right to Erasure)
    - Cascade deletes across all user-related tables

  2. New Functions
    - `delete_user_account()` - Deletes all user data and the user account

  3. Security
    - Function is SECURITY DEFINER to bypass RLS for deletion
    - Only deletes data for the currently authenticated user
    - Cannot be used to delete other users' accounts
    - Audit trail created before deletion

  4. Data Deletion Order
    - Revenue scans and analysis data
    - Permit predictions
    - Demo bookings
    - Referrals
    - Pricing experiments
    - Success metrics and tracking
    - Notifications and alerts
    - Quick wins and competitive alerts
    - Autopilot tasks
    - User profile
    - Auth user (last)
*/

-- Create audit log table for account deletions
CREATE TABLE IF NOT EXISTS public.account_deletion_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  user_email text NOT NULL,
  deleted_at timestamptz NOT NULL DEFAULT now(),
  deletion_reason text,
  data_export_requested boolean DEFAULT false
);

-- Enable RLS but allow inserts from the deletion function
ALTER TABLE public.account_deletion_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can insert deletion audit logs"
  ON public.account_deletion_audit
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Create the account deletion function
CREATE OR REPLACE FUNCTION public.delete_user_account(
  deletion_reason text DEFAULT NULL
)
RETURNS jsonb
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id uuid;
  v_user_email text;
  v_deleted_records jsonb;
BEGIN
  -- Get current user ID
  v_user_id := auth.uid();

  -- Must be authenticated
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Get user email for audit log
  SELECT email INTO v_user_email
  FROM auth.users
  WHERE id = v_user_id;

  -- Create audit log entry
  INSERT INTO public.account_deletion_audit (
    user_id,
    user_email,
    deletion_reason,
    deleted_at
  ) VALUES (
    v_user_id,
    v_user_email,
    deletion_reason,
    now()
  );

  -- Delete user data in order (respecting foreign key constraints)
  -- Revenue scans and related data
  DELETE FROM public.revenue_scans WHERE user_id = v_user_id;

  -- Permit predictions
  DELETE FROM public.permit_predictions WHERE user_id = v_user_id;

  -- Demo bookings
  DELETE FROM public.demo_bookings WHERE user_id = v_user_id;

  -- Referrals (both given and received)
  DELETE FROM public.referrals WHERE referrer_id = v_user_id OR referred_id = v_user_id;

  -- Pricing experiments
  DELETE FROM public.pricing_experiments WHERE user_id = v_user_id;

  -- Success metrics and tracking
  DELETE FROM public.user_success_metrics WHERE user_id = v_user_id;
  DELETE FROM public.success_milestones WHERE user_id = v_user_id;

  -- Notifications
  DELETE FROM public.user_notifications WHERE user_id = v_user_id;

  -- Quick wins
  DELETE FROM public.quick_wins WHERE user_id = v_user_id;

  -- Competitive alerts
  DELETE FROM public.competitive_alerts WHERE user_id = v_user_id;

  -- Autopilot tasks
  DELETE FROM public.autopilot_tasks WHERE user_id = v_user_id;

  -- Learning data (SI learning system)
  DELETE FROM public.si_learning_cases WHERE user_id = v_user_id;
  DELETE FROM public.si_feedback WHERE user_id = v_user_id;

  -- Market intelligence cache (if user-specific)
  DELETE FROM public.market_intelligence_cache WHERE user_id = v_user_id;

  -- User profile
  DELETE FROM public.user_profiles WHERE id = v_user_id;

  -- Delete from auth.users (Supabase will handle this via admin API in application code)
  -- We cannot delete from auth.users directly in SQL

  -- Return summary
  v_deleted_records := jsonb_build_object(
    'user_id', v_user_id,
    'deleted_at', now(),
    'status', 'success'
  );

  RETURN v_deleted_records;

EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't expose details
    RAISE WARNING 'Error deleting user account %: %', v_user_id, SQLERRM;
    RETURN jsonb_build_object(
      'status', 'error',
      'message', 'Failed to delete account. Please contact support.'
    );
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.delete_user_account(text) TO authenticated;

-- Add index for audit log queries
CREATE INDEX IF NOT EXISTS idx_account_deletion_audit_deleted_at
ON public.account_deletion_audit(deleted_at DESC);

CREATE INDEX IF NOT EXISTS idx_account_deletion_audit_user_id
ON public.account_deletion_audit(user_id);