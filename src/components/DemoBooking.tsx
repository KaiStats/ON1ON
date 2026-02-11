import { InlineWidget, PopupButton, useCalendlyEventListener } from 'react-calendly';
import { useEffect, useState } from 'react';
import { createDemoBooking } from '../lib/database/queries';
import DemoInquiryForm from './DemoInquiryForm';
import { useAuth } from '../contexts/AuthContext';

export default function DemoBooking() {
  const CALENDLY_URL = import.meta.env.VITE_CALENDLY_URL || "https://calendly.com/on1on";
  const [rootElement, setRootElement] = useState<HTMLElement | null>(null);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [widgetError, setWidgetError] = useState<string | null>(null);
  const { user } = useAuth();

  // Load Calendly widget script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    script.onload = () => {
      console.log('Calendly script loaded successfully');
    };
    script.onerror = () => {
      console.error('Failed to load Calendly script');
      setWidgetError('Failed to load booking widget. Please try again later.');
    };

    if (!document.querySelector('script[src="https://assets.calendly.com/assets/external/widget.js"]')) {
      document.body.appendChild(script);
    }

    return () => {
      // Cleanup if needed
    };
  }, []);

  useEffect(() => {
    setRootElement(document.getElementById('root'));
  }, []);

  useCalendlyEventListener({
    onEventScheduled: async (e) => {
      console.log('Calendly event scheduled:', e);

      try {
        const payload = e.data.payload as {
          event?: { uri?: string; start_time?: string };
          invitee?: { uri?: string; email?: string; name?: string };
        };

        const eventUri = payload.event?.uri || '';
        const invitee = payload.invitee;

        const calendlyEventId = eventUri.split('/').pop() || null;

        await createDemoBooking({
          email: invitee?.email || '',
          full_name: invitee?.name || '',
          phone: null,
          calendly_event_id: calendlyEventId,
          demo_date: payload.event?.start_time || null,
          status: 'scheduled',
        });

        console.log('Demo booking saved successfully');
      } catch (error) {
        console.error('Error saving demo booking:', error);
      }
    },
    onDateAndTimeSelected: () => {},
  });

  const handleBookDemo = () => {
    const calendlyWidget = document.querySelector('#demo');
    if (calendlyWidget) {
      calendlyWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section id="demo" className="relative bg-gradient-to-b from-[#0a0a0a] to-[#1a1a2e] py-20 px-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-block bg-[#00FF88]/10 border border-[#00FF88]/30 rounded-full px-4 sm:px-6 py-2 mb-6">
            <span className="text-[#00FF88] font-bold text-xs sm:text-sm">🚀 Join the Vegas Beta</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-7xl font-black text-white mb-3 leading-tight px-4">
            📅 Book Your Free $500 Revenue Analysis
          </h2>
          <p className="text-xl sm:text-2xl lg:text-3xl text-[#00FF88] mb-6 font-bold flex flex-col sm:flex-row items-center justify-center gap-3 px-4">
            <span>See Your $14K+ Savings in 15 Minutes</span>
            <span className="text-3xl sm:text-4xl animate-bounce">↓</span>
          </p>

          <p className="text-base sm:text-xl lg:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto px-4">
            Live AI analysis of <span className="text-white font-semibold">your actual truck data.</span> No sales pitch. Just money on the table.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-6 mb-12 px-4">
            <div className="flex items-center gap-2 text-sm sm:text-base text-gray-300">
              <div className="w-5 h-5 rounded-full bg-[#00FF88] flex items-center justify-center text-black text-xs font-bold flex-shrink-0">✓</div>
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2 text-sm sm:text-base text-gray-300">
              <div className="w-5 h-5 rounded-full bg-[#00FF88] flex items-center justify-center text-black text-xs font-bold flex-shrink-0">✓</div>
              <span>Free revenue analysis included</span>
            </div>
            <div className="flex items-center gap-2 text-sm sm:text-base text-gray-300">
              <div className="w-5 h-5 rounded-full bg-[#00FF88] flex items-center justify-center text-black text-xs font-bold flex-shrink-0">✓</div>
              <span>See live results in 15 minutes</span>
            </div>
          </div>
        </div>

        {widgetError ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-8 mb-8 text-center">
            <div className="text-red-400 text-lg mb-4">{widgetError}</div>
            <p className="text-gray-400 mb-4">
              You can still book directly via Calendly or email us
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-6 rounded-full hover:shadow-lg transition-all"
              >
                Open Calendly Directly
              </a>
              <button
                onClick={() => setShowInquiryForm(true)}
                className="bg-white/10 text-white font-bold py-3 px-6 rounded-full hover:bg-white/20 transition-all"
              >
                Email Me Instead
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-[#00FF88]/20 via-[#00D9FF]/10 to-[#00FF88]/20 p-4 sm:p-8 rounded-3xl border-4 border-[#00FF88] shadow-[0_0_60px_rgba(0,255,136,0.4)] mb-8">
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
              <InlineWidget
                url={CALENDLY_URL}
                prefill={user ? {
                  email: user.email || '',
                  name: user.user_metadata?.full_name || '',
                } : undefined}
                styles={{
                  height: '100%',
                  minHeight: '600px',
                  width: '100%'
                }}
                pageSettings={{
                  backgroundColor: 'ffffff',
                  hideEventTypeDetails: false,
                  hideLandingPageDetails: false,
                  primaryColor: '00ff88',
                  textColor: '1f2937'
                }}
              />
            </div>
          </div>
        )}

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-2xl p-4 sm:p-6 mb-8">
          <p className="text-sm sm:text-base text-gray-300 text-center mb-4 font-semibold">Prefer a different way to schedule?</p>
          <div className="flex justify-center mb-6">
            {rootElement && (
              <PopupButton
                url={CALENDLY_URL}
                prefill={user ? {
                  email: user.email || '',
                  name: user.user_metadata?.full_name || '',
                } : undefined}
                rootElement={rootElement}
                text="Open in Popup Window"
                className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold text-sm sm:text-base py-3 px-6 sm:px-8 min-h-[48px] rounded-full hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all duration-300 transform active:scale-95 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-black"
              />
            )}
          </div>

          <div className="border-t border-gray-700 pt-6">
            <div className="text-center mb-4">
              <p className="text-gray-400 text-sm mb-3">
                Can't book right now? Get the link emailed to you
              </p>
              <button
                onClick={() => setShowInquiryForm(!showInquiryForm)}
                className="inline-flex items-center gap-2 text-[#00D9FF] hover:text-[#00FF88] font-semibold transition-colors bg-[#00D9FF]/10 hover:bg-[#00FF88]/10 px-6 py-3 min-h-[48px] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D9FF] focus:ring-offset-2 focus:ring-offset-black active:scale-95"
              >
                <span>📧</span>
                <span>{showInquiryForm ? 'Hide Form' : 'Email Me the Link'}</span>
              </button>
            </div>

            {showInquiryForm && (
              <div className="mt-6">
                <DemoInquiryForm onClose={() => setShowInquiryForm(false)} />
              </div>
            )}

            {!showInquiryForm && (
              <div className="mt-4 text-center">
                <p className="text-gray-500 text-xs">
                  Or email us directly at{' '}
                  <a
                    href="mailto:demo@on1on.live"
                    className="text-[#00D9FF] hover:text-[#00FF88] transition-colors"
                  >
                    demo@on1on.live
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-center">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-2xl p-5 sm:p-6">
            <div className="text-4xl sm:text-5xl mb-3">⚡</div>
            <h4 className="text-white font-bold text-base sm:text-lg mb-2">15 Minutes</h4>
            <p className="text-gray-400 text-xs sm:text-sm">Quick demo, massive impact. See your savings live.</p>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-2xl p-5 sm:p-6">
            <div className="text-4xl sm:text-5xl mb-3">🤖</div>
            <h4 className="text-white font-bold text-base sm:text-lg mb-2">AI Analysis</h4>
            <p className="text-gray-400 text-xs sm:text-sm">AI analyzes your menu, location, and data.</p>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-2xl p-5 sm:p-6">
            <div className="text-4xl sm:text-5xl mb-3">💰</div>
            <h4 className="text-white font-bold text-base sm:text-lg mb-2">$14K+ Savings</h4>
            <p className="text-gray-400 text-xs sm:text-sm">Average revenue increase. Real numbers, real results.</p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <button
            onClick={handleBookDemo}
            className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-black text-base sm:text-xl px-8 sm:px-12 py-4 sm:py-5 rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,136,0.6)] transition-all duration-300 transform active:scale-95 hover:scale-105 inline-flex items-center gap-3"
          >
            <span>Back to Calendar</span>
            <span className="text-xl sm:text-2xl">↑</span>
          </button>
          <p className="text-gray-400 text-xs sm:text-sm mt-4 px-4">
            Pick a time that works for you. Takes just 2 minutes to schedule.
          </p>
        </div>
      </div>
    </section>
  );
}
