import { useNavigate, useLocation } from 'react-router-dom';
import { Crown, Shield, Star } from 'lucide-react';
import { useState, useMemo, memo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createCheckoutSession } from '../lib/stripe';
import { SUBSCRIPTION_PRICES } from '../config/stripeConfig';
import { supabase } from '../lib/supabase';
import AccessibleModal from './AccessibleModal';

type TierName = 'starter' | 'pro' | 'enterprise' | 'autopilot';

interface CalculationBreakdown {
  betterLocations?: { daily: number; monthly: number };
  reducedWaste?: { daily: number; monthly: number };
  eventOpportunities?: { monthly: number };
  competitorIntel?: { monthly: number };
  teamEfficiency?: { monthly: number };
  dynamicPricing?: { monthly: number };
  autoOptimization?: { monthly: number };
  multiLocationOptimization?: { daily: number };
  fleetWideWaste?: { daily: number };
  aiOptimizedRoutes?: { daily: number };
  predictiveInventory?: { daily: number };
  total: { min: number; max: number };
}

const PricingSection = memo(function PricingSection() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [loading, setLoading] = useState<TierName | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [showCalculationModal, setShowCalculationModal] = useState(false);
  const [selectedTier] = useState<TierName>('pro');

  const calculationBreakdowns: Record<TierName, CalculationBreakdown> = useMemo(() => ({
    starter: {
      betterLocations: { daily: 20, monthly: 400 },
      reducedWaste: { daily: 13, monthly: 267 },
      eventOpportunities: { monthly: 133 },
      total: { min: 400, max: 800 }
    },
    pro: {
      betterLocations: { daily: 40, monthly: 800 },
      reducedWaste: { daily: 27, monthly: 533 },
      eventOpportunities: { monthly: 867 },
      competitorIntel: { monthly: 300 },
      total: { min: 1200, max: 2500 }
    },
    enterprise: {
      multiLocationOptimization: { daily: 100 },
      fleetWideWaste: { daily: 67 },
      eventOpportunities: { monthly: 2000 },
      teamEfficiency: { monthly: 1000 },
      total: { min: 3000, max: 6000 }
    },
    autopilot: {
      aiOptimizedRoutes: { daily: 167 },
      predictiveInventory: { daily: 100 },
      eventOpportunities: { monthly: 3000 },
      dynamicPricing: { monthly: 2000 },
      autoOptimization: { monthly: 2000 },
      total: { min: 5000, max: 10000 }
    }
  }), []);

  const handleSubscriptionCheckout = async (tier: TierName) => {
    if (!user) {
      navigate('/signup');
      return;
    }

    setLoading(tier);
    setError(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        throw new Error('No active session');
      }

      const priceConfig = SUBSCRIPTION_PRICES[tier][billingPeriod];
      const currentUrl = window.location.origin;

      const { url } = await createCheckoutSession(
        {
          price_id: priceConfig.priceId,
          success_url: `${currentUrl}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${currentUrl}/#pricing`,
          mode: 'subscription'
        },
        sessionData.session.access_token
      );

      if (url) {
        window.location.href = url;
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError('Failed to start checkout. Please try again or contact support.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <section id="pricing" className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="absolute inset-0 opacity-10" aria-hidden="true">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Real-World <span className="text-[#00FF88]">Success Stories</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-6">
            See exactly how operators like you transformed their business in 30 days
          </p>

          <div className="max-w-3xl mx-auto mb-8">
            <div className="bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 border-2 border-[#00FF88] rounded-xl p-6">
              <div className="flex items-center justify-center gap-3 mb-2">
                <Shield className="text-[#00FF88]" size={24} aria-hidden="true" />
                <h3 className="text-xl font-black text-white">30-Day ROI Guarantee</h3>
              </div>
              <p className="text-gray-300">
                Make back your subscription in 30 days or get <span className="text-[#00FF88] font-bold">100% refunded + $50</span>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mb-2">
            <button
              onClick={() => setBillingPeriod('monthly')}
              aria-pressed={billingPeriod === 'monthly'}
              className={`px-6 py-3 rounded-lg font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] ${
                billingPeriod === 'monthly'
                  ? 'bg-[#00FF88] text-black'
                  : 'bg-white/10 text-gray-400 hover:bg-white/20'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod('annual')}
              aria-pressed={billingPeriod === 'annual'}
              className={`px-6 py-3 rounded-lg font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] ${
                billingPeriod === 'annual'
                  ? 'bg-[#00FF88] text-black'
                  : 'bg-white/10 text-gray-400 hover:bg-white/20'
              }`}
            >
              Annual
              <span className="ml-2 text-xs">(Save 2 months)</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="max-w-4xl mx-auto mb-8 bg-red-500/10 border border-red-500 rounded-xl p-4 text-center" role="alert">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* The Weekend Warrior - Starter */}
          <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#00D9FF]/30 hover:border-[#00FF88]/50 hover:shadow-[0_0_40px_rgba(0,255,136,0.3)] hover:-translate-y-1 transition-all duration-300">
            <div className="mb-6">
              <h3 className="text-2xl font-black text-white mb-2">The Weekend Warrior</h3>
              <p className="text-gray-400 text-sm">Part-time operator making $2,000-4,000/month, testing the system</p>
            </div>

            <div className="mb-6 space-y-4">
              <div>
                <div className="text-sm font-bold text-gray-400 mb-3">Before ON1ON</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Monthly Revenue</span>
                    <span className="text-white font-semibold">$3,000/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Events</span>
                    <span className="text-white font-semibold">8-10 events/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Time Wasted</span>
                    <span className="text-white font-semibold">12 hrs/month on admin</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#00FF88]/10 border border-[#00FF88] rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-white">Invested In</span>
                  <div className="text-right">
                    <div className="text-[#00FF88] font-bold">Starter</div>
                    <div className="text-sm text-gray-300">{billingPeriod === 'monthly' ? '$47/month' : '$470/year'}</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm font-bold text-[#00FF88] mb-3">60 Days Later...</div>
                <div className="bg-gradient-to-r from-[#00FF88]/5 to-[#00D9FF]/5 border border-[#00FF88]/30 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Monthly Revenue</span>
                    <span className="text-[#00FF88] font-bold">$3,150/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Events</span>
                    <span className="text-[#00FF88] font-bold">9 events/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Time Saved</span>
                    <span className="text-[#00FF88] font-bold">3 hrs back/month</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-700 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Revenue Increase</span>
                  <span className="text-white font-semibold">+$150/month (+5%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Time Value</span>
                  <span className="text-white font-semibold">Not yet monetized</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Monthly Gain</span>
                  <span className="text-[#00FF88] font-bold text-lg">$150</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-700">
                  <span className="text-white font-bold">ROI</span>
                  <span className="text-[#00FF88] font-black text-2xl">3.2x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payback Time</span>
                  <span className="text-white font-semibold">9 days</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSubscriptionCheckout('starter')}
              disabled={loading !== null}
              className="w-full font-bold py-4 px-6 min-h-[48px] rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black shadow-[0_0_20px_rgba(0,217,255,0.3)] hover:shadow-[0_0_30px_rgba(0,217,255,0.5)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a]"
              aria-label={loading === 'starter' ? 'Processing Starter plan checkout' : 'Start with Starter plan'}
              aria-busy={loading === 'starter'}
            >
              {loading === 'starter' ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" aria-hidden="true"></span>
                  Processing...
                </span>
              ) : (
                'Start Your Story'
              )}
            </button>
          </div>

          {/* The Busy Operator - Pro */}
          <div className="relative lg:-mt-8 lg:mb-8 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border-2 border-[#FFD700] shadow-[0_0_60px_rgba(255,215,0,0.4)] hover:border-[#00FF88]/50 hover:shadow-[0_0_80px_rgba(0,255,136,0.4)] hover:-translate-y-1 transition-all duration-300">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#FF6B35] to-[#FF006E] text-white text-xs font-bold px-6 py-2 rounded-full shadow-lg z-10 flex items-center gap-2">
              <Star size={14} />
              MOST POPULAR
            </div>

            <div className="mb-6">
              <h3 className="text-2xl font-black text-white mb-2">The Busy Operator</h3>
              <p className="text-gray-400 text-sm">Full-time solo operator making $4,000-8,000/month, daily routes</p>
            </div>

            <div className="mb-6 space-y-4">
              <div>
                <div className="text-sm font-bold text-gray-400 mb-3">Before ON1ON</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Monthly Revenue</span>
                    <span className="text-white font-semibold">$6,000/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Events</span>
                    <span className="text-white font-semibold">15-18 events/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Time Wasted</span>
                    <span className="text-white font-semibold">20 hrs/month</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#00FF88]/10 border border-[#00FF88] rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-white">Invested In</span>
                  <div className="text-right">
                    <div className="text-[#00FF88] font-bold">Pro</div>
                    <div className="text-sm text-gray-300">{billingPeriod === 'monthly' ? '$147/month' : '$1,470/year'}</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm font-bold text-[#00FF88] mb-3">60 Days Later...</div>
                <div className="bg-gradient-to-r from-[#00FF88]/5 to-[#00D9FF]/5 border border-[#00FF88]/30 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Monthly Revenue</span>
                    <span className="text-[#00FF88] font-bold">$6,900/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Events</span>
                    <span className="text-[#00FF88] font-bold">16-18 events/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Time Saved</span>
                    <span className="text-[#00FF88] font-bold">8 hrs back/month</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-700 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Revenue Increase</span>
                  <span className="text-white font-semibold">+$900/month (+15%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Time Value</span>
                  <span className="text-white font-semibold">8 hours worth $300</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Monthly Gain</span>
                  <span className="text-[#00FF88] font-bold text-lg">$950</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-700">
                  <span className="text-white font-bold">ROI</span>
                  <span className="text-[#00FF88] font-black text-2xl">6.5x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payback Time</span>
                  <span className="text-white font-semibold">5 days</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSubscriptionCheckout('pro')}
              disabled={loading !== null}
              className="w-full font-bold py-4 px-6 min-h-[48px] rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black shadow-[0_0_30px_rgba(0,255,136,0.5)] hover:shadow-[0_0_40px_rgba(0,255,136,0.7)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a]"
              aria-label={loading === 'pro' ? 'Processing Pro plan checkout' : 'Start with Pro plan'}
              aria-busy={loading === 'pro'}
            >
              {loading === 'pro' ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" aria-hidden="true"></span>
                  Processing...
                </span>
              ) : (
                'Start Your Story'
              )}
            </button>
          </div>

          {/* The Power Player - Enterprise */}
          <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#00D9FF]/30 hover:border-[#00FF88]/50 hover:shadow-[0_0_40px_rgba(0,255,136,0.3)] hover:-translate-y-1 transition-all duration-300">
            <div className="mb-6">
              <h3 className="text-2xl font-black text-white mb-2">The Power Player</h3>
              <p className="text-gray-400 text-sm">Multi-truck operation ready to dominate the market</p>
            </div>

            <div className="mb-6 space-y-4">
              <div>
                <div className="text-sm font-bold text-gray-400 mb-3">Before ON1ON</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Monthly Revenue</span>
                    <span className="text-white font-semibold">$45,000/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Events</span>
                    <span className="text-white font-semibold">25+ events/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Time Wasted</span>
                    <span className="text-white font-semibold">60 hrs/month managing logistics</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#00FF88]/10 border border-[#00FF88] rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-white">Invested In</span>
                  <div className="text-right">
                    <div className="text-[#00FF88] font-bold">Enterprise</div>
                    <div className="text-sm text-gray-300">{billingPeriod === 'monthly' ? '$397/month' : '$3,970/year'}</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm font-bold text-[#00FF88] mb-3">90 Days Later...</div>
                <div className="bg-gradient-to-r from-[#00FF88]/5 to-[#00D9FF]/5 border border-[#00FF88]/30 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Monthly Revenue</span>
                    <span className="text-[#00FF88] font-bold">$48,500/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Events</span>
                    <span className="text-[#00FF88] font-bold">27+ events/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Time Saved</span>
                    <span className="text-[#00FF88] font-bold">20 hrs back/month</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-700 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Revenue Increase</span>
                  <span className="text-white font-semibold">+$3,500/month (+8%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Time Value</span>
                  <span className="text-white font-semibold">20 hours worth $1,200</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Monthly Gain</span>
                  <span className="text-[#00FF88] font-bold text-lg">$3,100</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-700">
                  <span className="text-white font-bold">ROI</span>
                  <span className="text-[#00FF88] font-black text-2xl">7.8x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payback Time</span>
                  <span className="text-white font-semibold">4 days</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSubscriptionCheckout('enterprise')}
              disabled={loading !== null}
              className="w-full font-bold py-4 px-6 min-h-[48px] rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black shadow-[0_0_20px_rgba(0,217,255,0.3)] hover:shadow-[0_0_30px_rgba(0,217,255,0.5)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a]"
              aria-label={loading === 'enterprise' ? 'Processing Enterprise plan checkout' : 'Start with Enterprise plan'}
              aria-busy={loading === 'enterprise'}
            >
              {loading === 'enterprise' ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" aria-hidden="true"></span>
                  Processing...
                </span>
              ) : (
                'Start Your Story'
              )}
            </button>
          </div>

          {/* The Autopilot Empire - Autopilot */}
          <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#00D9FF]/30 hover:border-[#00FF88]/50 hover:shadow-[0_0_40px_rgba(0,255,136,0.3)] hover:-translate-y-1 transition-all duration-300">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-black text-xs font-bold px-6 py-2 rounded-full shadow-lg z-10 flex items-center gap-2">
              <Crown size={14} />
              PREMIUM TIER
            </div>

            <div className="mb-6">
              <h3 className="text-2xl font-black text-white mb-2">The Autopilot Empire</h3>
              <p className="text-gray-400 text-sm">Serious operator ready for hands-free revenue growth</p>
            </div>

            <div className="mb-6 space-y-4">
              <div>
                <div className="text-sm font-bold text-gray-400 mb-3">Before ON1ON</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Monthly Revenue</span>
                    <span className="text-white font-semibold">$60,000/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Events</span>
                    <span className="text-white font-semibold">30+ events/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Time Wasted</span>
                    <span className="text-white font-semibold">80 hrs/month managing everything</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#00FF88]/10 border border-[#00FF88] rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-white">Invested In</span>
                  <div className="text-right">
                    <div className="text-[#00FF88] font-bold">Autopilot</div>
                    <div className="text-sm text-gray-300">{billingPeriod === 'monthly' ? '$697/month' : '$6,970/year'}</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm font-bold text-[#00FF88] mb-3">90 Days Later...</div>
                <div className="bg-gradient-to-r from-[#00FF88]/5 to-[#00D9FF]/5 border border-[#00FF88]/30 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Monthly Revenue</span>
                    <span className="text-[#00FF88] font-bold">$66,000/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Events</span>
                    <span className="text-[#00FF88] font-bold">35+ events/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Time Saved</span>
                    <span className="text-[#00FF88] font-bold">40 hrs back/month</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-700 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Revenue Increase</span>
                  <span className="text-white font-semibold">+$6,000/month (+10%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Time Value</span>
                  <span className="text-white font-semibold">40 hours worth $3,000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Monthly Gain</span>
                  <span className="text-[#00FF88] font-bold text-lg">$6,300</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-700">
                  <span className="text-white font-bold">ROI</span>
                  <span className="text-[#00FF88] font-black text-2xl">9.0x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payback Time</span>
                  <span className="text-white font-semibold">3 days</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSubscriptionCheckout('autopilot')}
              disabled={loading !== null}
              className="w-full font-bold py-4 px-6 min-h-[48px] rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black shadow-[0_0_20px_rgba(0,217,255,0.3)] hover:shadow-[0_0_30px_rgba(0,217,255,0.5)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a]"
              aria-label={loading === 'autopilot' ? 'Processing Autopilot plan checkout' : 'Start with Autopilot plan'}
              aria-busy={loading === 'autopilot'}
            >
              {loading === 'autopilot' ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" aria-hidden="true"></span>
                  Processing...
                </span>
              ) : (
                'Start Your Story'
              )}
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto mb-12 text-center">
          <h3 className="text-3xl font-black text-white mb-4">
            Which Story Will Be Yours?
          </h3>
          <p className="text-gray-300 text-lg mb-6">
            Every operator starts somewhere. Our AI adapts to your level and scales with you.
          </p>
          <button
            onClick={() => {
              if (onNavigateToSignUp) {
                onNavigateToSignUp();
              } else {
                window.location.href = '/signup';
              }
            }}
            className="inline-flex items-center justify-center px-8 py-4 text-lg font-bold bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black rounded-xl shadow-[0_0_30px_rgba(0,255,136,0.4)] hover:shadow-[0_0_50px_rgba(0,255,136,0.6)] transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
            aria-label="Start your success story with ON1ON"
          >
            Start Your Success Story
          </button>
        </div>

        <div className="max-w-4xl mx-auto mb-8 text-center">
          <p className="text-gray-300 text-lg mb-2">
            <span className="text-[#00FF88] font-bold">Join the Vegas Beta</span> - First 25 operators get founding member pricing
          </p>
          <p className="text-gray-400">
            Simple month-to-month pricing. Cancel anytime.
          </p>
        </div>

        <div className="max-w-4xl mx-auto mb-12 text-center">
          <p className="text-xs text-gray-500 leading-relaxed">
            <span className="font-semibold text-gray-400">ROI Estimates Explained:</span> Expected recovery figures represent potential monthly revenue gains based on Vegas market data analysis. Your actual results will depend on factors including your current pricing, menu offerings, event participation, and how quickly you implement our recommendations. These are opportunities identified by our AI—not guaranteed income.
          </p>
        </div>

        <div className="max-w-4xl mx-auto mb-12 text-center">
          <p className="text-gray-300 text-lg mb-2">
            <span className="text-[#00FF88] font-bold">Join the Vegas Beta Program</span> - Help build the perfect tool
          </p>
          <p className="text-xl text-white font-bold">
            Looking for: <span className="text-[#00FF88]">First 25 founding members</span>
          </p>
        </div>

        <div className="max-w-5xl mx-auto mb-12">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88] rounded-2xl p-8 shadow-[0_0_40px_rgba(0,255,136,0.2)]">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Shield className="text-[#00FF88]" size={40} aria-hidden="true" />
              <h3 className="text-3xl font-black text-white">Transparent Pricing, Real Results</h3>
            </div>
            <p className="text-gray-300 text-lg mb-6 text-center">
              No hidden fees, no long-term contracts. Just powerful AI working for your business.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div className="bg-[#0a0a0a]/50 rounded-xl p-6 border border-[#00FF88]/30">
                <h4 className="text-xl font-bold text-white mb-3">Month-to-Month</h4>
                <p className="text-gray-300">
                  Cancel anytime. No contracts, no commitments. Pay only for the months you use.
                </p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-6 border border-[#00D9FF]/30">
                <h4 className="text-xl font-bold text-white mb-3">No Hidden Fees</h4>
                <p className="text-gray-300">
                  What you see is what you pay. Clear, upfront pricing with no surprise charges.
                </p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-6 border border-[#FF006E]/30">
                <h4 className="text-xl font-bold text-white mb-3">Risk-Free Demo</h4>
                <p className="text-gray-300">
                  See your numbers before you commit. No credit card required for demo.
                </p>
              </div>
            </div>

            <div className="text-center text-[#00FF88] text-lg font-bold">
              Join the Vegas Beta - First 25 founding members
            </div>
          </div>
        </div>
      </div>

      <AccessibleModal
        isOpen={showCalculationModal}
        onClose={() => setShowCalculationModal(false)}
        title={`How We Calculate ${selectedTier.charAt(0).toUpperCase() + selectedTier.slice(1)} Recovery`}
        ariaLabel="Revenue recovery calculation breakdown"
      >
        <div className="space-y-4 mb-6">
          {selectedTier === 'starter' && (
            <>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Better Location Choices</span>
                  <span className="text-[#00FF88] font-bold">$40-60/day</span>
                </div>
                <p className="text-sm text-gray-400">AI identifies high-traffic spots you're missing × 30 days = $1,200-1,800/mo</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Reduced Food Waste</span>
                  <span className="text-[#00FF88] font-bold">$30-50/day</span>
                </div>
                <p className="text-sm text-gray-400">Better demand forecasting × 30 days = $900-1,500/mo</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Event Opportunities</span>
                  <span className="text-[#00FF88] font-bold">$500-1,000/mo</span>
                </div>
                <p className="text-sm text-gray-400">Email alerts for 2-4 high-value events per month</p>
              </div>
            </>
          )}

          {selectedTier === 'pro' && (
            <>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Better Location Choices</span>
                  <span className="text-[#00FF88] font-bold">$60-80/day</span>
                </div>
                <p className="text-sm text-gray-400">Daily AI recommendations × 30 days = $1,800-2,400/mo</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Reduced Food Waste</span>
                  <span className="text-[#00FF88] font-bold">$40-60/day</span>
                </div>
                <p className="text-sm text-gray-400">Demand forecasting + prep recommendations = $1,200-1,800/mo</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Event Intelligence</span>
                  <span className="text-[#00FF88] font-bold">$1,500-2,000/mo</span>
                </div>
                <p className="text-sm text-gray-400">SMS alerts + weekly strategy = 4-6 events captured</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Competitor Tracking</span>
                  <span className="text-[#00FF88] font-bold">$500-800/mo</span>
                </div>
                <p className="text-sm text-gray-400">Avoid saturated spots, find underserved areas</p>
              </div>
            </>
          )}

          {selectedTier === 'enterprise' && (
            <>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Multi-Location Optimization</span>
                  <span className="text-[#00FF88] font-bold">$100/day/truck</span>
                </div>
                <p className="text-sm text-gray-400">5 trucks × $100/day × 30 days = $3,000-6,000/mo</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Fleet-Wide Waste Reduction</span>
                  <span className="text-[#00FF88] font-bold">$60/day/truck</span>
                </div>
                <p className="text-sm text-gray-400">Coordinated inventory management = $1,800-3,000/mo</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Event Opportunities</span>
                  <span className="text-[#00FF88] font-bold">$3,000-5,000/mo</span>
                </div>
                <p className="text-sm text-gray-400">Multiple trucks at premium events</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Team Efficiency</span>
                  <span className="text-[#00FF88] font-bold">$2,000-3,000/mo</span>
                </div>
                <p className="text-sm text-gray-400">Centralized dispatch, route optimization, data-driven decisions</p>
              </div>
            </>
          )}

          {selectedTier === 'autopilot' && (
            <>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">AI-Optimized Routes</span>
                  <span className="text-[#00FF88] font-bold">$150/day</span>
                </div>
                <p className="text-sm text-gray-400">Full automation finds peak opportunities = $4,500-6,000/mo</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Predictive Inventory</span>
                  <span className="text-[#00FF88] font-bold">$80/day</span>
                </div>
                <p className="text-sm text-gray-400">Zero waste, perfect prep amounts = $2,400-3,500/mo</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Dynamic Pricing</span>
                  <span className="text-[#00FF88] font-bold">$3,000-5,000/mo</span>
                </div>
                <p className="text-sm text-gray-400">Auto-adjust prices based on demand, competition, weather</p>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 font-semibold">Auto-Optimization</span>
                  <span className="text-[#00FF88] font-bold">$5,000-8,000/mo</span>
                </div>
                <p className="text-sm text-gray-400">AI handles everything: routes, pricing, inventory, events</p>
              </div>
            </>
          )}
        </div>

        <div className="bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 border border-[#00FF88] rounded-xl p-6">
          <div className="flex justify-between items-center">
            <span className="text-white font-bold text-lg">Total Expected Recovery</span>
            <span className="text-[#00FF88] text-2xl font-black">
              ${calculationBreakdowns[selectedTier].total.min.toLocaleString()}-${calculationBreakdowns[selectedTier].total.max.toLocaleString()}/mo
            </span>
          </div>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          Based on Vegas market data analysis and AI projections
        </p>
      </AccessibleModal>
    </section>
  );
});

export default PricingSection;
