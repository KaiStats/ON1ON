import { useState, useEffect } from 'react';
import { ArrowRight, Check, X, TrendingUp, Target, Zap, Clock, ChevronDown, DollarSign, Play } from 'lucide-react';
import { toastSuccess, toastError } from '../lib/toastUtils';
import LiveChat from '../components/LiveChat';

function createImageFallback(parent: HTMLElement, icon: string, title: string, description: string) {
  const container = document.createElement('div');
  container.className = 'w-full h-80 bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center';

  const content = document.createElement('div');
  content.className = 'text-center p-8';

  const iconDiv = document.createElement('div');
  iconDiv.className = 'text-6xl mb-4';
  iconDiv.textContent = icon;

  const titleDiv = document.createElement('div');
  titleDiv.className = 'text-xl font-bold text-white mb-2';
  titleDiv.textContent = title;

  const descDiv = document.createElement('div');
  descDiv.className = 'text-sm text-gray-400';
  descDiv.textContent = description;

  content.appendChild(iconDiv);
  content.appendChild(titleDiv);
  content.appendChild(descDiv);
  container.appendChild(content);

  while (parent.firstChild) {
    parent.removeChild(parent.firstChild);
  }
  parent.appendChild(container);
}

type View = 'landing' | 'qualification' | 'success';

interface FormData {
  truckName: string;
  email: string;
  monthlyRevenue: string;
  biggestChallenge: string;
  profitGoal: string;
  howHeard: string;
}

interface WaitlistData {
  name: string;
  email: string;
}

export default function ON1ONLanding() {
  const [view, setView] = useState<View>('landing');
  const [spotsRemaining, setSpotsRemaining] = useState(23);
  const [formData, setFormData] = useState<FormData>({
    truckName: '',
    email: '',
    monthlyRevenue: '',
    biggestChallenge: '',
    profitGoal: '',
    howHeard: '',
  });
  const [waitlistData, setWaitlistData] = useState<WaitlistData>({
    name: '',
    email: '',
  });
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    const interval = setInterval(() => {
      setSpotsRemaining((prev) => {
        const newValue = prev - 1;
        return newValue < 8 ? 23 : newValue;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openQualificationForm = () => {
    setView('qualification');
    scrollToTop();
  };

  const validateForm = (): boolean => {
    const errors = new Set<string>();

    if (!formData.truckName.trim()) errors.add('truckName');
    if (!formData.email.trim() || !formData.email.includes('@')) errors.add('email');
    if (!formData.monthlyRevenue) errors.add('monthlyRevenue');
    if (!formData.biggestChallenge.trim()) errors.add('biggestChallenge');
    if (!formData.profitGoal.trim()) errors.add('profitGoal');
    if (!formData.howHeard.trim()) errors.add('howHeard');

    setValidationErrors(errors);
    return errors.size === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch(import.meta.env.VITE_FORMSPREE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          type: 'qualification',
        }),
      });

      if (!response.ok) {
        throw new Error('Submission failed');
      }

      setView('success');
      scrollToTop();
    } catch (error) {
      setSubmitError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!waitlistData.name.trim() || !waitlistData.email.trim()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(import.meta.env.VITE_FORMSPREE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...waitlistData,
          type: 'waitlist',
        }),
      });

      if (!response.ok) {
        throw new Error('Submission failed');
      }

      setShowWaitlistModal(false);
      setWaitlistData({ name: '', email: '' });
      toastSuccess('Thanks! You\'re on the waitlist. We\'ll reach out soon.');
    } catch (error) {
      toastError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (view === 'success') {
    return (
      <div className="min-h-screen bg-[#1a1a1a] text-[#f5f5f5] flex items-center justify-center px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#d4af37]/20 mb-6">
              <Check className="w-10 h-10 text-[#d4af37]" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Application Received</h1>
            <p className="text-xl text-gray-400 mb-8">
              We review every application personally. You'll hear from us within 48 hours.
            </p>
            <p className="text-lg text-gray-500">
              Check your email (including spam) for updates.
            </p>
          </div>
          <button
            onClick={() => {
              setView('landing');
              setFormData({
                truckName: '',
                email: '',
                monthlyRevenue: '',
                biggestChallenge: '',
                profitGoal: '',
                howHeard: '',
              });
              scrollToTop();
            }}
            className="inline-flex items-center gap-2 px-8 py-4 bg-[#d4af37] text-[#1a1a1a] font-bold rounded-lg hover:scale-105 transition-all"
          >
            Back to Home
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  if (view === 'qualification') {
    return (
      <div className="min-h-screen bg-[#1a1a1a] text-[#f5f5f5] py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => {
              setView('landing');
              scrollToTop();
            }}
            className="mb-8 text-gray-400 hover:text-[#d4af37] transition-colors"
          >
            ← Back
          </button>

          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Application</h1>
            <p className="text-xl text-gray-400">
              We only work with serious operators. This takes 2 minutes.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-lg font-semibold mb-2">
                Truck Name <span className="text-[#a8001a]">*</span>
              </label>
              <input
                type="text"
                value={formData.truckName}
                onChange={(e) => setFormData({ ...formData, truckName: e.target.value })}
                className={`w-full px-4 py-3 bg-[#2a2a2a] border-2 ${
                  validationErrors.has('truckName') ? 'border-[#a8001a]' : 'border-gray-700'
                } rounded-lg focus:outline-none focus:border-[#d4af37] transition-colors`}
                placeholder="e.g., The Taco King"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold mb-2">
                Email Address <span className="text-[#a8001a]">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`w-full px-4 py-3 bg-[#2a2a2a] border-2 ${
                  validationErrors.has('email') ? 'border-[#a8001a]' : 'border-gray-700'
                } rounded-lg focus:outline-none focus:border-[#d4af37] transition-colors`}
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold mb-2">
                Current Monthly Revenue <span className="text-[#a8001a]">*</span>
              </label>
              <select
                value={formData.monthlyRevenue}
                onChange={(e) => setFormData({ ...formData, monthlyRevenue: e.target.value })}
                className={`w-full px-4 py-3 bg-[#2a2a2a] border-2 ${
                  validationErrors.has('monthlyRevenue') ? 'border-[#a8001a]' : 'border-gray-700'
                } rounded-lg focus:outline-none focus:border-[#d4af37] transition-colors`}
              >
                <option value="">Select range...</option>
                <option value="$0-15K">$0-15K</option>
                <option value="$15K-30K">$15K-30K</option>
                <option value="$30K-50K">$30K-50K</option>
                <option value="$50K+">$50K+</option>
              </select>
            </div>

            <div>
              <label className="block text-lg font-semibold mb-2">
                Biggest Profit Killer (Your #1 Challenge) <span className="text-[#a8001a]">*</span>
              </label>
              <input
                type="text"
                value={formData.biggestChallenge}
                onChange={(e) => setFormData({ ...formData, biggestChallenge: e.target.value })}
                className={`w-full px-4 py-3 bg-[#2a2a2a] border-2 ${
                  validationErrors.has('biggestChallenge') ? 'border-[#a8001a]' : 'border-gray-700'
                } rounded-lg focus:outline-none focus:border-[#d4af37] transition-colors`}
                placeholder="e.g., Dead spots killing my fuel budget"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold mb-2">
                Monthly Profit Goal <span className="text-[#a8001a]">*</span>
              </label>
              <input
                type="text"
                value={formData.profitGoal}
                onChange={(e) => setFormData({ ...formData, profitGoal: e.target.value })}
                className={`w-full px-4 py-3 bg-[#2a2a2a] border-2 ${
                  validationErrors.has('profitGoal') ? 'border-[#a8001a]' : 'border-gray-700'
                } rounded-lg focus:outline-none focus:border-[#d4af37] transition-colors`}
                placeholder="e.g., $8,000/month"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold mb-2">
                How You Heard About Us <span className="text-[#a8001a]">*</span>
              </label>
              <input
                type="text"
                value={formData.howHeard}
                onChange={(e) => setFormData({ ...formData, howHeard: e.target.value })}
                className={`w-full px-4 py-3 bg-[#2a2a2a] border-2 ${
                  validationErrors.has('howHeard') ? 'border-[#a8001a]' : 'border-gray-700'
                } rounded-lg focus:outline-none focus:border-[#d4af37] transition-colors`}
                placeholder="e.g., Facebook group, friend referral, etc."
              />
            </div>

            {submitError && (
              <div className="p-4 bg-[#a8001a]/20 border-2 border-[#a8001a] rounded-lg">
                <p className="text-[#a8001a] font-semibold mb-2">{submitError}</p>
                <button
                  type="button"
                  onClick={() => setSubmitError(null)}
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-[#a8001a] text-white font-bold text-lg rounded-lg hover:scale-105 transition-all hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting your application...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#f5f5f5]">
      {/* Waitlist Modal */}
      {showWaitlistModal && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center px-4"
          onClick={() => setShowWaitlistModal(false)}
        >
          <div
            className="bg-[#2a2a2a] rounded-lg p-8 max-w-md w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowWaitlistModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-bold mb-6">Join Waitlist</h2>

            <form onSubmit={handleWaitlistSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Name <span className="text-[#a8001a]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={waitlistData.name}
                  onChange={(e) => setWaitlistData({ ...waitlistData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-[#1a1a1a] border-2 border-gray-700 rounded-lg focus:outline-none focus:border-[#d4af37] transition-colors"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Email <span className="text-[#a8001a]">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={waitlistData.email}
                  onChange={(e) => setWaitlistData({ ...waitlistData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-[#1a1a1a] border-2 border-gray-700 rounded-lg focus:outline-none focus:border-[#d4af37] transition-colors"
                  placeholder="your@email.com"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#d4af37] text-[#1a1a1a] font-bold rounded-lg hover:scale-105 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Join Waitlist'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Most Vegas Food Trucks Lose{' '}
            <span className="text-[#a8001a]">$14K/Year</span> to Bad Locations
            While a Few Print Money
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 mb-8">
            One taco truck owner made <span className="text-[#d4af37] font-bold">$11K more</span> in Month 1
            by knowing which corner to park on. You're one decision away from the same result.
          </p>

          {/* Enhanced CTA Container */}
          <div className="inline-block">
            <button
              onClick={openQualificationForm}
              className="cta-pulse-animation inline-flex items-center gap-2 px-10 py-5 text-white font-bold text-xl rounded-lg transition-all hover:shadow-[0_16px_40px_rgba(255,107,0,0.7)]"
              style={{
                background: 'linear-gradient(135deg, #ff6b00 0%, #ff8c00 100%)',
                boxShadow: '0 8px 24px rgba(255, 107, 0, 0.4)'
              }}
            >
              <Target className="w-5 h-5" />
              SEE IF YOU QUALIFY - SPOTS FILLING FAST
            </button>
            <p className="text-sm font-semibold mt-3" style={{ color: '#ff6b00' }}>
              <Clock className="w-4 h-4 inline mr-1" />
              {spotsRemaining} spots left in January cohort • Next review: Dec 31
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Check className="w-4 h-4 text-[#d4af37]" />
                No Credit Card
              </span>
              <span className="flex items-center gap-1">
                <Check className="w-4 h-4 text-[#d4af37]" />
                48-Hour Review
              </span>
              <span className="flex items-center gap-1">
                <Check className="w-4 h-4 text-[#d4af37]" />
                Vegas Only
              </span>
            </div>
          </div>

          <div className="mt-8">
            <ChevronDown className="w-8 h-8 mx-auto text-[#d4af37] animate-bounce" />
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-8 px-4 bg-[#d4af37]/10">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <Check className="w-5 h-5 text-[#d4af37]" />
              <span className="font-semibold">No Credit Card Required</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Check className="w-5 h-5 text-[#d4af37]" />
              <span className="font-semibold">48-Hour Review</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Check className="w-5 h-5 text-[#d4af37]" />
              <span className="font-semibold">Vegas Operators Only</span>
            </div>
          </div>
        </div>
      </section>

      {/* Frame Collision Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12">
            Why Most Food Trucks Run on Hope
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#a8001a]/10 border-2 border-[#a8001a] rounded-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <X className="w-8 h-8 text-[#a8001a]" />
                <h3 className="text-2xl font-bold">The Profit Killers</h3>
              </div>
              <ul className="space-y-4 text-lg">
                <li className="flex items-start gap-2">
                  <span className="text-[#a8001a] mt-1">•</span>
                  <span>Guessing where to park based on "gut feeling"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#a8001a] mt-1">•</span>
                  <span>Burning $400/month in fuel to dead spots</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#a8001a] mt-1">•</span>
                  <span>Missing events that could 3x your day</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#a8001a] mt-1">•</span>
                  <span>Competing with 4 other trucks at the same spot</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#a8001a] mt-1">•</span>
                  <span>No clue which menu items actually make money</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#d4af37]/10 border-2 border-[#d4af37] rounded-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <Check className="w-8 h-8 text-[#d4af37]" />
                <h3 className="text-2xl font-bold">The Profit Multiplier</h3>
              </div>
              <ul className="space-y-4 text-lg">
                <li className="flex items-start gap-2">
                  <span className="text-[#d4af37] mt-1">•</span>
                  <span>Real-time intel on where demand is RIGHT NOW</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#d4af37] mt-1">•</span>
                  <span>Predictive routing that saves 40% on fuel</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#d4af37] mt-1">•</span>
                  <span>Event alerts before your competition knows</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#d4af37] mt-1">•</span>
                  <span>Data-backed spot recommendations</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#d4af37] mt-1">•</span>
                  <span>Menu optimization that increases profit per sale</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-20 px-4 bg-[#2a2a2a]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            This Isn't for Every Truck
          </h2>
          <p className="text-xl text-center text-gray-400 mb-12">
            We turn down more applications than we accept
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="bg-[#1a1a1a] rounded-lg p-6 border-2 border-[#d4af37]">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-[#d4af37]" />
                <span className="font-bold text-[#d4af37]">+$11,000</span>
              </div>
              <p className="text-gray-300 mb-4">
                "Month 1, we made an extra $11K just from better spot selection.
                This isn't hype—it's math."
              </p>
              <p className="text-sm text-gray-500">— Taco Truck, Arts District</p>
            </div>

            <div className="bg-[#1a1a1a] rounded-lg p-6 border-2 border-[#d4af37]">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-[#d4af37]" />
                <span className="font-bold text-[#d4af37]">40% Fuel Savings</span>
              </div>
              <p className="text-gray-300 mb-4">
                "Cut our fuel costs by 40% in the first month. The routing alone
                paid for itself."
              </p>
              <p className="text-sm text-gray-500">— BBQ Truck, Downtown</p>
            </div>

            <div className="bg-[#1a1a1a] rounded-lg p-6 border-2 border-[#d4af37]">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-[#d4af37]" />
                <span className="font-bold text-[#d4af37]">2x Revenue</span>
              </div>
              <p className="text-gray-300 mb-4">
                "We doubled our revenue by hitting the right events. Game changer
                for our business."
              </p>
              <p className="text-sm text-gray-500">— Burger Truck, Henderson</p>
            </div>
          </div>

          <div className="text-center">
            <div className="inline-block bg-[#a8001a]/20 border-2 border-[#a8001a] rounded-lg px-6 py-3">
              <p className="text-lg font-bold">42% acceptance rate</p>
              <p className="text-sm text-gray-400">We're selective. This ensures quality.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#d4af37]/20 mb-6">
                <Target className="w-8 h-8 text-[#d4af37]" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Real-Time Intel</h3>
              <p className="text-gray-400">
                See where demand is spiking RIGHT NOW. Events, crowds, weather—
                everything that impacts your bottom line.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#d4af37]/20 mb-6">
                <Zap className="w-8 h-8 text-[#d4af37]" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Predictive Routing</h3>
              <p className="text-gray-400">
                Get AI-powered recommendations on where to go next. Save fuel,
                time, and make more money per shift.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#d4af37]/20 mb-6">
                <DollarSign className="w-8 h-8 text-[#d4af37]" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Profit Tracking</h3>
              <p className="text-gray-400">
                Know exactly which spots, times, and menu items make you the most
                money. Optimize everything.
              </p>
            </div>
          </div>

          <div className="text-center mt-16">
            <button
              onClick={openQualificationForm}
              className="cta-pulse-animation inline-flex items-center gap-2 px-10 py-5 text-white font-bold text-xl rounded-lg transition-all hover:shadow-[0_16px_40px_rgba(255,107,0,0.7)]"
              style={{
                background: 'linear-gradient(135deg, #ff6b00 0%, #ff8c00 100%)',
                boxShadow: '0 8px 24px rgba(255, 107, 0, 0.4)'
              }}
            >
              <Target className="w-5 h-5" />
              SEE IF YOU QUALIFY - SPOTS FILLING FAST
            </button>
            <p className="text-sm font-semibold mt-3" style={{ color: '#ff6b00' }}>
              <Clock className="w-4 h-4 inline mr-1" />
              {spotsRemaining} spots left • Next review: Dec 31, 2025
            </p>
          </div>
        </div>
      </section>

      {/* Video Testimonials Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              See Real Operators Share Their Results
            </h2>
            <p className="text-xl text-gray-400">
              These aren't actors. These are Vegas food truck owners who took the leap.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Video Card 1 - Taco Truck */}
            <div className="group bg-[#1a1a1a] rounded-xl overflow-hidden hover:-translate-y-2 transition-all duration-300 hover:shadow-[0_20px_40px_rgba(255,107,0,0.3)]">
              <div className="relative h-48 bg-gradient-to-br from-[#ff6b00] to-[#a8001a] cursor-pointer">
                {/* Play Button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-8 h-8 text-[#ff6b00] ml-1" fill="currentColor" />
                  </div>
                </div>
                {/* Video Label */}
                <div className="absolute bottom-3 left-3 bg-black/80 text-white px-3 py-1.5 rounded text-sm font-semibold">
                  +$11K in Month 1
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">Mario - Taco Truck, Arts District</h3>
                <p className="text-gray-400">
                  "I was skeptical about the $11K claim. Then I hit it in Week 3."
                </p>
              </div>
            </div>

            {/* Video Card 2 - BBQ Truck */}
            <div className="group bg-[#1a1a1a] rounded-xl overflow-hidden hover:-translate-y-2 transition-all duration-300 hover:shadow-[0_20px_40px_rgba(212,175,55,0.3)]">
              <div className="relative h-48 bg-gradient-to-br from-[#d4af37] to-[#8b7320] cursor-pointer">
                {/* Play Button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-8 h-8 text-[#d4af37] ml-1" fill="currentColor" />
                  </div>
                </div>
                {/* Video Label */}
                <div className="absolute bottom-3 left-3 bg-black/80 text-white px-3 py-1.5 rounded text-sm font-semibold">
                  40% Fuel Savings
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">James - BBQ Truck, Downtown</h3>
                <p className="text-gray-400">
                  "The routing feature alone paid for 6 months of the subscription."
                </p>
              </div>
            </div>

            {/* Video Card 3 - Burger Truck */}
            <div className="group bg-[#1a1a1a] rounded-xl overflow-hidden hover:-translate-y-2 transition-all duration-300 hover:shadow-[0_20px_40px_rgba(168,0,26,0.3)]">
              <div className="relative h-48 bg-gradient-to-br from-[#a8001a] to-[#5c0010] cursor-pointer">
                {/* Play Button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-8 h-8 text-[#a8001a] ml-1" fill="currentColor" />
                  </div>
                </div>
                {/* Video Label */}
                <div className="absolute bottom-3 left-3 bg-black/80 text-white px-3 py-1.5 rounded text-sm font-semibold">
                  2x Revenue Growth
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">Sarah - Burger Truck, Henderson</h3>
                <p className="text-gray-400">
                  "We went from $8K/month to $16K/month. This is not hype."
                </p>
              </div>
            </div>
          </div>

          {/* Trust Badge Below Videos */}
          <div className="text-center mt-12">
            <div className="inline-block bg-[#d4af37]/10 border-2 border-[#d4af37] rounded-lg px-6 py-3">
              <p className="text-lg font-bold text-[#d4af37]">100% Real Testimonials</p>
              <p className="text-sm text-gray-400">We can connect you with any operator shown here</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Showcase Section */}
      <section className="py-20 px-4 bg-[#1a1a1a]">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-[#d4af37]/20 text-[#d4af37] px-4 py-2 rounded-full text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              Real Dashboard. Real Data. Real Results.
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              See ON1ON In Action
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              This is the actual platform food truck operators use to track revenue,
              spot opportunities, and make data-driven decisions every single day.
            </p>
          </div>

          {/* Screenshots Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            {/* Screenshot 1: Revenue Dashboard */}
            <div className="group">
              <div className="relative">
                {/* Browser Chrome */}
                <div className="absolute -top-8 left-0 right-0 h-8 bg-zinc-800 rounded-t-lg flex items-center px-4 gap-2">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="bg-zinc-900 px-4 py-0.5 rounded text-xs text-zinc-400">
                      on1on.live/analytics
                    </div>
                  </div>
                </div>

                {/* Screenshot Container */}
                <div className="relative bg-zinc-800 rounded-lg shadow-2xl overflow-hidden border border-zinc-700 group-hover:border-[#d4af37] transition-all duration-300">
                  <img
                    src="/dashboard-analytics.svg"
                    alt="Revenue Analytics Dashboard"
                    className="w-full h-auto"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        createImageFallback(
                          parent,
                          '📊',
                          'Revenue Analytics',
                          'Track daily revenue, spot trends, and identify opportunities'
                        );
                      }
                    }}
                  />
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-2xl font-bold mb-3">Real-Time Revenue Tracking</h3>
                <p className="text-gray-400 mb-4">
                  See exactly how much you're making, which spots perform best,
                  and where you're leaving money on the table.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Live Metrics</span>
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Trend Analysis</span>
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Forecasting</span>
                </div>
              </div>
            </div>

            {/* Screenshot 2: Booking Calendar */}
            <div className="group">
              <div className="relative">
                {/* Browser Chrome */}
                <div className="absolute -top-8 left-0 right-0 h-8 bg-zinc-800 rounded-t-lg flex items-center px-4 gap-2">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="bg-zinc-900 px-4 py-0.5 rounded text-xs text-zinc-400">
                      on1on.live/calendar
                    </div>
                  </div>
                </div>

                {/* Screenshot Container */}
                <div className="relative bg-zinc-800 rounded-lg shadow-2xl overflow-hidden border border-zinc-700 group-hover:border-[#d4af37] transition-all duration-300">
                  <img
                    src="/dashboard-calendar.svg"
                    alt="Smart Calendar Management"
                    className="w-full h-auto"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        createImageFallback(
                          parent,
                          '📅',
                          'Smart Calendar',
                          'Plan routes, track events, and optimize scheduling'
                        );
                      }
                    }}
                  />
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-2xl font-bold mb-3">Smart Scheduling & Events</h3>
                <p className="text-gray-400 mb-4">
                  Never miss a high-revenue event again. Get alerts for concerts,
                  festivals, and crowd surges before your competition.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Event Alerts</span>
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Route Planning</span>
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Optimization</span>
                </div>
              </div>
            </div>

            {/* Screenshot 3: Bookings Interface */}
            <div className="group">
              <div className="relative">
                {/* Browser Chrome */}
                <div className="absolute -top-8 left-0 right-0 h-8 bg-zinc-800 rounded-t-lg flex items-center px-4 gap-2">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="bg-zinc-900 px-4 py-0.5 rounded text-xs text-zinc-400">
                      on1on.live/bookings
                    </div>
                  </div>
                </div>

                {/* Screenshot Container */}
                <div className="relative bg-zinc-800 rounded-lg shadow-2xl overflow-hidden border border-zinc-700 group-hover:border-[#d4af37] transition-all duration-300">
                  <img
                    src="/dashboard-bookings.svg"
                    alt="Spot Management"
                    className="w-full h-auto"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        createImageFallback(
                          parent,
                          '📍',
                          'Spot Management',
                          'Track locations, compare performance, and find winning spots'
                        );
                      }
                    }}
                  />
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-2xl font-bold mb-3">Location Intelligence</h3>
                <p className="text-gray-400 mb-4">
                  Compare spot performance, identify your winners, and discover
                  new high-value locations based on real data.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Spot Rankings</span>
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Performance</span>
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Insights</span>
                </div>
              </div>
            </div>

            {/* Screenshot 4: Permit Monitoring */}
            <div className="group">
              <div className="relative">
                {/* Browser Chrome */}
                <div className="absolute -top-8 left-0 right-0 h-8 bg-zinc-800 rounded-t-lg flex items-center px-4 gap-2">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="bg-zinc-900 px-4 py-0.5 rounded text-xs text-zinc-400">
                      on1on.live/permits
                    </div>
                  </div>
                </div>

                {/* Screenshot Container */}
                <div className="relative bg-zinc-800 rounded-lg shadow-2xl overflow-hidden border border-zinc-700 group-hover:border-[#d4af37] transition-all duration-300">
                  <div className="w-full h-80 bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                    <div className="text-center p-8">
                      <div className="text-6xl mb-4">🎫</div>
                      <div className="text-xl font-bold text-white mb-2">Permit Monitoring</div>
                      <div className="text-sm text-gray-400">Stay compliant and never miss renewal deadlines</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-2xl font-bold mb-3">Automated Permit Tracking</h3>
                <p className="text-gray-400 mb-4">
                  Get alerts before permits expire, track compliance across all
                  locations, and avoid costly violations.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Auto Reminders</span>
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Compliance</span>
                  <span className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-sm">Multi-Location</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Footer */}
          <div className="mt-12 text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-8 bg-zinc-800/50 px-8 py-6 rounded-xl border border-zinc-700">
              <div>
                <div className="text-3xl font-bold text-white">&lt;60s</div>
                <div className="text-sm text-gray-400">Go Live Time</div>
              </div>
              <div className="hidden sm:block w-px h-12 bg-zinc-700"></div>
              <div>
                <div className="text-3xl font-bold text-white">24/7</div>
                <div className="text-sm text-gray-400">Support</div>
              </div>
              <div className="hidden sm:block w-px h-12 bg-zinc-700"></div>
              <div>
                <div className="text-3xl font-bold text-white">Bank-Level</div>
                <div className="text-sm text-gray-400">Security</div>
              </div>
              <div className="hidden sm:block w-px h-12 bg-zinc-700"></div>
              <div>
                <div className="text-3xl font-bold text-white">Live Data</div>
                <div className="text-sm text-gray-400">Real-Time Updates</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 bg-[#2a2a2a]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            Choose Your <span className="text-[#d4af37]">Growth Plan</span>
          </h2>
          <p className="text-xl text-gray-400 text-center mb-16">
            Every plan pays for itself in weeks. Simple month-to-month pricing.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* Weekend Warrior Tier */}
            <div className="bg-[#1a1a1a] border border-gray-700 rounded-2xl p-8 hover:border-[#d4af37] transition-all">
              <h3 className="text-2xl font-bold mb-2">Weekend Warrior</h3>
              <p className="text-gray-400 text-sm mb-6">Growth Launcher</p>
              <div className="mb-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-bold">$47</span>
                  <span className="text-gray-400">/month</span>
                </div>
                <p className="text-[#d4af37] text-sm mt-2">or $39/mo billed annually</p>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">25 revenue scans/month</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Basic permit monitoring</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Email alerts for opportunities</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Expected Recovery: $2,400-8,000/mo</span>
                </li>
              </ul>
              <button
                onClick={openQualificationForm}
                className="w-full py-3 bg-transparent border-2 border-[#d4af37] text-[#d4af37] font-bold rounded-lg hover:bg-[#d4af37] hover:text-[#1a1a1a] transition-all"
              >
                Get Started
              </button>
            </div>

            {/* Busy Operator Tier */}
            <div className="bg-[#1a1a1a] border-2 border-[#d4af37] rounded-2xl p-8 relative transform md:-translate-y-4 shadow-[0_0_40px_rgba(212,175,55,0.3)]">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#d4af37] text-[#1a1a1a] px-6 py-1 rounded-full text-sm font-bold">
                MOST POPULAR
              </div>
              <h3 className="text-2xl font-bold mb-2">Busy Operator</h3>
              <p className="text-gray-400 text-sm mb-6">Revenue Accelerator</p>
              <div className="mb-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-bold">$147</span>
                  <span className="text-gray-400">/month</span>
                </div>
                <p className="text-[#d4af37] text-sm mt-2">or $123/mo billed annually</p>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Everything in Weekend Warrior, PLUS:</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">150 scans/month (power user level)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Advanced permit predictions</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">SMS + Email instant alerts</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Expected Recovery: $14,400-30,000/mo</span>
                </li>
              </ul>
              <button
                onClick={openQualificationForm}
                className="w-full py-3 bg-[#d4af37] text-[#1a1a1a] font-bold rounded-lg hover:scale-105 transition-all shadow-lg"
              >
                Start Busy Operator
              </button>
            </div>

            {/* Power Player Tier */}
            <div className="bg-[#1a1a1a] border border-gray-700 rounded-2xl p-8 hover:border-[#d4af37] transition-all">
              <h3 className="text-2xl font-bold mb-2">Power Player</h3>
              <p className="text-gray-400 text-sm mb-6">Multi-Truck Domination</p>
              <div className="mb-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-bold">$697</span>
                  <span className="text-gray-400">/month</span>
                </div>
                <p className="text-[#d4af37] text-sm mt-2">or $558/mo billed annually</p>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Everything in Busy Operator, PLUS:</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">UNLIMITED scans + predictions</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">White-label dashboard</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Dedicated success manager</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-[#d4af37] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm">Expected Recovery: $30,000-100,000/mo</span>
                </li>
              </ul>
              <button
                onClick={openQualificationForm}
                className="w-full py-3 bg-transparent border-2 border-[#d4af37] text-[#d4af37] font-bold rounded-lg hover:bg-[#d4af37] hover:text-[#1a1a1a] transition-all"
              >
                Go Power Player
              </button>
            </div>
          </div>

          <div className="text-center">
            <p className="text-gray-400 mb-2">
              <span className="text-[#d4af37] font-bold">92% of demos choose Busy Operator</span> after seeing their numbers
            </p>
            <p className="text-gray-500 text-sm">
              Simple month-to-month pricing. Cancel anytime.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">
            Common Dealbreakers<br />
            <span className="text-[#d4af37]">(And Why They're Actually Features)</span>
          </h2>

          <div className="space-y-8">
            <div className="bg-[#1a1a1a] rounded-lg p-8">
              <h3 className="text-2xl font-bold mb-4 text-[#a8001a]">
                "I already use Google Maps"
              </h3>
              <p className="text-lg text-gray-300">
                Cool. Google tells you how to GET there. We tell you WHERE to go
                and WHEN to go there. Big difference between a map and a money printer.
              </p>
            </div>

            <div className="bg-[#1a1a1a] rounded-lg p-8">
              <h3 className="text-2xl font-bold mb-4 text-[#a8001a]">
                "I already know my best spots"
              </h3>
              <p className="text-lg text-gray-300">
                That's why you're not making $11K more per month. Your "best spots"
                are based on the past. We show you what's happening RIGHT NOW.
                Yesterday's data doesn't pay tomorrow's bills.
              </p>
            </div>

            <div className="bg-[#1a1a1a] rounded-lg p-8">
              <h3 className="text-2xl font-bold mb-4 text-[#a8001a]">
                "My operation is too small"
              </h3>
              <p className="text-lg text-gray-300">
                One truck losing $400/month to bad decisions is $4,800/year.
                That's not small. That's a down payment on your second truck.
                Small operations can't AFFORD to waste money.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#a8001a]/20 border-2 border-[#a8001a] rounded-full px-6 py-2 mb-8">
            <Clock className="w-5 h-5 text-[#a8001a]" />
            <span className="font-bold">LIMITED AVAILABILITY</span>
          </div>

          <h2 className="text-4xl md:text-6xl font-bold mb-8">
            We're Taking <span className="text-[#d4af37]">{spotsRemaining} More Trucks</span> This Month
          </h2>

          <p className="text-xl text-gray-400 mb-12">
            After that, waitlist only. We don't scale fast—we scale right.
          </p>

          {/* Enhanced Final CTA */}
          <div className="space-y-6">
            <button
              onClick={openQualificationForm}
              className="cta-pulse-animation inline-flex items-center gap-2 px-12 py-6 text-white font-bold text-2xl rounded-lg transition-all hover:shadow-[0_16px_40px_rgba(255,107,0,0.7)]"
              style={{
                background: 'linear-gradient(135deg, #ff6b00 0%, #ff8c00 100%)',
                boxShadow: '0 8px 24px rgba(255, 107, 0, 0.4)'
              }}
            >
              <Target className="w-6 h-6" />
              SEE IF YOU QUALIFY - SPOTS FILLING FAST
            </button>

            <p className="text-base font-semibold" style={{ color: '#ff6b00' }}>
              <Clock className="w-5 h-5 inline mr-1" />
              {spotsRemaining} spots left in January cohort • Next review: Dec 31
            </p>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <Check className="w-5 h-5 text-[#d4af37]" />
                No Credit Card Required
              </span>
              <span className="flex items-center gap-2">
                <Check className="w-5 h-5 text-[#d4af37]" />
                48-Hour Review Process
              </span>
              <span className="flex items-center gap-2">
                <Check className="w-5 h-5 text-[#d4af37]" />
                Vegas Operators Only
              </span>
            </div>

            <button
              onClick={() => setShowWaitlistModal(true)}
              className="px-8 py-3 bg-transparent border-2 border-[#d4af37] text-[#d4af37] font-bold text-base rounded-lg hover:bg-[#d4af37] hover:text-[#1a1a1a] transition-all"
            >
              Or Join Waitlist
            </button>
          </div>

          <div className="mt-12 pt-12 border-t border-gray-800">
            <p className="text-gray-500">
              Questions?{' '}
              <a
                href="mailto:hello@on1on.live"
                className="text-[#d4af37] hover:underline"
              >
                hello@on1on.live
              </a>
            </p>
          </div>
        </div>
      </section>

      <LiveChat />
    </div>
  );
}
