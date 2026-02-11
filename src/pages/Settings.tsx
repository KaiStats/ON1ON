import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../lib/routes';
import { supabase } from '../lib/supabase';
import { SubscriptionStatus } from '../components/SubscriptionStatus';
import NotificationPreferences from '../components/NotificationPreferences';
import { useSubscription } from '../hooks/useSubscription';
import { toastSuccess, toastError, toastInfo } from '../lib/toastUtils';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Truck,
  Save,
  Loader2,
  CheckCircle,
  CreditCard,
  Bell,
  Shield,
  Download,
  Trash2,
  Link as LinkIcon,
  Zap,
  Settings as SettingsIcon,
  LogOut,
} from 'lucide-react';

type Tab = 'profile' | 'subscription' | 'integrations' | 'notifications' | 'privacy';

export default function Settings() {
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const { subscription } = useSubscription();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const [profileData, setProfileData] = useState({
    truckName: '',
    email: '',
    phoneNumber: '',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailAlerts: true,
    smsAlerts: false,
    weeklyReport: true,
    permitReminders: true,
    revenueAlerts: true,
  });

  const [integrations, setIntegrations] = useState({
    square: { connected: false, lastSync: null },
    clover: { connected: false, lastSync: null },
    toast: { connected: false, lastSync: null },
  });

  useEffect(() => {
    if (user && profile) {
      setProfileData({
        truckName: profile.truck_name || '',
        email: user.email || '',
        phoneNumber: profile.phone_number || '',
      });
    }
  }, [user, profile]);

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`;
    return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setSaving(true);
    setSuccess(false);

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          truck_name: profileData.truckName,
          phone_number: profileData.phoneNumber,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toastError(`Failed to update profile: ${error.message || 'Please try again.'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleManageBilling = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No active session');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/customer-portal`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            return_url: window.location.href,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to create portal session');

      window.location.href = data.url;
    } catch (error: any) {
      console.error('Error opening billing portal:', error);
      toastError('Failed to open billing portal. Please try again.');
    }
  };

  const handleConnectIntegration = async (platform: string) => {
    if (!user) return;

    const isConnected = integrations[platform.toLowerCase() as keyof typeof integrations].connected;

    if (isConnected) {
      const confirmed = window.confirm(
        `Disconnect ${platform}?\n\nThis will stop syncing data from your ${platform} POS system.`
      );
      if (!confirmed) return;

      setIntegrations({
        ...integrations,
        [platform.toLowerCase()]: { connected: false, lastSync: null },
      });

      toastSuccess(`${platform} disconnected successfully.`);
      return;
    }

    const confirmed = window.confirm(
      `Connect to ${platform}?\n\n${platform} POS integration is coming soon! We'll notify you when it's ready.\n\nJoin our waitlist now?`
    );

    if (confirmed) {
      try {
        await supabase.from('integration_waitlist').insert({
          user_id: user.id,
          integration_type: platform.toLowerCase(),
          requested_at: new Date().toISOString(),
        });

        toastSuccess(`You've been added to the ${platform} integration waitlist! We'll email you when it's ready.`);
      } catch (error) {
        console.error('Error adding to waitlist:', error);
        toastInfo('Thanks for your interest! Our team will reach out when the integration is ready.');
      }
    }
  };

  const handleExportData = async () => {
    if (!user) return;

    const confirmed = window.confirm(
      'Export all your data?\n\nThis will generate a downloadable file with all your reports, scans, and account information in JSON format.'
    );
    if (!confirmed) return;

    try {
      setSaving(true);

      const [profileData, scansData, alertsData, successData] = await Promise.all([
        supabase.from('user_profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('revenue_scans').select('*').eq('user_id', user.id),
        supabase.from('ai_revenue_alerts').select('*').eq('user_id', user.id),
        supabase.from('success_tracking').select('*').eq('user_id', user.id),
      ]);

      const exportData = {
        exportDate: new Date().toISOString(),
        profile: profileData.data,
        scans: scansData.data || [],
        alerts: alertsData.data || [],
        successTracking: successData.data || [],
        metadata: {
          totalScans: scansData.data?.length || 0,
          totalAlerts: alertsData.data?.length || 0,
          accountCreated: profileData.data?.created_at,
        },
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json',
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `on1on-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toastSuccess('Data exported successfully! Check your downloads folder.');
    } catch (error) {
      console.error('Error exporting data:', error);
      toastError('Failed to export data. Please try again or contact support.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );
    if (!confirmed) return;

    const doubleConfirm = window.confirm(
      'This will permanently delete all your data, reports, and subscription. Are you absolutely sure?'
    );
    if (!doubleConfirm) return;

    const reason = window.prompt(
      'Optional: Tell us why you\'re leaving (helps us improve):',
      ''
    );

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No active session');

      setSaving(true);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-account`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            reason: reason || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete account');
      }

      toastSuccess('Your account has been successfully deleted. You will be logged out now.');

      await supabase.auth.signOut();
      navigate('/');
    } catch (error: any) {
      console.error('Error deleting account:', error);
      toastError(`Failed to delete account: ${error.message || 'Please try again or contact support.'}`);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'integrations', label: 'Integrations', icon: Zap },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Data & Privacy', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition"
          >
            <ArrowLeft size={20} />
            <span>Back to Dashboard</span>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl border border-[#00D9FF]/30 p-8">
          <div className="flex items-center gap-3 mb-8">
            <SettingsIcon size={32} className="text-[#00D9FF]" />
            <h1 className="text-3xl font-bold">Account Settings</h1>
          </div>

          <div className="flex gap-2 mb-8 flex-wrap border-b border-[#00D9FF]/20">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`flex items-center gap-2 px-4 py-3 rounded-t-lg transition ${
                  activeTab === tab.id
                    ? 'bg-[#00D9FF]/20 border-b-2 border-[#00D9FF] text-[#00D9FF]'
                    : 'text-gray-400 hover:text-white hover:bg-[#0a0a0a]/50'
                }`}
              >
                <tab.icon size={18} />
                <span className="font-semibold hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Food Truck Name
                </label>
                <div className="relative">
                  <Truck className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={profileData.truckName}
                    onChange={(e) =>
                      setProfileData({ ...profileData, truckName: e.target.value })
                    }
                    className="w-full bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#00FF88]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={profileData.email}
                    disabled
                    className="w-full bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg py-3 pl-10 pr-4 text-gray-500 cursor-not-allowed"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Email cannot be changed. Contact support if you need to update it.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="tel"
                    value={profileData.phoneNumber}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        phoneNumber: formatPhoneNumber(e.target.value),
                      })
                    }
                    placeholder="(555) 123-4567"
                    className="w-full bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#00FF88]"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : success ? (
                  <>
                    <CheckCircle size={20} />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'subscription' && (
            <div className="space-y-6">
              <SubscriptionStatus />

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleManageBilling}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,217,255,0.5)] transition transform hover:scale-105"
                >
                  <CreditCard size={20} />
                  Manage Billing
                </button>

                <button
                  onClick={() => navigate('/#pricing')}
                  className="px-6 py-3 border-2 border-[#00D9FF]/50 text-[#00D9FF] font-semibold rounded-lg hover:bg-[#00D9FF]/10 transition"
                >
                  Change Plan
                </button>
              </div>

              {subscription && subscription.status === 'active' && (
                <div className="bg-gradient-to-br from-[#0a0a0a] to-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/20">
                  <h3 className="font-bold mb-4 text-white">Usage This Month</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
                      <p className="text-gray-400 text-sm mb-1">Revenue Scans</p>
                      <p className="text-3xl font-black text-[#00FF88]">
                        8
                        <span className="text-sm text-gray-500 ml-2 font-normal">
                          / {subscription.price_id?.includes('starter') ? '25' : subscription.price_id?.includes('pro') ? '150' : 'Unlimited'}
                        </span>
                      </p>
                    </div>
                    <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
                      <p className="text-gray-400 text-sm mb-1">Pricing Experiments</p>
                      <p className="text-3xl font-black text-[#00D9FF]">
                        2
                        <span className="text-sm text-gray-500 ml-2 font-normal">
                          / {subscription.price_id?.includes('starter') ? '3' : subscription.price_id?.includes('pro') ? '10' : 'Unlimited'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!subscription && (
                <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-8 border-2 border-[#FF006E]/30 text-center">
                  <h3 className="text-2xl font-bold mb-2 text-white">No Active Subscription</h3>
                  <p className="text-gray-400 mb-6">
                    Choose a plan to unlock revenue opportunities and start growing your business
                  </p>
                  <button
                    onClick={() => navigate('/#pricing')}
                    className="px-8 py-4 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition transform hover:scale-105"
                  >
                    View Plans
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="space-y-6">
              <p className="text-gray-400 mb-6">
                Connect your POS system to automatically sync sales data and get better insights.
              </p>

              {['Square', 'Clover', 'Toast'].map((platform) => (
                <div
                  key={platform}
                  className="bg-[#0a0a0a] rounded-lg p-6 border border-[#00D9FF]/20 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#00D9FF]/20 rounded-lg flex items-center justify-center">
                      <LinkIcon size={24} className="text-[#00D9FF]" />
                    </div>
                    <div>
                      <h3 className="font-bold">{platform} POS</h3>
                      <p className="text-sm text-gray-400">
                        {integrations[platform.toLowerCase() as keyof typeof integrations].connected
                          ? 'Connected - Last synced 2 hours ago'
                          : 'Not connected'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleConnectIntegration(platform)}
                    className={`px-6 py-2 rounded-lg font-semibold transition ${
                      integrations[platform.toLowerCase() as keyof typeof integrations].connected
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30'
                        : 'bg-[#00FF88] text-black hover:shadow-[0_0_20px_rgba(0,255,136,0.5)]'
                    }`}
                  >
                    {integrations[platform.toLowerCase() as keyof typeof integrations].connected
                      ? 'Disconnect'
                      : 'Connect'}
                  </button>
                </div>
              ))}

              <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/30 rounded-lg p-4">
                <p className="text-sm text-[#00D9FF]">
                  <strong>Note:</strong> Integration setup requires your POS API credentials. Contact
                  support if you need help.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && <NotificationPreferences />}

          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div className="bg-[#0a0a0a] rounded-lg p-6 border border-[#00D9FF]/20">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Download size={20} className="text-[#00D9FF]" />
                  Export Your Data
                </h3>
                <p className="text-sm text-gray-400 mb-4">
                  Download a copy of all your data including reports, analyses, and account
                  information.
                </p>
                <button
                  onClick={handleExportData}
                  className="px-6 py-2 bg-[#00D9FF]/20 text-[#00D9FF] border border-[#00D9FF]/50 rounded-lg font-semibold hover:bg-[#00D9FF]/30 transition"
                >
                  Request Data Export
                </button>
              </div>

              <div className="bg-red-500/10 rounded-lg p-6 border border-red-500/30">
                <h3 className="font-bold mb-3 flex items-center gap-2 text-red-400">
                  <Trash2 size={20} />
                  Delete Account
                </h3>
                <p className="text-sm text-gray-400 mb-4">
                  Permanently delete your account and all associated data. This action cannot be
                  undone.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  className="px-6 py-2 bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg font-semibold hover:bg-red-500/30 transition"
                >
                  Delete My Account
                </button>
              </div>

              <div className="bg-[#0a0a0a] rounded-lg p-6 border border-[#00D9FF]/20">
                <h3 className="font-bold mb-3">Privacy & Legal</h3>
                <div className="space-y-2 text-sm">
                  <a href="/privacy" className="block text-[#00D9FF] hover:underline">
                    Privacy Policy
                  </a>
                  <a href="/terms" className="block text-[#00D9FF] hover:underline">
                    Terms of Service
                  </a>
                  <a href="/privacy#data-processing" className="block text-[#00D9FF] hover:underline">
                    Data Processing Agreement
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
