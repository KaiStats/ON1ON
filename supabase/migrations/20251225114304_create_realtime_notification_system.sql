/*
  # Real-Time Notification System

  1. New Tables
    - `notification_preferences`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `phone_number` (text) - User's phone for SMS
      - `email` (text) - User's email for notifications
      - `sms_enabled` (boolean) - Master SMS toggle
      - `email_enabled` (boolean) - Master email toggle
      - `notify_events` (boolean) - New event applications
      - `notify_pricing` (boolean) - Competitor price changes
      - `notify_weather` (boolean) - Perfect weather opportunities
      - `notify_permits` (boolean) - Permit deadlines
      - `notify_high_priority` (boolean) - Only high-priority alerts
      - `quiet_hours_start` (time) - Don't notify during these hours
      - `quiet_hours_end` (time)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `notification_queue`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `alert_id` (uuid, foreign key to ai_revenue_alerts)
      - `notification_type` (sms|email|both)
      - `trigger_type` (event|pricing|weather|permit)
      - `priority` (1-5)
      - `subject` (text)
      - `message` (text)
      - `status` (pending|sent|failed|skipped)
      - `sent_at` (timestamptz)
      - `error_message` (text)
      - `created_at` (timestamptz)

    - `notification_history`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `notification_type` (sms|email)
      - `trigger_type` (event|pricing|weather|permit)
      - `subject` (text)
      - `message` (text)
      - `sent_at` (timestamptz)
      - `opened_at` (timestamptz) - Track if user opened/clicked
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own data
    - Add policies for CRUD operations

  3. Indexes
    - Performance indexes on user_id, status, trigger_type
*/

-- Create notification_preferences table
CREATE TABLE IF NOT EXISTS notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_number text,
  email text,
  sms_enabled boolean NOT NULL DEFAULT false,
  email_enabled boolean NOT NULL DEFAULT true,
  notify_events boolean NOT NULL DEFAULT true,
  notify_pricing boolean NOT NULL DEFAULT true,
  notify_weather boolean NOT NULL DEFAULT true,
  notify_permits boolean NOT NULL DEFAULT true,
  notify_high_priority boolean NOT NULL DEFAULT false,
  quiet_hours_start time,
  quiet_hours_end time,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create notification_queue table
CREATE TABLE IF NOT EXISTS notification_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_id uuid REFERENCES ai_revenue_alerts(id) ON DELETE SET NULL,
  notification_type text NOT NULL CHECK (notification_type IN ('sms', 'email', 'both')),
  trigger_type text NOT NULL CHECK (trigger_type IN ('event', 'pricing', 'weather', 'permit', 'deadline', 'opportunity')),
  priority integer NOT NULL DEFAULT 3 CHECK (priority BETWEEN 1 AND 5),
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'skipped')),
  sent_at timestamptz,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create notification_history table
CREATE TABLE IF NOT EXISTS notification_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_type text NOT NULL CHECK (notification_type IN ('sms', 'email', 'push')),
  trigger_type text NOT NULL CHECK (trigger_type IN ('event', 'pricing', 'weather', 'permit', 'deadline', 'opportunity')),
  subject text NOT NULL,
  message text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  opened_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_history ENABLE ROW LEVEL SECURITY;

-- Policies for notification_preferences
CREATE POLICY "Users can view own notification preferences"
  ON notification_preferences
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notification preferences"
  ON notification_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notification preferences"
  ON notification_preferences
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policies for notification_queue (users read, service writes)
CREATE POLICY "Users can view own notification queue"
  ON notification_queue
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Service role can manage queue
CREATE POLICY "Service role can manage notification queue"
  ON notification_queue
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies for notification_history
CREATE POLICY "Users can view own notification history"
  ON notification_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notification history"
  ON notification_history
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage notification history"
  ON notification_history
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_notification_preferences_user_id
  ON notification_preferences(user_id);

CREATE INDEX IF NOT EXISTS idx_notification_queue_user_id
  ON notification_queue(user_id);

CREATE INDEX IF NOT EXISTS idx_notification_queue_status
  ON notification_queue(status);

CREATE INDEX IF NOT EXISTS idx_notification_queue_created_at
  ON notification_queue(created_at);

CREATE INDEX IF NOT EXISTS idx_notification_history_user_id
  ON notification_history(user_id);

CREATE INDEX IF NOT EXISTS idx_notification_history_sent_at
  ON notification_history(sent_at);

-- Trigger to update updated_at
CREATE TRIGGER update_notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to check if user should receive notification
CREATE OR REPLACE FUNCTION should_send_notification(
  p_user_id uuid,
  p_trigger_type text,
  p_priority integer
)
RETURNS boolean AS $$
DECLARE
  prefs notification_preferences;
  check_time time;
BEGIN
  -- Get user preferences
  SELECT * INTO prefs
  FROM notification_preferences
  WHERE user_id = p_user_id;

  -- If no preferences set, return false
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  -- Check if at least one notification method is enabled
  IF NOT prefs.sms_enabled AND NOT prefs.email_enabled THEN
    RETURN false;
  END IF;

  -- Check if user wants only high priority and this is low priority
  IF prefs.notify_high_priority AND p_priority < 4 THEN
    RETURN false;
  END IF;

  -- Check trigger type preferences
  IF p_trigger_type = 'event' AND NOT prefs.notify_events THEN
    RETURN false;
  END IF;

  IF p_trigger_type = 'pricing' AND NOT prefs.notify_pricing THEN
    RETURN false;
  END IF;

  IF p_trigger_type = 'weather' AND NOT prefs.notify_weather THEN
    RETURN false;
  END IF;

  IF p_trigger_type = 'permit' AND NOT prefs.notify_permits THEN
    RETURN false;
  END IF;

  -- Check quiet hours
  IF prefs.quiet_hours_start IS NOT NULL AND prefs.quiet_hours_end IS NOT NULL THEN
    check_time := LOCALTIME;
    
    IF prefs.quiet_hours_start < prefs.quiet_hours_end THEN
      -- Normal range (e.g., 10:00 to 18:00)
      IF check_time >= prefs.quiet_hours_start AND check_time <= prefs.quiet_hours_end THEN
        RETURN false;
      END IF;
    ELSE
      -- Overnight range (e.g., 22:00 to 08:00)
      IF check_time >= prefs.quiet_hours_start OR check_time <= prefs.quiet_hours_end THEN
        RETURN false;
      END IF;
    END IF;
  END IF;

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create default notification preferences on user signup
CREATE OR REPLACE FUNCTION create_default_notification_preferences()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notification_preferences (user_id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create default preferences
CREATE TRIGGER on_auth_user_created_notification_prefs
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_default_notification_preferences();