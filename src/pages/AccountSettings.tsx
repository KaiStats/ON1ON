import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toastError } from '../lib/toastUtils';
import { ArrowLeft, User, Mail, Phone, Truck, Save, Loader2, CheckCircle, CreditCard } from 'lucide-react';

interface AccountSettingsProps {
  onBack: () => void;
}

export default function AccountSettings({ onBack }: AccountSettingsProps) {
  const { user, profile } = useAuth();
  const [truckName, setTruckName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [managingBilling, setManagingBilling] = useState(false);

  useEffect(() => {
    if (user) {
      setEmail(user.email || '');
    }
    if (profile) {
      setTruckName(profile.truck_name || '');
      setPhoneNumber(profile.phone_number || '');
    }
  }, [user, profile]);

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`;
    return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    setSuccess(false);

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          truck_name: truckName,
          phone_number: phoneNumber,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        console.error('Update error:', error);
        throw error;
      }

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
    if (!user) return;

    setManagingBilling(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/customer-portal`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            return_url: window.location.href,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create billing portal session');
      }

      window.location.href = data.url;
    } catch (error: any) {
      console.error('Error opening billing portal:', error);
      toastError(error.message || 'Failed to open billing portal. Please try again.');
      setManagingBilling(false);
    }
  };

  return (
    <div className="min-h-screen bg-vegas-gradient py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 px-4 py-3 min-h-[48px] text-gray-300 hover:text-vegas-neon-cyan transition rounded-lg focus:outline-none focus:ring-2 focus:ring-vegas-neon-cyan focus:ring-offset-2 focus:ring-offset-black active:scale-95"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>

        <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl border border-vegas-neon-cyan/20 p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-gradient-to-br from-vegas-neon-green to-vegas-neon-cyan p-3 rounded-xl">
              <User className="w-8 h-8 text-black" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Account Settings</h1>
              <p className="text-gray-400">Manage your profile and preferences</p>
            </div>
          </div>

          {success && (
            <div className="mb-6 bg-green-500/10 border border-green-500/50 rounded-lg p-4 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <p className="text-green-400 font-semibold">Profile updated successfully!</p>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Mail className="w-4 h-4 text-vegas-neon-cyan" />
                Email Address
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-4 py-3 bg-vegas-dark/50 border border-gray-700 rounded-lg text-gray-400 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Truck className="w-4 h-4 text-vegas-neon-green" />
                Truck Name
              </label>
              <input
                type="text"
                value={truckName}
                onChange={(e) => setTruckName(e.target.value)}
                className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20"
                placeholder="Tacos El Gordo"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Phone className="w-4 h-4 text-vegas-neon-cyan" />
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={handlePhoneChange}
                className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20"
                placeholder="(702) 555-0123"
                maxLength={14}
              />
            </div>

            <div className="pt-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full min-h-[48px] bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold py-4 px-6 rounded-lg shadow-neon-green hover:shadow-neon-cyan transition hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-vegas-neon-cyan focus:ring-offset-2 focus:ring-offset-black active:scale-95"
              >
                {saving ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Account Information</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Account Created</span>
                <span className="text-white">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">User ID</span>
                <span className="text-white font-mono text-xs">{user?.id.slice(0, 8)}...</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-6 h-6 text-vegas-neon-cyan" />
              <h2 className="text-xl font-bold text-white">Billing & Subscription</h2>
            </div>
            <p className="text-gray-400 mb-4">
              Manage your subscription, payment methods, and billing history through Stripe's secure portal.
            </p>
            <button
              onClick={handleManageBilling}
              disabled={managingBilling}
              className="w-full min-h-[48px] bg-gradient-to-r from-vegas-neon-cyan to-blue-500 text-black font-bold py-4 px-6 rounded-lg shadow-neon-cyan hover:shadow-lg transition hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-vegas-neon-cyan focus:ring-offset-2 focus:ring-offset-black active:scale-95"
            >
              {managingBilling ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Opening Portal...</span>
                </>
              ) : (
                <>
                  <CreditCard size={20} />
                  <span>Manage Billing</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
