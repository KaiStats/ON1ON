import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function TestSendGrid() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const sendTestEmail = async () => {
    if (!email) {
      setError('Please enter an email address');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError('You must be logged in to test notifications');
        setLoading(false);
        return;
      }

      const testAlert = {
        user_id: user.id,
        alert_type: 'permit_deadline',
        severity: 'high',
        title: 'Test Alert: SendGrid Integration Working!',
        message: 'This is a test email notification from your S.I. monitoring system. If you received this email, SendGrid integration is working correctly!',
        action_required: 'No action required - this is just a test',
        action_url: '/si-dashboard',
        trigger_date: new Date().toISOString(),
        alert_date: new Date().toISOString(),
        estimated_revenue: 5000,
      };

      const { data: insertedAlert, error: insertError } = await supabase
        .from('si_alerts')
        .insert([testAlert])
        .select()
        .single();

      if (insertError) {
        throw new Error(`Failed to create test alert: ${insertError.message}`);
      }

      const functionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/si-alert-notifier`;

      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      setResult(data);

      if (data.success) {
        setError('');
      } else {
        setError(`Error: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Test SendGrid Integration
          </h1>
          <p className="text-gray-600 mb-8">
            Send a test email notification to verify your SendGrid setup is working correctly.
          </p>

          <div className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Your Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={sendTestEmail}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Sending Test Email...' : 'Send Test Email'}
            </button>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-medium">Error</p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
              </div>
            )}

            {result && result.success && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">Success!</p>
                <p className="text-green-600 text-sm mt-1">
                  Test email sent successfully. Check your inbox at <strong>{email}</strong>
                </p>
                <div className="mt-4 bg-white rounded p-3 text-xs">
                  <p className="font-mono text-gray-700">
                    Notifications sent: {result.notifications_sent}
                  </p>
                  <p className="font-mono text-gray-700">
                    Notifications failed: {result.notifications_failed}
                  </p>
                  <p className="font-mono text-gray-500 mt-2">
                    Timestamp: {result.timestamp}
                  </p>
                </div>
              </div>
            )}

            {result && !result.success && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-medium">Failed</p>
                <p className="text-red-600 text-sm mt-1">{result.error}</p>
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-2">What to check:</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Check your email inbox (and spam folder)</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Verify the email sender is "ON1ON Alerts" (alerts@on1on.live)</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Email should have a professional template with colors</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Check Supabase Edge Function logs for any errors</span>
              </li>
            </ul>
          </div>

          <div className="mt-6">
            <a
              href="/si-dashboard"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              ← Back to S.I. Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
