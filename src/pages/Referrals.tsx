import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../lib/routes';
import { supabase } from '../lib/supabase';
import { toastSuccess, toastError } from '../lib/toastUtils';
import { Share2, Copy, Check, DollarSign, Users, TrendingUp, Gift, ArrowLeft, LogOut } from 'lucide-react';

interface ReferralCode {
  id: string;
  code: string;
  total_referrals: number;
  successful_referrals: number;
  is_active: boolean;
}

interface Referral {
  id: string;
  referred_email: string | null;
  status: string;
  bonus_amount: number;
  created_at: string;
  converted_at: string | null;
}

interface ReferralPayout {
  id: string;
  amount: number;
  status: string;
  created_at: string;
  processed_at: string | null;
}

export default function Referrals() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [referralCode, setReferralCode] = useState<ReferralCode | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [payouts, setPayouts] = useState<ReferralPayout[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  useEffect(() => {
    if (user) {
      loadReferralData();
    }
  }, [user]);

  const loadReferralData = async () => {
    try {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('id', user?.id)
        .maybeSingle();

      if (!profile) return;

      const [codeResult, referralsResult, payoutsResult] = await Promise.all([
        supabase
          .from('referral_codes')
          .select('*')
          .eq('user_id', profile.id)
          .maybeSingle(),
        supabase
          .from('referrals')
          .select('*')
          .eq('referrer_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('referral_payouts')
          .select('*')
          .eq('referrer_id', profile.id)
          .order('created_at', { ascending: false })
      ]);

      if (codeResult.data) {
        setReferralCode(codeResult.data);
        const baseUrl = window.location.origin;
        setShareUrl(`${baseUrl}/signup?ref=${codeResult.data.code}`);
      }

      if (referralsResult.data) {
        setReferrals(referralsResult.data);
      }

      if (payoutsResult.data) {
        setPayouts(payoutsResult.data);
      }
    } catch (error) {
      console.error('Error loading referral data:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRequestPayout = async () => {
    if (!user || !profile) return;

    const confirmed = window.confirm(
      `Request payout of $${totalEarnings.toFixed(2)}?\n\nYour payout will be processed within 3-5 business days and sent to your registered payment method.`
    );
    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('referral_payouts')
        .insert({
          referrer_id: profile.id,
          amount: Math.floor(totalEarnings * 100),
          status: 'pending',
        });

      if (error) throw error;

      toastSuccess('Payout request submitted successfully! You will receive confirmation via email.');
      loadReferralData();
    } catch (error) {
      console.error('Error requesting payout:', error);
      toastError('Failed to request payout. Please try again or contact support.');
    }
  };

  const totalEarnings = referrals
    .filter(r => r.status === 'paid')
    .reduce((sum, r) => sum + r.bonus_amount, 0) / 100;

  const pendingEarnings = referrals
    .filter(r => r.status === 'active')
    .reduce((sum, r) => sum + r.bonus_amount, 0) / 100;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00FF88] mx-auto mb-4"></div>
          <p className="text-gray-300">Loading referral data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <nav className="bg-[#0a0a0a]/80 backdrop-blur-sm border-b border-[#00FF88]/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex items-center gap-2 text-white hover:text-[#00FF88] transition-colors"
          >
            <ArrowLeft size={20} />
            <span className="font-semibold">Back to Dashboard</span>
          </button>
          <div className="flex items-center gap-4">
            <div className="text-2xl font-black text-white">ON1ON.LIVE</div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-white mb-2">
            Referral <span className="text-[#00FF88]">Program</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Earn $500 for every food truck you refer who signs up
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-[#00FF88]" size={24} />
              <span className="text-gray-400 text-sm font-semibold">Total Referrals</span>
            </div>
            <div className="text-3xl font-black text-white">
              {referralCode?.total_referrals || 0}
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="text-[#00D9FF]" size={24} />
              <span className="text-gray-400 text-sm font-semibold">Successful</span>
            </div>
            <div className="text-3xl font-black text-white">
              {referralCode?.successful_referrals || 0}
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FFD700]/30 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="text-[#FFD700]" size={24} />
              <span className="text-gray-400 text-sm font-semibold">Total Earned</span>
            </div>
            <div className="text-3xl font-black text-white">
              ${totalEarnings.toLocaleString()}
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FF6B35]/30 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Gift className="text-[#FF6B35]" size={24} />
              <span className="text-gray-400 text-sm font-semibold">Pending</span>
            </div>
            <div className="text-3xl font-black text-white">
              ${pendingEarnings.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#00FF88]/10 to-[#00D9FF]/10 border-2 border-[#00FF88] rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Share2 className="text-[#00FF88]" size={28} />
            <h2 className="text-2xl font-black text-white">Your Referral Link</h2>
          </div>

          <div className="bg-[#0a0a0a]/50 rounded-xl p-4 mb-4 border border-[#00FF88]/30">
            <div className="text-sm text-gray-400 mb-2">Your unique referral code:</div>
            <div className="text-3xl font-black text-[#00FF88] mb-4 tracking-wider">
              {referralCode?.code}
            </div>
            <div className="text-sm text-gray-400 mb-2">Share this link:</div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={shareUrl}
                readOnly
                className="flex-1 bg-[#1a1a2e] border border-[#00FF88]/30 rounded-lg px-4 py-3 text-white font-mono text-sm"
              />
              <button
                onClick={copyToClipboard}
                className="bg-[#00FF88] text-black px-6 py-3 rounded-lg font-bold hover:bg-[#00D9FF] transition-all flex items-center gap-2 whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check size={20} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy size={20} />
                    Copy Link
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-[#1a1a2e]/50 rounded-lg p-4 border border-[#00D9FF]/20">
            <h3 className="text-white font-bold mb-2">How it works:</h3>
            <ol className="list-decimal list-inside space-y-2 text-gray-300 text-sm">
              <li>Share your referral link with other Vegas food truck operators</li>
              <li>When they sign up and complete their first month, they get started</li>
              <li>After 30 days of active subscription, you earn $500</li>
              <li>Request payout once earnings reach $500 minimum</li>
              <li>Get paid via Stripe or account credit</li>
            </ol>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-2xl p-6">
            <h2 className="text-2xl font-black text-white mb-4">Recent Referrals</h2>

            {referrals.length === 0 ? (
              <div className="text-center py-8">
                <Users className="text-gray-600 mx-auto mb-3" size={48} />
                <p className="text-gray-400">No referrals yet</p>
                <p className="text-gray-500 text-sm mt-2">
                  Start sharing your link to earn rewards!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {referrals.map((referral) => (
                  <div
                    key={referral.id}
                    className="bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#00D9FF]/20"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-semibold">
                        {referral.referred_email || 'Pending signup'}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          referral.status === 'paid'
                            ? 'bg-[#00FF88]/20 text-[#00FF88]'
                            : referral.status === 'active'
                            ? 'bg-[#FFD700]/20 text-[#FFD700]'
                            : 'bg-gray-700 text-gray-400'
                        }`}
                      >
                        {referral.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">
                        {new Date(referral.created_at).toLocaleDateString()}
                      </span>
                      <span className="text-[#00FF88] font-bold">
                        ${(referral.bonus_amount / 100).toFixed(0)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FFD700]/30 rounded-2xl p-6">
            <h2 className="text-2xl font-black text-white mb-4">Payout History</h2>

            {payouts.length === 0 ? (
              <div className="text-center py-8">
                <DollarSign className="text-gray-600 mx-auto mb-3" size={48} />
                <p className="text-gray-400">No payouts yet</p>
                <p className="text-gray-500 text-sm mt-2">
                  Payouts are processed after $500 minimum
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {payouts.map((payout) => (
                  <div
                    key={payout.id}
                    className="bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#FFD700]/20"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-bold">
                        ${(payout.amount / 100).toFixed(2)}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          payout.status === 'completed'
                            ? 'bg-[#00FF88]/20 text-[#00FF88]'
                            : payout.status === 'processing'
                            ? 'bg-[#00D9FF]/20 text-[#00D9FF]'
                            : payout.status === 'failed'
                            ? 'bg-[#FF006E]/20 text-[#FF006E]'
                            : 'bg-gray-700 text-gray-400'
                        }`}
                      >
                        {payout.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-400">
                      {new Date(payout.created_at).toLocaleDateString()}
                      {payout.processed_at && (
                        <span className="ml-2">
                          • Processed {new Date(payout.processed_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {totalEarnings >= 500 && (
              <button
                onClick={handleRequestPayout}
                className="w-full mt-6 bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-black font-bold text-lg px-6 py-4 rounded-xl hover:shadow-[0_0_30px_rgba(255,215,0,0.5)] transition-all active:scale-95"
              >
                Request Payout
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
