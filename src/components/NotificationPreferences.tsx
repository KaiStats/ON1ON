import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toastError } from '../lib/toastUtils';
import SMSPreferences from './SMSPreferences';
import {
  Bell,
  BellOff,
  Mail,
  Calendar,
  DollarSign,
  Cloud,
  FileText,
  Clock,
  Save,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface NotificationPrefs {
  id?: string;
  phone_number: string;
  email: string;
  sms_enabled: boolean;
  email_enabled: boolean;
  notify_events: boolean;
  notify_pricing: boolean;
  notify_weather: boolean;
  notify_permits: boolean;
  notify_high_priority: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
}

export default function NotificationPreferences() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [prefs, setPrefs] = useState<NotificationPrefs>({
    phone_number: '',
    email: user?.email || '',
    sms_enabled: false,
    email_enabled: true,
    notify_events: true,
    notify_pricing: true,
    notify_weather: true,
    notify_permits: true,
    notify_high_priority: false,
    quiet_hours_start: '22:00',
    quiet_hours_end: '08:00'
  });

  useEffect(() => {
    if (user) {
      loadPreferences();
    }
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle() as any;

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setPrefs({
          id: data.id,
          phone_number: data.phone_number || '',
          email: data.email || user.email || '',
          sms_enabled: data.sms_enabled,
          email_enabled: data.email_enabled,
          notify_events: data.notify_events,
          notify_pricing: data.notify_pricing,
          notify_weather: data.notify_weather,
          notify_permits: data.notify_permits,
          notify_high_priority: data.notify_high_priority,
          quiet_hours_start: data.quiet_hours_start || '22:00',
          quiet_hours_end: data.quiet_hours_end || '08:00'
        });
      } else {
        setPrefs(prev => ({ ...prev, email: user.email || '' }));
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async () => {
    if (!user || saving) return;

    try {
      setSaving(true);

      const dataToSave = {
        user_id: user.id,
        phone_number: prefs.phone_number || null,
        email: prefs.email || user.email,
        sms_enabled: prefs.sms_enabled && !!prefs.phone_number,
        email_enabled: prefs.email_enabled,
        notify_events: prefs.notify_events,
        notify_pricing: prefs.notify_pricing,
        notify_weather: prefs.notify_weather,
        notify_permits: prefs.notify_permits,
        notify_high_priority: prefs.notify_high_priority,
        quiet_hours_start: prefs.quiet_hours_start || null,
        quiet_hours_end: prefs.quiet_hours_end || null
      };

      const { error } = await supabase
        .from('notification_preferences')
        .upsert(dataToSave as any, { onConflict: 'user_id' });

      if (error) throw error;

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving preferences:', error);
      toastError('Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const updatePref = (key: keyof NotificationPrefs, value: any) => {
    setPrefs(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border-2 border-[#00D9FF]/30">
        <div className="text-center text-gray-400">Loading notification settings...</div>
      </div>
    );
  }

  const notificationsEnabled = prefs.sms_enabled || prefs.email_enabled;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#00D9FF]/20 via-[#00FF88]/20 to-[#FFD60A]/20 rounded-2xl p-6 border-2 border-[#00D9FF]">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-gradient-to-r from-[#00D9FF] to-[#00FF88] rounded-xl p-3">
            {notificationsEnabled ? <Bell size={28} className="text-black" /> : <BellOff size={28} className="text-black" />}
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">Real-Time Alerts</h2>
            <p className="text-gray-300">Never miss a money-making opportunity</p>
          </div>
        </div>

        {!notificationsEnabled && (
          <div className="bg-[#FFD60A]/20 border border-[#FFD60A] rounded-lg p-4 flex items-start gap-3">
            <AlertTriangle size={20} className="text-[#FFD60A] flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <strong className="text-white">Notifications are currently disabled.</strong>
              <br />Enable SMS or Email alerts below to receive time-sensitive opportunities.
            </div>
          </div>
        )}
      </div>

      {/* Notification Methods */}
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border-2 border-gray-700 p-6">
        <h3 className="text-xl font-bold text-white mb-4">Notification Methods</h3>

        {/* Email */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="bg-[#00D9FF]/20 rounded-lg p-2">
                <Mail size={20} className="text-[#00D9FF]" />
              </div>
              <div>
                <div className="text-white font-bold">Email Notifications</div>
                <div className="text-sm text-gray-400">Instant email alerts for opportunities</div>
              </div>
            </div>
            <button
              onClick={() => updatePref('email_enabled', !prefs.email_enabled)}
              className={`relative w-14 h-7 rounded-full transition ${
                prefs.email_enabled ? 'bg-[#00FF88]' : 'bg-gray-600'
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform ${
                  prefs.email_enabled ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <input
            type="email"
            value={prefs.email}
            onChange={(e) => updatePref('email', e.target.value)}
            placeholder="your@email.com"
            className="w-full bg-[#0a0a0a] border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:border-[#00D9FF] focus:outline-none"
          />
        </div>

      </div>

      {/* SMS Preferences - Comprehensive Twilio Integration */}
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border-2 border-gray-700 p-6">
        <h3 className="text-xl font-bold text-white mb-6">SMS Notifications (Advanced)</h3>
        <SMSPreferences />
      </div>

      {/* Alert Types */}
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border-2 border-gray-700 p-6">
        <h3 className="text-xl font-bold text-white mb-4">What to Notify Me About</h3>

        <div className="space-y-4">
          <NotificationToggle
            icon={<Calendar size={20} />}
            title="Event Applications Open"
            description="Life is Beautiful, First Friday, NASCAR events"
            color="from-[#00D9FF] to-[#00FF88]"
            enabled={prefs.notify_events}
            onChange={(val) => updatePref('notify_events', val)}
          />

          <NotificationToggle
            icon={<DollarSign size={20} />}
            title="Competitor Price Changes"
            description="When competitors raise prices, you can too"
            color="from-[#00FF88] to-[#FFD60A]"
            enabled={prefs.notify_pricing}
            onChange={(val) => updatePref('notify_pricing', val)}
          />

          <NotificationToggle
            icon={<Cloud size={20} />}
            title="Perfect Weather Days"
            description="Extend hours when weather is ideal for business"
            color="from-[#FFD60A] to-[#FFA500]"
            enabled={prefs.notify_weather}
            onChange={(val) => updatePref('notify_weather', val)}
          />

          <NotificationToggle
            icon={<FileText size={20} />}
            title="Permit Deadlines"
            description="Avoid $500+ fines with deadline reminders"
            color="from-[#FF006E] to-[#FFD60A]"
            enabled={prefs.notify_permits}
            onChange={(val) => updatePref('notify_permits', val)}
          />
        </div>
      </div>

      {/* Additional Settings */}
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border-2 border-gray-700 p-6">
        <h3 className="text-xl font-bold text-white mb-4">Additional Settings</h3>

        {/* High Priority Only */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-[#FF006E]/20 rounded-lg p-2">
                <AlertTriangle size={20} className="text-[#FF006E]" />
              </div>
              <div>
                <div className="text-white font-bold">High Priority Only</div>
                <div className="text-sm text-gray-400">Only notify for critical opportunities</div>
              </div>
            </div>
            <button
              onClick={() => updatePref('notify_high_priority', !prefs.notify_high_priority)}
              className={`relative w-14 h-7 rounded-full transition ${
                prefs.notify_high_priority ? 'bg-[#FF006E]' : 'bg-gray-600'
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform ${
                  prefs.notify_high_priority ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Quiet Hours */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Clock size={20} className="text-[#00D9FF]" />
            <div className="text-white font-bold">Quiet Hours</div>
          </div>
          <div className="text-sm text-gray-400 mb-3">No notifications during these hours</div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Start Time</label>
              <input
                type="time"
                value={prefs.quiet_hours_start}
                onChange={(e) => updatePref('quiet_hours_start', e.target.value)}
                className="w-full bg-[#0a0a0a] border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-[#00D9FF] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">End Time</label>
              <input
                type="time"
                value={prefs.quiet_hours_end}
                onChange={(e) => updatePref('quiet_hours_end', e.target.value)}
                className="w-full bg-[#0a0a0a] border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-[#00D9FF] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={savePreferences}
          disabled={saving || saved}
          className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold transition ${
            saved
              ? 'bg-[#00FF88] text-black'
              : 'bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black hover:shadow-[0_0_30px_rgba(0,217,255,0.5)]'
          }`}
        >
          {saved ? (
            <>
              <CheckCircle size={20} />
              Saved!
            </>
          ) : (
            <>
              <Save size={20} />
              {saving ? 'Saving...' : 'Save Preferences'}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

interface NotificationToggleProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

function NotificationToggle({ icon, title, description, color, enabled, onChange }: NotificationToggleProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-[#0a0a0a]/50 rounded-lg border border-gray-700 hover:border-gray-600 transition">
      <div className="flex items-center gap-3">
        <div className={`bg-gradient-to-r ${color} rounded-lg p-2`}>
          {icon}
        </div>
        <div>
          <div className="text-white font-semibold">{title}</div>
          <div className="text-sm text-gray-400">{description}</div>
        </div>
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative w-14 h-7 rounded-full transition ${
          enabled ? 'bg-[#00FF88]' : 'bg-gray-600'
        }`}
      >
        <div
          className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform ${
            enabled ? 'translate-x-7' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
