import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  Shield,
  Lock,
  CreditCard,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Zap,
  Star,
  BadgeCheck,
  RefreshCcw,
} from 'lucide-react';

interface PlanDetails {
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  priceId: { monthly: string; annual: string };
}

const plans: Record<string, PlanDetails> = {
  starter: {
    name: 'Starter',
    monthlyPrice: 47,
    annualPrice: 470,
    features: [
      '10 revenue scans per month',
      'Competitor monitoring',
      'Market intelligence',
      'Quick wins dashboard',
      'Email support (24 hours)',
      'Mobile app access',
    ],
    priceId: {
      monthly: 'price_1ScFYMCsDPaGs8pl6WCBovDb',
      annual: 'price_1ScHjrCsDPaGs8plf0CSTHFX',
    },
  },
  pro: {
    name: 'Pro',
    monthlyPrice: 147,
    annualPrice: 1470,
    features: [
      'Unlimited revenue scans',
      'Advanced competitor alerts',
      'Success tracking',
      'Weekly revenue reports',
      'Performance tracking',
      'Priority email support (6 hours)',
      'Up to 20 tracking goals',
    ],
    priceId: {
      monthly: 'price_1ScFa1CsDPaGs8plnkPJ03vG',
      annual: 'price_1ScHhmCsDPaGs8plSZfo7zJJ',
    },
  },
  enterprise: {
    name: 'Enterprise',
    monthlyPrice: 397,
    annualPrice: 3970,
    features: [
      'Everything in Pro',
      'Predictive modeling',
      'Cross-location learning',
      'Up to 5 locations',
      'Priority phone support (2 hours)',
      'Monthly strategy calls',
      'White-glove onboarding',
    ],
    priceId: {
      monthly: 'price_enterprise_monthly',
      annual: 'price_enterprise_annual',
    },
  },
};

const faqs = [
  { q: 'Can I cancel anytime?', a: 'Yes, you can cancel your subscription at any time. No long-term contracts or cancellation fees.' },
  { q: 'Is there a free trial?', a: 'We offer a free revenue scan so you can see the value before subscribing. No credit card required for the free scan.' },
  { q: 'What payment methods do you accept?', a: 'We accept all major credit cards (Visa, Mastercard, Amex, Discover) through our secure Stripe payment processor.' },
  { q: 'Can I switch plans later?', a: 'Absolutely. You can upgrade or downgrade your plan at any time. Changes take effect at your next billing cycle.' },
  { q: 'Is my payment information secure?', a: 'Yes. We use Stripe for payment processing, which is PCI DSS Level 1 certified — the highest level of security certification.' },
];

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const planKey = searchParams.get('plan')?.toLowerCase() || '';
  const billingParam = searchParams.get('billing') as 'monthly' | 'annual' | null;
  const [billing, setBilling] = useState<'monthly' | 'annual'>(billingParam === 'annual' ? 'annual' : 'monthly');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const plan = plans[planKey];

  useEffect(() => {
    if (!plan) {
      navigate('/pricing');
    }
  }, [plan, navigate]);

  if (!plan) {
    return null;
  }

  const price = billing === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
  const monthlyEquivalent = billing === 'annual' ? Math.round(plan.annualPrice / 12) : plan.monthlyPrice;
  const annualSavings = billing === 'annual' ? (plan.monthlyPrice * 12 - plan.annualPrice) : 0;
  const savingsPercent = billing === 'annual' ? Math.round((annualSavings / (plan.monthlyPrice * 12)) * 100) : 0;

  const handleSubscribe = async () => {
    setIsProcessing(true);
    try {
      const priceId = billing === 'monthly' ? plan.priceId.monthly : plan.priceId.annual;
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId,
          successUrl: `${window.location.origin}/dashboard?checkout=success`,
          cancelUrl: `${window.location.origin}/checkout?plan=${planKey}&billing=${billing}`,
        }),
      });
      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      }
    } catch {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/pricing')}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Pricing
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Plan Details (left) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{plan.name} Plan</h1>
                  <p className="text-sm text-gray-500">AI-powered revenue optimization</p>
                </div>
              </div>

              {/* Billing Toggle */}
              <div className="flex items-center justify-center gap-3 p-3 bg-gray-50 rounded-lg mb-6">
                <button
                  onClick={() => setBilling('monthly')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    billing === 'monthly' ? 'bg-orange-500 text-white' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBilling('annual')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                    billing === 'annual' ? 'bg-orange-500 text-white' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Annual
                  {savingsPercent > 0 && billing !== 'annual' && (
                    <span className="bg-green-100 text-green-700 text-xs px-1.5 py-0.5 rounded-full">Save {savingsPercent}%</span>
                  )}
                </button>
              </div>

              {/* Price Display */}
              <div className="text-center mb-6">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold text-gray-900">${price}</span>
                  <span className="text-gray-500">/{billing === 'monthly' ? 'mo' : 'yr'}</span>
                </div>
                {billing === 'annual' && (
                  <p className="text-sm text-green-600 mt-1">
                    ${monthlyEquivalent}/mo · Save ${annualSavings}/year
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* FAQ */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Frequently Asked Questions</h2>
              <div className="space-y-2">
                {faqs.map((faq, i) => (
                  <div key={i} className="border border-gray-100 rounded-lg overflow-hidden">
                    <button
                      className="w-full flex items-center justify-between p-4 text-left text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors"
                      onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                    >
                      {faq.q}
                      {expandedFaq === i ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                    </button>
                    {expandedFaq === i && (
                      <div className="px-4 pb-4 text-sm text-gray-600">{faq.a}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Checkout Sidebar (right) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">{plan.name} Plan ({billing})</span>
                <span className="font-medium text-gray-900">${price}</span>
              </div>
              {billing === 'annual' && annualSavings > 0 && (
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-green-600">Annual discount</span>
                  <span className="text-green-600 font-medium">-${annualSavings}</span>
                </div>
              )}
              <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between font-semibold">
                <span className="text-gray-900">Total</span>
                <span className="text-gray-900">${price}/{billing === 'monthly' ? 'mo' : 'yr'}</span>
              </div>

              <button
                onClick={handleSubscribe}
                disabled={isProcessing}
                className="w-full mt-6 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Subscribe Now
                  </>
                )}
              </button>

              {/* Trust Badges */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                  <RefreshCcw className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-green-800">30-Day Money-Back Guarantee</p>
                    <p className="text-xs text-green-600">No questions asked</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>SSL Encrypted</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" />
                    <span>PCI Compliant</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    <span>Stripe Secure</span>
                  </div>
                </div>
              </div>

              {/* Star Ratings */}
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-1 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-gray-600">
                  "ON1ON paid for itself in the first week. Found $800/mo in revenue leaks."
                </p>
                <p className="text-xs text-gray-400 mt-1">— Maria R., Vegas Taco Queen</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
