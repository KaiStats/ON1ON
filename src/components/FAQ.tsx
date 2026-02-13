import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { trackFAQOpen } from '../lib/analytics';

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
}

function FAQItem({ question, answer, isOpen, onClick }: FAQItemProps) {
  return (
    <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border border-[#00D9FF]/30 hover:border-[#00FF88]/50 transition-all duration-300 overflow-hidden">
      <button
        onClick={onClick}
        className="w-full flex items-center justify-between p-6 text-left"
      >
        <h3 className="text-xl font-bold text-[#00D9FF] pr-4">{question}</h3>
        <ChevronDown
          size={24}
          className={`text-[#00FF88] flex-shrink-0 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      <div
        className={`px-6 transition-all duration-300 ${
          isOpen ? 'pb-6 max-h-96' : 'max-h-0 overflow-hidden'
        }`}
      >
        <p className="text-gray-300 leading-relaxed">{answer}</p>
      </div>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'How do you calculate "expected recovery"?',
      answer: 'Based on 3 factors: (1) Better location choices save $40-60/day, (2) Reduced food waste saves $30-50/day, (3) Event opportunities add $500-2,000/month. Our AI analyzes Vegas market data and provides transparent breakdowns of how each recommendation impacts your revenue.'
    },
    {
      question: 'How quickly can I expect to see results?',
      answer: 'Most operators see their first win within 48 hours - a better location, pricing insight, or event alert. Full ROI typically kicks in within 14-30 days as you implement AI recommendations. Quick wins like menu pricing adjustments show impact within 1-2 weeks, while location optimization adds $200-400/week within the first month. We provide a clear roadmap prioritized by impact.'
    },
    {
      question: 'What if it doesn\'t work for me?',
      answer: '30-day money-back guarantee. No questions asked. If you\'re not seeing value within your first month, we\'ll refund your subscription and give you $50 for your time. We\'re committed to your success and work closely with you during onboarding to ensure you\'re getting results.'
    },
    {
      question: 'Which plan should I choose?',
      answer: 'Starter: Perfect for 1 truck, 5-6 days/week, testing the system. Pro: Perfect for 1 truck, daily operation + events (most popular). Enterprise: Perfect for 2-5 trucks, multi-location operations. Autopilot: Perfect for anyone who wants hands-free optimization and to work less. You can switch plans anytime with no penalties.'
    },
    {
      question: 'Can I upgrade or downgrade my plan?',
      answer: 'Yes! Upgrade or downgrade anytime from your account dashboard. Upgrades take effect immediately and you\'ll be charged the prorated difference. Downgrades take effect at your next billing cycle so you keep premium features until then. No penalties, no fees, no hassle.'
    },
    {
      question: 'Do I need to sign a contract?',
      answer: 'No contracts. Ever. Pay month-to-month and cancel anytime with one click in your account settings - no phone calls, no emails, no questions asked. We make canceling as easy as signing up because we believe in earning your business every single month.'
    },
    {
      question: 'What makes ON1ON.Live different from other food truck platforms?',
      answer: 'We\'re built exclusively for Vegas with deep knowledge of local regulations, events, and market dynamics. Our AI analyzes 847 data points daily specific to Las Vegas - from Strip event schedules to neighborhood permit windows. You get personalized strategies based on 3+ years of real Vegas food truck data, plus direct support from operators who know the local scene. We focus on revenue optimization and compliance prevention, not just marketing.'
    },
    {
      question: 'What kind of support can I expect?',
      answer: 'Support level depends on your plan. Starter includes email support with 24-hour response time. Pro adds priority support and monthly strategy reviews. Enterprise includes dedicated account management with weekly check-ins and phone/text support. Autopilot includes white-glove service with daily optimization. All plans include onboarding assistance and access to our Vegas operator community.'
    },
    {
      question: 'How does the AI-Powered Business Advisor work?',
      answer: 'Our AI combines computer vision (to read permits, menus, truck photos) with predictive models trained on 3+ years of Vegas food truck data. It processes 847 data points daily including event schedules, permit availability, weather patterns, and market trends. The system identifies revenue opportunities, compliance risks, and optimization strategies specific to your operation. Think of it as having an expert analyst working 24/7 to find opportunities you might miss.'
    },
    {
      question: 'Do you have case studies from successful food trucks?',
      answer: 'We\'re currently in beta testing with our first operators. Our AI has been tested extensively with Vegas market data and proven strategies. During the beta phase, we\'re working directly with each operator to demonstrate measurable results. Join the beta to be among the first 25 founding members.'
    },
    {
      question: 'Can I use my own payment processor?',
      answer: 'Yes. While we integrate seamlessly with Stripe, you can continue using your existing processor (Square, Clover, Toast, etc.) for in-person transactions. Our catering booking system works with Stripe for online pre-payments, but this is optional. You maintain complete control over your payment infrastructure.'
    },
    {
      question: 'What happens to my data if I leave?',
      answer: 'You own your data. Period. Before canceling, export all customer information, booking history, revenue reports, and analytics in standard formats (CSV, PDF). We store your data for 90 days after cancellation in case you want to return, then permanently delete it per our privacy policy. No vendor lock-in, no data hostage situations.'
    }
  ];

  const handleToggle = (index: number) => {
    const isOpening = openIndex !== index;
    setOpenIndex(openIndex === index ? null : index);

    if (isOpening) {
      trackFAQOpen(faqs[index].question);
    }
  };

  return (
    <section id="faq" className="relative bg-gradient-to-b from-[#0a0a0a] to-[#1a1a2e] py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 text-center">
          Common <span className="text-[#00FF88]">Questions</span>
        </h2>
        <p className="text-gray-400 text-center mb-12">
          Click any question to expand
        </p>

        <div className="grid grid-cols-1 gap-4">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onClick={() => handleToggle(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
