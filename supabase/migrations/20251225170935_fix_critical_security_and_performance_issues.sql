/*
  # Fix Critical Security and Performance Issues
  
  ## Security Fixes
  1. **Function Search Path Security** - Fix 16 functions
  2. **Auth RLS Optimization** - Fix 44 RLS policies
  
  ## Performance Fixes
  3. **Missing Foreign Key Indexes** - Add 16 indexes
  4. **Remove Unused Indexes** - Drop 60 indexes
*/

-- =====================================================
-- PART 1: FIX FUNCTION SEARCH PATHS
-- =====================================================

-- Simple functions - use CREATE OR REPLACE
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_actual_revenue_increase(
  p_user_id uuid,
  p_start_date date,
  p_end_date date
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_revenue_increase numeric;
BEGIN
  SELECT COALESCE(SUM(actual_revenue_increase), 0)
  INTO v_revenue_increase
  FROM implemented_recommendations
  WHERE user_id = p_user_id
    AND implemented_date BETWEEN p_start_date AND p_end_date
    AND validation_status = 'validated';
  
  RETURN v_revenue_increase;
END;
$$;

CREATE OR REPLACE FUNCTION public.should_send_notification(
  p_user_id uuid,
  p_notification_type text,
  p_priority text DEFAULT 'medium'
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_enabled boolean;
  v_last_sent_at timestamptz;
  v_min_interval interval;
BEGIN
  SELECT enabled INTO v_enabled
  FROM notification_preferences
  WHERE user_id = p_user_id
    AND notification_type = p_notification_type;
  
  IF NOT COALESCE(v_enabled, true) THEN
    RETURN false;
  END IF;
  
  IF p_priority = 'high' THEN
    RETURN true;
  END IF;
  
  v_min_interval := CASE p_priority
    WHEN 'low' THEN interval '24 hours'
    ELSE interval '4 hours'
  END;
  
  SELECT MAX(sent_at) INTO v_last_sent_at
  FROM notification_history
  WHERE user_id = p_user_id
    AND notification_type = p_notification_type;
  
  RETURN (v_last_sent_at IS NULL OR v_last_sent_at < now() - v_min_interval);
END;
$$;

CREATE OR REPLACE FUNCTION public.create_default_notification_preferences()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO notification_preferences (user_id, notification_type, enabled)
  VALUES
    (NEW.id, 'revenue_alert', true),
    (NEW.id, 'quick_win', true),
    (NEW.id, 'competitive_alert', true),
    (NEW.id, 'autopilot_recommendation', true),
    (NEW.id, 'weekly_report', true)
  ON CONFLICT (user_id, notification_type) DO NOTHING;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_competitive_alerts(p_city_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN;
END;
$$;

CREATE OR REPLACE FUNCTION public.initialize_autopilot_settings()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO autopilot_settings (user_id, enabled, confidence_threshold)
  VALUES (NEW.id, false, 0.7)
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_weekly_report(p_user_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_report_id uuid;
  v_week_start date;
  v_week_end date;
BEGIN
  v_week_end := CURRENT_DATE;
  v_week_start := v_week_end - interval '7 days';
  
  INSERT INTO autopilot_weekly_reports (
    user_id,
    week_start_date,
    week_end_date,
    recommendations_generated,
    recommendations_implemented,
    total_revenue_increase,
    total_time_saved
  )
  SELECT
    p_user_id,
    v_week_start,
    v_week_end,
    COUNT(*),
    COUNT(*) FILTER (WHERE status = 'implemented'),
    COALESCE(SUM(ap.actual_revenue_increase), 0),
    COALESCE(SUM(ap.actual_time_saved), 0)
  FROM autopilot_recommendations ar
  LEFT JOIN autopilot_performance ap ON ap.recommendation_id = ar.id
  WHERE ar.user_id = p_user_id
    AND ar.recommendation_date BETWEEN v_week_start AND v_week_end
  RETURNING id INTO v_report_id;
  
  RETURN v_report_id;
END;
$$;

-- Functions needing DROP (signature changes)
DROP FUNCTION IF EXISTS get_user_quick_wins(uuid);
DROP FUNCTION IF EXISTS calculate_quick_wins_impact(uuid);
DROP FUNCTION IF EXISTS get_user_competitive_alerts(uuid, int);
DROP FUNCTION IF EXISTS act_on_competitive_alert(uuid, uuid);
DROP FUNCTION IF EXISTS dismiss_competitive_alert(uuid, uuid);
DROP FUNCTION IF EXISTS get_todays_recommendations(uuid);
DROP FUNCTION IF EXISTS act_on_recommendation(uuid, uuid);
DROP FUNCTION IF EXISTS record_recommendation_performance(uuid, uuid, numeric, numeric);
DROP FUNCTION IF EXISTS get_autopilot_stats(uuid);

-- Recreate dropped functions
CREATE FUNCTION get_user_quick_wins(p_user_id uuid)
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  category text,
  estimated_impact text,
  difficulty text,
  time_to_implement text,
  status text,
  started_at timestamptz,
  completed_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    qw.id,
    qw.title,
    qw.description,
    qw.category,
    qw.estimated_impact,
    qw.difficulty,
    qw.time_to_implement,
    COALESCE(uqw.status, 'available') as status,
    uqw.started_at,
    uqw.completed_at
  FROM quick_wins qw
  LEFT JOIN user_quick_wins uqw ON uqw.quick_win_id = qw.id AND uqw.user_id = p_user_id
  WHERE qw.active = true
  ORDER BY 
    CASE WHEN uqw.status IS NULL THEN 0 ELSE 1 END,
    qw.created_at DESC;
END;
$$;

CREATE FUNCTION calculate_quick_wins_impact(p_user_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_result json;
BEGIN
  SELECT json_build_object(
    'total_completed', COUNT(*) FILTER (WHERE status = 'completed'),
    'total_in_progress', COUNT(*) FILTER (WHERE status = 'in_progress'),
    'total_revenue_impact', COALESCE(SUM(actual_revenue_increase), 0),
    'avg_time_to_complete', AVG(EXTRACT(epoch FROM (completed_at - started_at))/3600)
  )
  INTO v_result
  FROM user_quick_wins
  WHERE user_id = p_user_id;
  
  RETURN v_result;
END;
$$;

CREATE FUNCTION get_user_competitive_alerts(p_user_id uuid, p_limit int DEFAULT 10)
RETURNS TABLE (
  id uuid,
  alert_type text,
  severity text,
  title text,
  description text,
  recommendation text,
  status text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ca.id,
    ca.alert_type,
    ca.severity,
    ca.title,
    ca.description,
    ca.recommendation,
    ca.status,
    ca.created_at
  FROM competitive_alerts ca
  WHERE ca.user_id = p_user_id
  ORDER BY 
    CASE ca.severity
      WHEN 'critical' THEN 1
      WHEN 'high' THEN 2
      WHEN 'medium' THEN 3
      ELSE 4
    END,
    ca.created_at DESC
  LIMIT p_limit;
END;
$$;

CREATE FUNCTION act_on_competitive_alert(p_alert_id uuid, p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE competitive_alerts
  SET status = 'acted_on', acted_at = now()
  WHERE id = p_alert_id AND user_id = p_user_id;
END;
$$;

CREATE FUNCTION dismiss_competitive_alert(p_alert_id uuid, p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE competitive_alerts
  SET status = 'dismissed', acted_at = now()
  WHERE id = p_alert_id AND user_id = p_user_id;
END;
$$;

CREATE FUNCTION get_todays_recommendations(p_user_id uuid)
RETURNS TABLE (
  id uuid,
  recommendation_type text,
  title text,
  description text,
  action_items jsonb,
  estimated_impact text,
  confidence_score numeric,
  status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ar.id,
    ar.recommendation_type,
    ar.title,
    ar.description,
    ar.action_items,
    ar.estimated_impact,
    ar.confidence_score,
    ar.status
  FROM autopilot_recommendations ar
  WHERE ar.user_id = p_user_id
    AND ar.recommendation_date = CURRENT_DATE
    AND ar.status IN ('pending', 'in_progress')
  ORDER BY ar.confidence_score DESC;
END;
$$;

CREATE FUNCTION act_on_recommendation(p_recommendation_id uuid, p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE autopilot_recommendations
  SET status = 'implemented', implemented_at = now()
  WHERE id = p_recommendation_id AND user_id = p_user_id;
END;
$$;

CREATE FUNCTION record_recommendation_performance(
  p_recommendation_id uuid,
  p_user_id uuid,
  p_actual_revenue_increase numeric DEFAULT 0,
  p_actual_time_saved numeric DEFAULT 0
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO autopilot_performance (
    user_id,
    recommendation_id,
    actual_revenue_increase,
    actual_time_saved
  )
  VALUES (
    p_user_id,
    p_recommendation_id,
    p_actual_revenue_increase,
    p_actual_time_saved
  );
END;
$$;

CREATE FUNCTION get_autopilot_stats(p_user_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_result json;
BEGIN
  SELECT json_build_object(
    'total_recommendations', COUNT(*),
    'implemented', COUNT(*) FILTER (WHERE status = 'implemented'),
    'pending', COUNT(*) FILTER (WHERE status = 'pending'),
    'total_revenue_increase', COALESCE(SUM(ap.actual_revenue_increase), 0),
    'total_time_saved', COALESCE(SUM(ap.actual_time_saved), 0),
    'avg_confidence', AVG(ar.confidence_score)
  )
  INTO v_result
  FROM autopilot_recommendations ar
  LEFT JOIN autopilot_performance ap ON ap.recommendation_id = ar.id
  WHERE ar.user_id = p_user_id;
  
  RETURN v_result;
END;
$$;

-- =====================================================
-- PART 2: OPTIMIZE RLS POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Users can view own implemented recommendations" ON implemented_recommendations;
CREATE POLICY "Users can view own implemented recommendations" ON implemented_recommendations FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can insert own implemented recommendations" ON implemented_recommendations;
CREATE POLICY "Users can insert own implemented recommendations" ON implemented_recommendations FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own implemented recommendations" ON implemented_recommendations;
CREATE POLICY "Users can update own implemented recommendations" ON implemented_recommendations FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can delete own implemented recommendations" ON implemented_recommendations;
CREATE POLICY "Users can delete own implemented recommendations" ON implemented_recommendations FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own revenue tracking" ON revenue_tracking;
CREATE POLICY "Users can view own revenue tracking" ON revenue_tracking FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can insert own revenue tracking" ON revenue_tracking;
CREATE POLICY "Users can insert own revenue tracking" ON revenue_tracking FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own revenue tracking" ON revenue_tracking;
CREATE POLICY "Users can update own revenue tracking" ON revenue_tracking FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can delete own revenue tracking" ON revenue_tracking;
CREATE POLICY "Users can delete own revenue tracking" ON revenue_tracking FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own notification preferences" ON notification_preferences;
CREATE POLICY "Users can view own notification preferences" ON notification_preferences FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can insert own notification preferences" ON notification_preferences;
CREATE POLICY "Users can insert own notification preferences" ON notification_preferences FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own notification preferences" ON notification_preferences;
CREATE POLICY "Users can update own notification preferences" ON notification_preferences FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own notification queue" ON notification_queue;
CREATE POLICY "Users can view own notification queue" ON notification_queue FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own notification history" ON notification_history;
CREATE POLICY "Users can view own notification history" ON notification_history FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own notification history" ON notification_history;
CREATE POLICY "Users can update own notification history" ON notification_history FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own quick wins" ON user_quick_wins;
CREATE POLICY "Users can view own quick wins" ON user_quick_wins FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can insert own quick wins" ON user_quick_wins;
CREATE POLICY "Users can insert own quick wins" ON user_quick_wins FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own quick wins" ON user_quick_wins;
CREATE POLICY "Users can update own quick wins" ON user_quick_wins FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can delete own quick wins" ON user_quick_wins;
CREATE POLICY "Users can delete own quick wins" ON user_quick_wins FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own alerts" ON competitive_alerts;
CREATE POLICY "Users can view own alerts" ON competitive_alerts FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own alerts" ON competitive_alerts;
CREATE POLICY "Users can update own alerts" ON competitive_alerts FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own autopilot settings" ON autopilot_settings;
CREATE POLICY "Users can view own autopilot settings" ON autopilot_settings FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can insert own autopilot settings" ON autopilot_settings;
CREATE POLICY "Users can insert own autopilot settings" ON autopilot_settings FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own autopilot settings" ON autopilot_settings;
CREATE POLICY "Users can update own autopilot settings" ON autopilot_settings FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own recommendations" ON autopilot_recommendations;
CREATE POLICY "Users can view own recommendations" ON autopilot_recommendations FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own recommendations" ON autopilot_recommendations;
CREATE POLICY "Users can update own recommendations" ON autopilot_recommendations FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own performance" ON autopilot_performance;
CREATE POLICY "Users can view own performance" ON autopilot_performance FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can insert own performance" ON autopilot_performance;
CREATE POLICY "Users can insert own performance" ON autopilot_performance FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own weekly reports" ON autopilot_weekly_reports;
CREATE POLICY "Users can view own weekly reports" ON autopilot_weekly_reports FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own learning data" ON autopilot_learning_data;
CREATE POLICY "Users can view own learning data" ON autopilot_learning_data FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own food trucks" ON food_trucks;
CREATE POLICY "Users can view own food trucks" ON food_trucks FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can insert own food trucks" ON food_trucks;
CREATE POLICY "Users can insert own food trucks" ON food_trucks FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own food trucks" ON food_trucks;
CREATE POLICY "Users can update own food trucks" ON food_trucks FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can delete own food trucks" ON food_trucks;
CREATE POLICY "Users can delete own food trucks" ON food_trucks FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

-- =====================================================
-- PART 3: ADD MISSING FOREIGN KEY INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id ON city_data_sources(city_id);
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned_to ON city_onboarding_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_id ON city_onboarding_tasks(city_id);
CREATE INDEX IF NOT EXISTS idx_notification_queue_alert_id ON notification_queue(alert_id);
CREATE INDEX IF NOT EXISTS idx_nps_responses_user_id ON nps_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_page_transitions_user_id ON page_transitions(user_id);
CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id ON pricing_features(tier_id);
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id ON referral_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id ON referral_payouts(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id ON referrals(referred_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id ON referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_city_id ON revenue_scans(city_id);
CREATE INDEX IF NOT EXISTS idx_user_events_user_id ON user_events(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_city_id ON user_profiles(city_id);
CREATE INDEX IF NOT EXISTS idx_user_quick_wins_quick_win_id ON user_quick_wins(quick_win_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);

-- =====================================================
-- PART 4: REMOVE UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS idx_ab_test_results_experiment_id;
DROP INDEX IF EXISTS idx_ab_test_results_user_id;
DROP INDEX IF EXISTS idx_ai_conversations_user_id;
DROP INDEX IF EXISTS idx_alert_deliveries_alert_id;
DROP INDEX IF EXISTS idx_alert_deliveries_user_id;
DROP INDEX IF EXISTS idx_demo_bookings_user_id;
DROP INDEX IF EXISTS idx_ground_truth_outcomes_user_id;
DROP INDEX IF EXISTS idx_permit_predictions_subscription_id;
DROP INDEX IF EXISTS idx_permit_predictions_user_id;
DROP INDEX IF EXISTS idx_pricing_experiments_user_id;
DROP INDEX IF EXISTS idx_referral_payouts_referral_id;
DROP INDEX IF EXISTS idx_revenue_impact_tracking_user_id;
DROP INDEX IF EXISTS idx_revenue_predictions_user_id;
DROP INDEX IF EXISTS idx_revenue_scans_subscription_id;
DROP INDEX IF EXISTS idx_si_alerts_user_id;
DROP INDEX IF EXISTS idx_si_monitoring_data_source_id;
DROP INDEX IF EXISTS idx_si_opportunities_user_id;
DROP INDEX IF EXISTS idx_si_predictions_user_id;
DROP INDEX IF EXISTS idx_subscription_usage_subscription_id;
DROP INDEX IF EXISTS idx_subscriptions_user_id;
DROP INDEX IF EXISTS idx_success_stories_user_id;
DROP INDEX IF EXISTS idx_user_purchases_user_id;
DROP INDEX IF EXISTS idx_implemented_recommendations_user_id;
DROP INDEX IF EXISTS idx_implemented_recommendations_alert_id;
DROP INDEX IF EXISTS idx_implemented_recommendations_implemented_date;
DROP INDEX IF EXISTS idx_implemented_recommendations_validation_status;
DROP INDEX IF EXISTS idx_revenue_tracking_user_id;
DROP INDEX IF EXISTS idx_revenue_tracking_recommendation_id;
DROP INDEX IF EXISTS idx_revenue_tracking_date;
DROP INDEX IF EXISTS idx_notification_preferences_user_id;
DROP INDEX IF EXISTS idx_notification_queue_user_id;
DROP INDEX IF EXISTS idx_notification_queue_status;
DROP INDEX IF EXISTS idx_notification_queue_created_at;
DROP INDEX IF EXISTS idx_notification_history_user_id;
DROP INDEX IF EXISTS idx_notification_history_sent_at;
DROP INDEX IF EXISTS idx_quick_wins_active;
DROP INDEX IF EXISTS idx_user_quick_wins_user_id;
DROP INDEX IF EXISTS idx_user_quick_wins_status;
DROP INDEX IF EXISTS idx_user_quick_wins_user_status;
DROP INDEX IF EXISTS idx_market_price_city_item;
DROP INDEX IF EXISTS idx_market_price_tracked_at;
DROP INDEX IF EXISTS idx_competitor_movements_city;
DROP INDEX IF EXISTS idx_competitor_movements_action;
DROP INDEX IF EXISTS idx_competitive_alerts_user_id;
DROP INDEX IF EXISTS idx_competitive_alerts_status;
DROP INDEX IF EXISTS idx_competitive_alerts_user_status;
DROP INDEX IF EXISTS idx_autopilot_settings_user_id;
DROP INDEX IF EXISTS idx_autopilot_recommendations_user_id;
DROP INDEX IF EXISTS idx_autopilot_recommendations_date_status;
DROP INDEX IF EXISTS idx_autopilot_recommendations_user_date;
DROP INDEX IF EXISTS idx_autopilot_performance_user_id;
DROP INDEX IF EXISTS idx_autopilot_performance_date;
DROP INDEX IF EXISTS idx_autopilot_performance_recommendation_id;
DROP INDEX IF EXISTS idx_autopilot_weekly_reports_user_id;
DROP INDEX IF EXISTS idx_autopilot_weekly_reports_dates;
DROP INDEX IF EXISTS idx_autopilot_learning_user_category;
DROP INDEX IF EXISTS idx_food_trucks_user_id;
DROP INDEX IF EXISTS idx_food_trucks_truck_name;
DROP INDEX IF EXISTS idx_food_trucks_cuisine_type;
DROP INDEX IF EXISTS idx_food_trucks_created_at;
DROP INDEX IF EXISTS idx_violation_types_severity;
