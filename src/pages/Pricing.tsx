import React, { useState, useEffect } from 'react';
import {
  Check,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  FileText,
  Flame,
  Crown,
  Shield,
  Clock,
  CreditCard,
  TrendingDown,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PRODUCT_PRICES } from '../config/stripeConfig';
import { initiateCheckout, checkProductOwnership } from '../services/checkout';

interface ProductOwnership {
  revenueAuditor: boolean;
  permitPredictor: boolean;
  eventBlueprint: boolean;
  bundle: boolean;
}

interface PricingProps {
  onNavigateToSignup?: () => void;
  onNavigateToLogin?: () => void;
}

const Pricing: React.FC<PricingProps> = ({ onNavigateToSignup, onNavigateToLogin }) => {
  const { user } = useAuth();
  const [ownership, setOwnership] = useState<ProductOwnership>({
    revenueAuditor: false,
    permitPredictor: false,
    eventBlueprint: false,
    bundle: false,
  });
  const [loading, setLoading] = useState(false);
  const [checkingProduct, setCheckingProduct] = useState<string | null>(null);

  useEffect(() => {
    const checkOwnership = async () => {
      if (!user) return;

      try {
        const [revenueAuditor, permitPredictor, eventBlueprint, bundle] = await Promise.all([
          checkProductOwnership(user.id, 'revenueAuditor'),
          checkProductOwnership(user.id, 'permitPredictor'),
          checkProductOwnership(user.id, 'eventBlueprint'),
          checkProductOwnership(user.id, 'bundle'),
        ]);

        setOwnership({
          revenueAuditor,
          permitPredictor,
          eventBlueprint,
          bundle,
        });
      } catch (error) {
        console.error('Error checking ownership:', error);
      }
    };

    checkOwnership();
  }, [user]);

  const handlePurchase = async (productKey: string) => {
    if (!user) {
      if (onNavigateToSignup) {
        onNavigateToSignup();
      } else {
        window.location.href = '/signup?redirect=/pricing';
      }
      return;
    }

    if (ownership[productKey as keyof ProductOwnership]) {
      alert('You already own this product!');
      return;
    }

    setCheckingProduct(productKey);
    setLoading(true);

    try {
      await initiateCheckout(productKey, user.id, user.email || '');
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to initiate checkout. Please try again.');
    } finally {
      setLoading(false);
      setCheckingProduct(null);
    }
  };

  const products = [
    {
      key: 'revenueAuditor',
      badge: 'Most Popular for New Trucks',
      badgeColor: 'bg-green-500',
      icon: <Sparkles className="w-8 h-8 text-green-600" />,
      iconBg: 'bg-green-100',
      title: 'Revenue Leak Auditor',
      price: PRODUCT_PRICES.revenueAuditor.price,
      description: PRODUCT_PRICES.revenueAuditor.description,
      features: [
        'Upload 3 photos of your truck',
        'Find $5K-$15K in hidden revenue',
        'Specific fixes with ROI calculations',
        'Instant AI analysis (60 seconds)',
      ],
      buttonText: 'Get Started',
      buttonColor: 'bg-green-600 hover:bg-green-700',
    },
    {
      key: 'permitPredictor',
      badge: 'Highest ROI',
      badgeColor: 'bg-blue-500',
      icon: <Target className="w-8 h-8 text-blue-600" />,
      iconBg: 'bg-blue-100',
      title: 'Permit Predictor',
      price: PRODUCT_PRICES.permitPredictor.price,
      description: PRODUCT_PRICES.permitPredictor.description,
      features: [
        '8-question assessment',
        '87% approval accuracy',
        'Save $300+ in rejection fees',
        'Personalized action plan',
      ],
      buttonText: 'Check My Odds',
      buttonColor: 'bg-blue-600 hover:bg-blue-700',
    },
    {
      key: 'eventBlueprint',
      badge: 'Save Time & Money',
      badgeColor: 'bg-purple-500',
      icon: <FileText className="w-8 h-8 text-purple-600" />,
      iconBg: 'bg-purple-100',
      title: 'Event Blueprint',
      price: PRODUCT_PRICES.eventBlueprint.price,
      description: PRODUCT_PRICES.eventBlueprint.description,
      features: [
        '40+ Vegas events database',
        'Application templates',
        'Life is Beautiful, EDC, more',
        'Generate in 30 seconds',
      ],
      buttonText: 'Get Access',
      buttonColor: 'bg-purple-600 hover:bg-purple-700',
      disabled: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Choose Your Plan</h1>
          <p className="text-xl text-gray-600">Start optimizing your food truck business today</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {products.map((product) => {
            const owned = ownership[product.key as keyof ProductOwnership];
            const isLoading = checkingProduct === product.key;

            return (
              <div
                key={product.key}
                className="bg-white rounded-2xl shadow-lg p-8 border-2 border-gray-200 hover:border-gray-300 transition-all relative"
              >
                <div className={`inline-block ${product.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full mb-4`}>
                  {product.badge}
                </div>

                <div className={`${product.iconBg} w-16 h-16 rounded-xl flex items-center justify-center mb-4`}>
                  {product.icon}
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-2">{product.title}</h3>
                <p className="text-gray-600 mb-4">{product.description}</p>

                <div className="mb-6">
                  <span className="text-5xl font-bold text-gray-900">${product.price}</span>
                  <span className="text-gray-600 ml-2">one-time</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {product.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                {owned ? (
                  <button
                    disabled
                    className="w-full bg-gray-100 text-gray-600 font-semibold py-4 px-6 rounded-xl flex items-center justify-center cursor-not-allowed"
                  >
                    <Check className="w-5 h-5 mr-2" />
                    You own this
                  </button>
                ) : (
                  <button
                    onClick={() => !product.disabled && handlePurchase(product.key)}
                    disabled={product.disabled || isLoading}
                    className={`w-full ${product.buttonColor} text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center transition-colors ${
                      product.disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        {product.buttonText}
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mb-12">
          <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF006E] rounded-3xl shadow-[0_0_60px_rgba(255,107,53,0.5)] p-10 border-4 border-[#00FF88] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full -ml-24 -mb-24"></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="bg-[#00FF88] text-black text-sm font-bold px-4 py-2 rounded-full inline-block">
                  BEST VALUE - Save $144
                </div>
                <Flame className="w-12 h-12 text-[#00FF88]" />
              </div>

              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="bg-gradient-to-br from-[#00FF88] to-[#00D9FF] w-20 h-20 rounded-2xl flex items-center justify-center mb-4">
                    <Crown className="w-10 h-10 text-black" />
                  </div>
                  <h3 className="text-4xl font-bold text-white mb-2">Empire Starter Bundle</h3>
                  <p className="text-white/90 text-lg">Everything you need to dominate Vegas</p>
                </div>

                <div className="text-right">
                  <div className="text-white text-lg line-through opacity-75">$741</div>
                  <div className="text-6xl font-bold text-white mb-2">$597</div>
                  <div className="bg-[#00FF88] text-black text-sm font-bold px-3 py-1 rounded-full inline-block">
                    Save $144!
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="flex items-center text-white mb-2">
                    <Check className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Revenue Leak Auditor</span>
                  </div>
                  <p className="text-orange-100 text-sm pl-7">$197 value</p>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="flex items-center text-white mb-2">
                    <Check className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Permit Predictor</span>
                  </div>
                  <p className="text-orange-100 text-sm pl-7">$297 value</p>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="flex items-center text-white mb-2">
                    <Check className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Event Blueprint</span>
                  </div>
                  <p className="text-orange-100 text-sm pl-7">$247 value</p>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="flex items-center text-white mb-2">
                    <Check className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Priority Support</span>
                  </div>
                  <p className="text-orange-100 text-sm pl-7">Exclusive</p>
                </div>
              </div>

              {ownership.bundle ? (
                <button
                  disabled
                  className="w-full bg-white text-orange-600 font-bold py-5 px-8 rounded-xl flex items-center justify-center text-lg cursor-not-allowed"
                >
                  <Check className="w-6 h-6 mr-2" />
                  You have full access
                </button>
              ) : (
                <button
                  onClick={() => handlePurchase('bundle')}
                  disabled={loading && checkingProduct === 'bundle'}
                  className="w-full bg-white text-orange-600 font-bold py-5 px-8 rounded-xl hover:bg-orange-50 transition-colors flex items-center justify-center text-lg shadow-xl"
                >
                  {loading && checkingProduct === 'bundle' ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600 mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      Get Bundle Now
                      <ArrowRight className="w-6 h-6 ml-2" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">What Operators Are Saying</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Marcus Rodriguez</p>
                  <p className="text-sm text-gray-600">Tacos El Gordo</p>
                </div>
              </div>
              <p className="text-gray-700 italic">"This paid for itself in 2 weeks. Found issues I never would have seen on my own."</p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                  <Sparkles className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Sarah Kim</p>
                  <p className="text-sm text-gray-600">Seoul Bowl</p>
                </div>
              </div>
              <p className="text-gray-700 italic">"Found $8,400 I was leaving on the table. The ROI calculator was spot on."</p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mr-4">
                  <Target className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">James Carter</p>
                  <p className="text-sm text-gray-600">BBQ Boss</p>
                </div>
              </div>
              <p className="text-gray-700 italic">"87% approval rate is legit. Saved me from applying to 3 events I would've been rejected from."</p>
            </div>
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">Frequently Asked Questions</h2>
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <div className="flex items-start">
                <Shield className="w-6 h-6 text-green-600 mr-4 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">What if I don't find revenue leaks?</h3>
                  <p className="text-gray-700">
                    100% money back guarantee. If our AI doesn't identify at least $2,000 in recoverable revenue, we'll refund your purchase. No questions asked.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <div className="flex items-start">
                <Clock className="w-6 h-6 text-blue-600 mr-4 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">How long does analysis take?</h3>
                  <p className="text-gray-700">
                    60-90 seconds for a complete report. Our AI analyzes your photos instantly and generates a detailed revenue optimization plan with specific dollar amounts.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <div className="flex items-start">
                <CreditCard className="w-6 h-6 text-purple-600 mr-4 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Do you take credit cards?</h3>
                  <p className="text-gray-700">
                    Yes, we use Stripe for secure payment processing. We accept all major credit cards, debit cards, and digital wallets. Your payment information is encrypted and secure.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <div className="flex items-start">
                <TrendingDown className="w-6 h-6 text-orange-600 mr-4 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Can I upgrade later?</h3>
                  <p className="text-gray-700">
                    Absolutely. You can upgrade to the bundle at any time and only pay the difference. If you've purchased individual products, we'll credit those amounts toward the bundle price.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center text-gray-600 text-sm">
          <p className="mb-2">Secure payment processing powered by Stripe</p>
          <p>Questions? Email us at support@on1on.live</p>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
