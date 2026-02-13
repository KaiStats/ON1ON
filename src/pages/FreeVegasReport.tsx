import { useState } from 'react';
import { MapPin, Calendar, TrendingUp, Shield, Download, CheckCircle, Clock, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { requireSupabaseEnv } from '../lib/envValidation';

export default function FreeVegasReport() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: dbError } = await supabase
        .from('lead_captures')
        .insert({
          name: name.trim(),
          email: email.toLowerCase().trim(),
          source: 'vegas_location_report',
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (dbError) {
        console.error('Database error:', dbError);
        setError('Failed to save. Please try again.');
        setLoading(false);
        return;
      }

      const { supabaseUrl, anonKey } = requireSupabaseEnv();

      const emailResponse = await fetch(`${supabaseUrl}/functions/v1/send-report-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          to: email.toLowerCase().trim(),
          name: name.trim(),
          reportUrl: 'https://on1on.live/reports/vegas-intelligence.pdf'
        })
      });

      if (!emailResponse.ok) {
        console.error('Email send failed:', await emailResponse.text());
      }

      setSuccess(true);
      setLoading(false);
    } catch (err) {
      console.error('Error:', err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-emerald-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Check Your Email!
            </h1>
            <p className="text-lg text-gray-600 mb-6">
              Your $497 Vegas Food Truck Location Report is on its way to:
            </p>
            <p className="text-xl font-semibold text-emerald-600 mb-8">
              {email}
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
              <p className="text-sm text-gray-700 mb-4">
                <strong>Can't wait?</strong> Get instant access to the full platform:
              </p>
              <a
                href="/signup"
                className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Start Free Trial →
              </a>
            </div>
            <p className="text-sm text-gray-500">
              Didn't receive it? Check your spam folder or <a href="mailto:support@on1on.live" className="text-blue-600 hover:underline">contact support</a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <Download className="w-4 h-4" />
            FREE DOWNLOAD
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Get Your Free Vegas Food Truck<br />Location Intelligence Report
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            30+ Page Report • Normally $497 • Yours FREE Today
          </p>
          <p className="text-lg text-gray-500">
            Download the exact locations, permits, and revenue data used by top Vegas food truck operators
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Get Instant Access
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="John Smith"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="john@example.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending...' : 'Download Free Report →'}
              </button>
              <p className="text-xs text-gray-500 text-center">
                No credit card required. Instant delivery to your inbox.
              </p>
            </form>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-emerald-500">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">Top 20 High-Revenue Locations</h3>
                  <p className="text-gray-600 text-sm">Detailed maps with daily revenue estimates, foot traffic data, and competition analysis</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">Complete Permit Guide</h3>
                  <p className="text-gray-600 text-sm">All Clark County permits, costs, timelines, and downloadable application forms</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">Monthly Event Calendar</h3>
                  <p className="text-gray-600 text-sm">100+ major events mapped with revenue opportunities by season</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">Competition Analysis</h3>
                  <p className="text-gray-600 text-sm">Identify underserved niches and avoid oversaturated locations</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-xl p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">
            This Report Identifies $14,000+ in Annual Revenue Opportunities
          </h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur">
              <DollarSign className="w-8 h-8 mb-2 mx-auto" />
              <div className="text-2xl font-bold mb-1">$497</div>
              <div className="text-sm text-blue-100">Report Value</div>
            </div>
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur">
              <MapPin className="w-8 h-8 mb-2 mx-auto" />
              <div className="text-2xl font-bold mb-1">20+</div>
              <div className="text-sm text-blue-100">Premium Locations</div>
            </div>
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur">
              <Clock className="w-8 h-8 mb-2 mx-auto" />
              <div className="text-2xl font-bold mb-1">30+</div>
              <div className="text-sm text-blue-100">Pages of Intel</div>
            </div>
          </div>
          <p className="text-lg text-blue-100 mb-6">
            Want real-time alerts and AI-powered revenue analysis?<br />
            <strong>Upgrade to ON1ON.Live for just $47/month</strong>
          </p>
          <a
            href="/signup"
            className="inline-block bg-white text-blue-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-50 transition-colors"
          >
            Start Free Trial →
          </a>
        </div>
      </div>
    </div>
  );
}
