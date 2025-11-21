import { Quote, TrendingUp } from 'lucide-react';

interface TestimonialProps {
  quote: string;
  author: string;
  role: string;
  business: string;
}

function TestimonialCard({ quote, author, role, business }: TestimonialProps) {
  return (
    <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#00D9FF]/30 hover:border-[#00FF88]/50 transition-all duration-300 transform hover:scale-105 shadow-[0_0_20px_rgba(0,217,255,0.1)]">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#00D9FF] to-[#00FF88] flex items-center justify-center text-2xl font-black text-black">
          {author.charAt(0)}
        </div>
        <div>
          <div className="text-white font-bold text-lg">{business}</div>
          <div className="text-gray-400 text-sm">{author}, {role}</div>
        </div>
      </div>

      <Quote className="text-[#00D9FF] mb-4" size={28} />
      <p className="text-gray-300 text-lg leading-relaxed italic">
        "{quote}"
      </p>
    </div>
  );
}

export default function Testimonials() {
  const testimonials = [
    {
      quote: 'Found $800 in one month just from the free alerts. The Permit Predictor paid for itself the first festival.',
      author: 'Mike',
      role: 'Owner',
      business: 'Sin City Wings'
    },
    {
      quote: 'I was getting violations I didn\'t know existed. S.I. caught them before the inspector did.',
      author: 'Sarah',
      role: 'Owner',
      business: 'Dragon Grille'
    },
    {
      quote: 'Made $15K at Life is Beautiful because S.I. told me exactly when to apply and how to do it.',
      author: 'Carlos',
      role: 'Owner',
      business: 'Tacos El Gordo'
    }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00FF88]/20 to-[#00FF88]/20 border border-[#00FF88]/50 rounded-full px-6 py-2 mb-6">
            <Quote className="text-[#00FF88]" size={18} />
            <span className="text-[#00FF88] font-semibold text-sm sm:text-base">
              Success Stories
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Vegas Trucks Already Saving <span className="text-[#00FF88]">Thousands</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} />
          ))}
        </div>

        <div className="text-center">
          <div className="inline-block bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-2xl p-1 shadow-[0_0_40px_rgba(0,255,136,0.4)]">
            <div className="bg-[#0a0a0a] rounded-xl px-12 py-6">
              <div className="flex items-center justify-center gap-3 mb-2">
                <TrendingUp className="text-[#00FF88]" size={32} />
                <span className="text-5xl font-black text-white">$427,000+</span>
              </div>
              <p className="text-gray-300 text-lg">
                recovered for Vegas food trucks in <span className="text-[#00FF88] font-bold">2024</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
