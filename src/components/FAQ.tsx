interface FAQItemProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQItemProps) {
  return (
    <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00D9FF]/30 hover:border-[#00FF88]/50 transition-all duration-300">
      <h3 className="text-xl font-bold text-[#00D9FF] mb-3">{question}</h3>
      <p className="text-gray-300 leading-relaxed">{answer}</p>
    </div>
  );
}

export default function FAQ() {
  const faqs = [
    {
      question: 'How does Synthetic Intelligence actually work?',
      answer: 'S.I. combines computer vision (to read permits, menus, truck photos) with predictive models trained on 3+ years of Vegas food truck data. It processes thousands of data points in seconds - way faster and more accurate than manual review.'
    },
    {
      question: 'Is this legal/compliant?',
      answer: 'Yes. We analyze publicly available data (health permits, event schedules, regulations). We never access private databases. Think of it as having a really smart assistant who reads all the public documents for you.'
    },
    {
      question: 'What if I don\'t have time to act on alerts?',
      answer: 'That\'s fine. S.I. prioritizes alerts by impact - you see the $2K opportunities first, the $50 ones last. Most users spend 10 min/week reviewing alerts. Even acting on 2-3 per month pays for itself.'
    },
    {
      question: 'Do I need to install anything?',
      answer: 'No. Everything runs in your browser. No apps, no downloads, no IT person needed. Works on phone, tablet, or computer.'
    },
    {
      question: 'Can I cancel anytime?',
      answer: 'The free dashboard is always free. Paid products are one-time purchases (no subscription). You own them forever. Optional monthly billing available for All-Access at $97/month, cancellable anytime.'
    },
    {
      question: 'What\'s the ROI?',
      answer: 'Average truck recovers $8,400 in year one. Most common wins: avoiding $500 health violations (avg 2/year), finding high-revenue events ($2-5K per event), optimizing locations ($200-400/week). Conservative estimate: 10-15x ROI.'
    }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] to-[#1a1a2e] py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-12 text-center">
          Common <span className="text-[#00FF88]">Questions</span>
        </h2>

        <div className="grid grid-cols-1 gap-6">
          {faqs.map((faq, index) => (
            <FAQItem key={index} {...faq} />
          ))}
        </div>
      </div>
    </section>
  );
}
