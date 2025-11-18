import { Quote } from 'lucide-react';

interface TestimonialProps {
  quote: string;
  author: string;
  business: string;
}

function TestimonialCard({ quote, author, business }: TestimonialProps) {
  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
      <Quote className="text-[#FF6B35] mb-4" size={32} />
      <p className="text-gray-700 text-lg mb-6 leading-relaxed">
        "{quote}"
      </p>
      <div className="font-semibold text-black">
        - {author}, <span className="text-gray-600">{business}</span>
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
    <section className="bg-white py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
}
