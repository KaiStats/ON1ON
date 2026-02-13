import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { X, DollarSign, Upload, TrendingUp, Loader2, CheckCircle } from 'lucide-react';

interface RevenueDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export default function RevenueDataModal({ isOpen, onClose, onComplete }: RevenueDataModalProps) {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'input' | 'complete'>('input');

  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(profile?.monthly_revenue || 5000);
  const [operatingDays, setOperatingDays] = useState<number>(22);
  const [averageDailySales, setAverageDailySales] = useState<number>(
    profile?.monthly_revenue ? Math.round(profile.monthly_revenue / 22) : 227
  );

  const handleRevenueChange = (value: number) => {
    setMonthlyRevenue(value);
    setAverageDailySales(Math.round(value / operatingDays));
  };

  const handleOperatingDaysChange = (value: number) => {
    setOperatingDays(value);
    setAverageDailySales(Math.round(monthlyRevenue / value));
  };

  const handleSave = async () => {
    if (monthlyRevenue <= 0) {
      setError('Please enter a valid monthly revenue');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (user?.id) {
        const { error: updateError } = await supabase
          .from('user_profiles')
          .update({
            monthly_revenue: monthlyRevenue,
            operating_days_per_month: operatingDays,
          } as any)
          .eq('id', user.id);

        if (updateError) {
          console.error('Error updating profile:', updateError);
          setError('Failed to save revenue data. Please try again.');
          setLoading(false);
          return;
        }
      }

      setStep('complete');
      setTimeout(() => {
        onComplete();
      }, 1500);
    } catch (err) {
      console.error('Error saving revenue data:', err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  if (step === 'complete') {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 max-w-md w-full border border-[#00FF88]/30 text-center">
          <div className="flex items-center justify-center mb-4">
            <CheckCircle className="w-16 h-16 text-[#00FF88] animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Revenue Data Saved!</h2>
          <p className="text-gray-400">
            Your revenue data has been saved successfully. Our AI will use this to provide better recommendations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 max-w-2xl w-full border border-[#00D9FF]/30 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-lg p-2">
              <DollarSign size={24} className="text-black" />
            </div>
            <h2 className="text-2xl font-bold text-white">Connect Your Sales Data</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition rounded-lg hover:bg-white/5"
            aria-label="Close modal"
          >
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-lg p-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-6">
          <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <TrendingUp className="text-[#00D9FF] flex-shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-white text-sm font-semibold mb-1">Why we need this data</p>
                <p className="text-gray-400 text-sm">
                  Your revenue data helps our AI provide accurate recommendations and identify revenue opportunities specific to your business.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-4">
              What's your approximate monthly revenue?
            </label>
            <div className="space-y-4">
              <input
                type="range"
                min="0"
                max="50000"
                step="500"
                value={monthlyRevenue}
                onChange={(e) => handleRevenueChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#00FF88]"
              />
              <div className="text-center">
                <p className="text-4xl font-bold text-[#00FF88]">
                  ${monthlyRevenue.toLocaleString()}
                </p>
                <p className="text-sm text-gray-400 mt-1">per month</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-4">
              How many days per month do you operate?
            </label>
            <div className="space-y-4">
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={operatingDays}
                onChange={(e) => handleOperatingDaysChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#00D9FF]"
              />
              <div className="text-center">
                <p className="text-4xl font-bold text-[#00D9FF]">
                  {operatingDays}
                </p>
                <p className="text-sm text-gray-400 mt-1">days per month</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0a0a0a]/50 border border-[#00FF88]/20 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Average Daily Sales:</span>
              <span className="text-white font-bold text-lg">
                ${averageDailySales.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-700 pt-6">
            <div className="flex items-start gap-3 mb-4 text-sm text-gray-400">
              <Upload size={16} className="flex-shrink-0 mt-0.5" />
              <p>
                <strong className="text-white">Coming Soon:</strong> Direct POS integration and CSV upload.
                For now, enter your approximate monthly revenue and we'll help you optimize from there.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-6 rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>Save Revenue Data</span>
                  <CheckCircle size={20} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
