import { Quote } from 'lucide-react';

interface TestimonialProps {
  quote: string;
  author: string;
  business: string;
}

function TestimonialCard({ quote, author, business }: TestimonialProps) {
  return (
    <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#00D9FF]/30 hover:border-[#00FF88]/50 transition-all duration-300 transform hover:scale-105 shadow-[0_0_20px_rgba(0,217,255,0.1)]">
      <Quote className="text-[#00D9FF] mb-4" size={32} />
      <p className="text-gray-300 text-lg mb-6 leading-relaxed">
        "{quote}"
      </p>
      <div className="font-semibold text-white">
        - {author}, <span className="text-[#00FF88]">{business}</span>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const testimonials = [
    {
      quote: 'This found me $8,400 I was leaving on the table. Paid for itself in 11 days.',
      author: 'Marcus',
      business: 'Tacos El Gordo'
    },
    {
      quote: 'Got approved for Life is Beautiful in 2 days instead of 3 weeks.',
      author: 'Sarah',
      business: 'Seoul Bowl'
    },
    {
      quote: 'I was skeptical but the S.I. caught 6 things I missed. Worth every penny.',
      author: 'James',
      business: 'BBQ Boss'
    }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl sm:text-5xl font-bold text-center text-white mb-4">
          Real Trucks. <span className="text-[#00FF88]">Real Results.</span>
        </h2>
        <p className="text-center text-gray-400 text-xl mb-12">See what Vegas owners are saying</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
}
