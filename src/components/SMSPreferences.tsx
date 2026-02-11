import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  MessageSquare,
  Shield,
  Clock,
  Bell,
  CheckCircle,
  Loader2,
  Phone,
  AlertCircle
} from 'lucide-react';

interface SMSPreferences {
  phone_number: string;
  phone_verified: boolean;
  sms_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
  alert_types_enabled: {
    revenue: boolean;
    event: boolean;
    permit: boolean;
    weather: boolean;
    pricing: boolean;
  };
  max_daily_sms: number;
}

export default function SMSPreferences() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [showVerification, setShowVerification] = useState(false);

  const [preferences, setPreferences] = useState<SMSPreferences>({
    phone_number: '',
    phone_verified: false,
    sms_enabled: true,
    quiet_hours_start: '22:00',
    quiet_hours_end: '08:00',
    alert_types_enabled: {
      revenue: true,
      event: true,
      permit: true,
      weather: true,
      pricing: true,
    },
    max_daily_sms: 10,
  });

  useEffect(() => {
    loadPreferences();
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('sms_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setPreferences({
          phone_number: data.phone_number || '',
          phone_verified: data.phone_verified || false,
          sms_enabled: data.sms_enabled,
          quiet_hours_start: data.quiet_hours_start,
          quiet_hours_end: data.quiet_hours_end,
          alert_types_enabled: data.alert_types_enabled,
          max_daily_sms: data.max_daily_sms,
        });
      }
    } catch (err) {
      console.error('Error loading SMS preferences:', err);
      setError('Failed to load preferences');
    } finally {
      setLoading(false);
    }
  };

  const sendVerificationCode = async () => {
    if (!preferences.phone_number) {
      setError('Please enter a phone number');
      return;
    }

    if (!/^\+?[1-9]\d{10,14}$/.test(preferences.phone_number.replace(/\D/g, ''))) {
      setError('Please enter a valid phone number with country code (e.g., +1234567890)');
      return;
    }

    setSendingCode(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/twilio-sms-service`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'verify',
            phone_number: preferences.phone_number,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send verification code');
      }

      setSuccess('Verification code sent! Check your phone.');
      setShowVerification(true);
    } catch (err: any) {
      console.error('Error sending verification code:', err);
      setError(err.message || 'Failed to send verification code');
    } finally {
      setSendingCode(false);
    }
  };

  const verifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('Please enter the 6-digit code');
      return;
    }

    setVerifying(true);
    setError('');

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/twilio-sms-service`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'check_verification',
            verification_code: verificationCode,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Invalid verification code');
      }

      setSuccess('Phone verified successfully!');
      setShowVerification(false);
      setVerificationCode('');
      await loadPreferences();
    } catch (err: any) {
      console.error('Error verifying code:', err);
      setError(err.message || 'Failed to verify code');
    } finally {
      setVerifying(false);
    }
  };

  const savePreferences = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const { error } = await supabase
        .from('sms_preferences')
        .upsert({
          user_id: user?.id,
          sms_enabled: preferences.sms_enabled,
          quiet_hours_start: preferences.quiet_hours_start,
          quiet_hours_end: preferences.quiet_hours_end,
          alert_types_enabled: preferences.alert_types_enabled,
          max_daily_sms: preferences.max_daily_sms,
        });

      if (error) throw error;

      setSuccess('Preferences saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving preferences:', err);
      setError('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-[#00D9FF]" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={20} />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-[#00FF88]/10 border border-[#00FF88]/50 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="text-[#00FF88] flex-shrink-0 mt-0.5" size={20} />
          <p className="text-[#00FF88] text-sm">{success}</p>
        </div>
      )}

      {/* Phone Number Verification */}
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00D9FF]/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-lg p-2">
            <Phone size={20} className="text-black" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Phone Number</h3>
            <p className="text-sm text-gray-400">Verify your phone to receive SMS alerts</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Phone Number
            </label>
            <div className="flex gap-3">
              <input
                type="tel"
                value={preferences.phone_number}
                onChange={(e) => setPreferences({ ...preferences, phone_number: e.target.value })}
                placeholder="+12345678900"
                disabled={preferences.phone_verified}
                className="flex-1 px-4 py-3 bg-[#0a0a0a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00D9FF] disabled:opacity-50 disabled:cursor-not-allowed"
              />
              {!preferences.phone_verified && (
                <button
                  onClick={sendVerificationCode}
                  disabled={sendingCode || !preferences.phone_number}
                  className="px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {sendingCode ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Sending...
                    </>
                  ) : (
                    'Send Code'
                  )}
                </button>
              )}
            </div>
            {preferences.phone_verified && (
              <div className="flex items-center gap-2 text-[#00FF88] text-sm mt-2">
                <CheckCircle size={16} />
                <span>Verified</span>
              </div>
            )}
          </div>

          {showVerification && !preferences.phone_verified && (
            <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/30 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Enter Verification Code
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  className="flex-1 px-4 py-3 bg-[#0a0a0a] border border-gray-700 rounded-lg text-white text-center text-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#00D9FF]"
                />
                <button
                  onClick={verifyCode}
                  disabled={verifying || verificationCode.length !== 6}
                  className="px-6 py-3 bg-[#00FF88] text-black font-bold rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Verifying...
                    </>
                  ) : (
                    'Verify'
                  )}
                </button>
              </div>
              <button
                onClick={sendVerificationCode}
                disabled={sendingCode}
                className="text-[#00D9FF] text-sm hover:underline mt-2"
              >
                Resend code
              </button>
            </div>
          )}
        </div>
      </div>

      {preferences.phone_verified && (
        <>
          {/* Enable/Disable SMS */}
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00D9FF]/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageSquare className="text-[#00D9FF]" size={24} />
                <div>
                  <h3 className="text-lg font-bold text-white">SMS Notifications</h3>
                  <p className="text-sm text-gray-400">Receive alerts via text message</p>
                </div>
              </div>
              <button
                onClick={() => setPreferences({ ...preferences, sms_enabled: !preferences.sms_enabled })}
                className={`relative w-14 h-8 rounded-full transition ${
                  preferences.sms_enabled ? 'bg-[#00FF88]' : 'bg-gray-600'
                }`}
              >
                <div
                  className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    preferences.sms_enabled ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Alert Types */}
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00D9FF]/30">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="text-[#00D9FF]" size={24} />
              <div>
                <h3 className="text-lg font-bold text-white">Alert Types</h3>
                <p className="text-sm text-gray-400">Choose which alerts to receive</p>
              </div>
            </div>

            <div className="space-y-3">
              {Object.entries(preferences.alert_types_enabled).map(([type, enabled]) => (
                <div key={type} className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded-lg">
                  <span className="text-white capitalize">{type} Alerts</span>
                  <button
                    onClick={() =>
                      setPreferences({
                        ...preferences,
                        alert_types_enabled: {
                          ...preferences.alert_types_enabled,
                          [type]: !enabled,
                        },
                      })
                    }
                    className={`relative w-12 h-6 rounded-full transition ${
                      enabled ? 'bg-[#00FF88]' : 'bg-gray-600'
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                        enabled ? 'translate-x-6' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quiet Hours */}
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00D9FF]/30">
            <div className="flex items-center gap-3 mb-6">
              <Clock className="text-[#00D9FF]" size={24} />
              <div>
                <h3 className="text-lg font-bold text-white">Quiet Hours</h3>
                <p className="text-sm text-gray-400">No SMS notifications during these hours</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Start Time</label>
                <input
                  type="time"
                  value={preferences.quiet_hours_start}
                  onChange={(e) => setPreferences({ ...preferences, quiet_hours_start: e.target.value })}
                  className="w-full px-4 py-3 bg-[#0a0a0a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00D9FF]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">End Time</label>
                <input
                  type="time"
                  value={preferences.quiet_hours_end}
                  onChange={(e) => setPreferences({ ...preferences, quiet_hours_end: e.target.value })}
                  className="w-full px-4 py-3 bg-[#0a0a0a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00D9FF]"
                />
              </div>
            </div>
          </div>

          {/* Daily Limit */}
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00D9FF]/30">
            <div className="flex items-center gap-3 mb-6">
              <Shield className="text-[#00D9FF]" size={24} />
              <div>
                <h3 className="text-lg font-bold text-white">Daily SMS Limit</h3>
                <p className="text-sm text-gray-400">Maximum SMS per day</p>
              </div>
            </div>

            <div>
              <input
                type="range"
                min="1"
                max="20"
                value={preferences.max_daily_sms}
                onChange={(e) => setPreferences({ ...preferences, max_daily_sms: Number(e.target.value) })}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#00FF88]"
              />
              <div className="text-center mt-2">
                <span className="text-2xl font-bold text-[#00FF88]">{preferences.max_daily_sms}</span>
                <span className="text-gray-400 text-sm ml-2">messages per day</span>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={savePreferences}
            disabled={saving}
            className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-4 px-6 rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle size={20} />
                Save Preferences
              </>
            )}
          </button>

          {/* SMS Commands Help */}
          <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/30 rounded-lg p-4">
            <h4 className="text-white font-semibold mb-2">SMS Commands</h4>
            <div className="text-sm text-gray-400 space-y-1">
              <p><strong className="text-white">YES</strong> - Accept an opportunity</p>
              <p><strong className="text-white">NO</strong> - Dismiss an alert</p>
              <p><strong className="text-white">STATUS</strong> - Check active alerts</p>
              <p><strong className="text-white">HELP</strong> - Get command list</p>
              <p><strong className="text-white">STOP</strong> - Unsubscribe from SMS</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
