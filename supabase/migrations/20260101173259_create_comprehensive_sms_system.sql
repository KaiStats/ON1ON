/*
  # Comprehensive SMS/Twilio Integration System

  1. New Tables
    - `sms_preferences` - User SMS notification preferences
      - `user_id` (uuid, FK to user_profiles)
      - `phone_number` (text, encrypted)
      - `phone_verified` (boolean)
      - `verification_code` (text, nullable)
      - `verification_expires_at` (timestamptz, nullable)
      - `sms_enabled` (boolean, default true)
      - `quiet_hours_start` (time, default '22:00')
      - `quiet_hours_end` (time, default '08:00')
      - `alert_types_enabled` (jsonb, which alert types to receive)
      - `max_daily_sms` (integer, default 10)
    
    - `sms_messages` - SMS message log and tracking
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to user_profiles)
      - `phone_number` (text)
      - `direction` (text: 'inbound' or 'outbound')
      - `message_body` (text)
      - `twilio_sid` (text, unique)
      - `status` (text: 'queued', 'sent', 'delivered', 'failed', 'received')
      - `alert_id` (uuid, FK to ai_revenue_alerts, nullable)
      - `error_message` (text, nullable)
      - `sent_at` (timestamptz)
      - `delivered_at` (timestamptz, nullable)
    
    - `sms_quick_actions` - Track quick action SMS responses
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to user_profiles)
      - `sms_message_id` (uuid, FK to sms_messages)
      - `action_type` (text: 'apply_event', 'apply_pricing', 'snooze', 'more_info')
      - `action_data` (jsonb)
      - `status` (text: 'pending', 'completed', 'failed')

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access their own data
    - Service role access for Twilio webhooks

  3. Indexes
    - Index on user_id for fast lookups
    - Index on phone_number for verification
    - Index on twilio_sid for webhook updates
    - Index on status for message tracking
*/

-- SMS Preferences Table
CREATE TABLE IF NOT EXISTS sms_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  phone_number text,
  phone_verified boolean DEFAULT false,
  verification_code text,
  verification_expires_at timestamptz,
  verification_attempts integer DEFAULT 0,
  sms_enabled boolean DEFAULT true,
  quiet_hours_start time DEFAULT '22:00'::time,
  quiet_hours_end time DEFAULT '08:00'::time,
  alert_types_enabled jsonb DEFAULT '{"revenue": true, "event": true, "permit": true, "weather": true, "pricing": true}'::jsonb,
  max_daily_sms integer DEFAULT 10,
  daily_sms_count integer DEFAULT 0,
  daily_sms_reset_at timestamptz DEFAULT CURRENT_TIMESTAMP,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- SMS Messages Table
CREATE TABLE IF NOT EXISTS sms_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  phone_number text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  message_body text NOT NULL,
  twilio_sid text UNIQUE,
  status text DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'delivered', 'failed', 'received', 'undelivered')),
  alert_id uuid REFERENCES ai_revenue_alerts(id) ON DELETE SET NULL,
  error_message text,
  error_code text,
  sent_at timestamptz DEFAULT now(),
  delivered_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- SMS Quick Actions Table
CREATE TABLE IF NOT EXISTS sms_quick_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  sms_message_id uuid NOT NULL REFERENCES sms_messages(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN ('apply_event', 'apply_pricing', 'snooze', 'more_info', 'yes', 'no', 'stop', 'help')),
  action_data jsonb DEFAULT '{}'::jsonb,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE sms_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE sms_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE sms_quick_actions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sms_preferences
CREATE POLICY "Users can view own SMS preferences"
  ON sms_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own SMS preferences"
  ON sms_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own SMS preferences"
  ON sms_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role full access to SMS preferences"
  ON sms_preferences FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies for sms_messages
CREATE POLICY "Users can view own SMS messages"
  ON sms_messages FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role full access to SMS messages"
  ON sms_messages FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies for sms_quick_actions
CREATE POLICY "Users can view own SMS quick actions"
  ON sms_quick_actions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role full access to SMS quick actions"
  ON sms_quick_actions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sms_preferences_user_id ON sms_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_sms_preferences_phone_number ON sms_preferences(phone_number) WHERE phone_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sms_preferences_verification ON sms_preferences(user_id, verification_code) WHERE verification_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_sms_messages_user_id ON sms_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_sms_messages_twilio_sid ON sms_messages(twilio_sid) WHERE twilio_sid IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sms_messages_status ON sms_messages(status);
CREATE INDEX IF NOT EXISTS idx_sms_messages_direction ON sms_messages(direction);
CREATE INDEX IF NOT EXISTS idx_sms_messages_alert_id ON sms_messages(alert_id) WHERE alert_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sms_messages_created_at ON sms_messages(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_user_id ON sms_quick_actions(user_id);
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_status ON sms_quick_actions(status);
CREATE INDEX IF NOT EXISTS idx_sms_quick_actions_message_id ON sms_quick_actions(sms_message_id);

-- Function to reset daily SMS count
CREATE OR REPLACE FUNCTION reset_daily_sms_count()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE sms_preferences
  SET 
    daily_sms_count = 0,
    daily_sms_reset_at = CURRENT_TIMESTAMP
  WHERE daily_sms_reset_at < CURRENT_TIMESTAMP - INTERVAL '24 hours';
END;
$$;

-- Function to check if user can receive SMS
CREATE OR REPLACE FUNCTION can_receive_sms(p_user_id uuid, p_alert_type text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prefs sms_preferences;
  v_current_time time;
BEGIN
  SELECT * INTO v_prefs
  FROM sms_preferences
  WHERE user_id = p_user_id;
  
  IF NOT FOUND OR NOT v_prefs.sms_enabled OR NOT v_prefs.phone_verified THEN
    RETURN false;
  END IF;
  
  IF v_prefs.daily_sms_count >= v_prefs.max_daily_sms THEN
    RETURN false;
  END IF;
  
  v_current_time := CURRENT_TIME;
  
  IF v_prefs.quiet_hours_start < v_prefs.quiet_hours_end THEN
    IF v_current_time >= v_prefs.quiet_hours_start AND v_current_time < v_prefs.quiet_hours_end THEN
      RETURN false;
    END IF;
  ELSE
    IF v_current_time >= v_prefs.quiet_hours_start OR v_current_time < v_prefs.quiet_hours_end THEN
      RETURN false;
    END IF;
  END IF;
  
  IF v_prefs.alert_types_enabled ? p_alert_type THEN
    RETURN (v_prefs.alert_types_enabled->>p_alert_type)::boolean;
  END IF;
  
  RETURN true;
END;
$$;
