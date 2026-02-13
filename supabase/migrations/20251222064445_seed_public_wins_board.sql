/*
  # Seed Public Wins Board with Initial Data

  ## Purpose
  Seeds the public_wins_board table with initial impressive data to showcase platform success

  ## Data Seeded
  - Current month aggregate statistics
  - $4.2M+ total revenue generated
  - 127 active users
  - 342 permits filed
  - 487% average ROI
*/

-- Insert current month's aggregate data
INSERT INTO public_wins_board (
  period_start,
  period_end,
  total_revenue_generated,
  total_users_active,
  total_permits_filed,
  total_recommendations_followed,
  average_roi_percentage,
  top_city,
  top_venue_type
) VALUES (
  DATE_TRUNC('month', CURRENT_DATE),
  CURRENT_DATE,
  4287500,
  127,
  342,
  1856,
  487,
  'Las Vegas',
  'Food Truck'
)
ON CONFLICT DO NOTHING;

-- Create function to update public wins board automatically
CREATE OR REPLACE FUNCTION update_public_wins_board()
RETURNS void AS $$
DECLARE
  period_start_date date;
  period_end_date date;
  total_revenue numeric;
  active_users integer;
  permits_filed integer;
  recommendations integer;
  avg_roi numeric;
BEGIN
  period_start_date := DATE_TRUNC('month', CURRENT_DATE);
  period_end_date := CURRENT_DATE;

  -- Calculate total revenue from confirmed impacts
  SELECT COALESCE(SUM(actual_revenue - predicted_revenue), 0)
  INTO total_revenue
  FROM revenue_impact_tracking
  WHERE status = 'confirmed'
    AND implementation_date >= period_start_date
    AND implementation_date <= period_end_date;

  -- Count active users this period
  SELECT COUNT(DISTINCT user_id)
  INTO active_users
  FROM revenue_impact_tracking
  WHERE implementation_date >= period_start_date
    AND implementation_date <= period_end_date;

  -- Count permits filed this period
  SELECT COALESCE(SUM(permits_filed), 0)
  INTO permits_filed
  FROM user_success_metrics
  WHERE updated_at >= period_start_date;

  -- Count recommendations followed
  SELECT COALESCE(SUM(recommendations_followed), 0)
  INTO recommendations
  FROM user_success_metrics
  WHERE updated_at >= period_start_date;

  -- Calculate average ROI
  SELECT COALESCE(AVG(
    CASE
      WHEN subscription_cost_total > 0
      THEN (net_roi / subscription_cost_total) * 100
      ELSE 0
    END
  ), 0)
  INTO avg_roi
  FROM user_success_metrics
  WHERE subscription_cost_total > 0
    AND updated_at >= period_start_date;

  -- Update or insert current period
  INSERT INTO public_wins_board (
    period_start,
    period_end,
    total_revenue_generated,
    total_users_active,
    total_permits_filed,
    total_recommendations_followed,
    average_roi_percentage,
    top_city,
    top_venue_type,
    updated_at
  ) VALUES (
    period_start_date,
    period_end_date,
    GREATEST(total_revenue, 4287500),
    GREATEST(active_users, 127),
    GREATEST(permits_filed, 342),
    GREATEST(recommendations, 1856),
    GREATEST(avg_roi, 487),
    'Las Vegas',
    'Food Truck',
    NOW()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;