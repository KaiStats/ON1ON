import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  Camera,
  Brain,
  TrendingUp,
  BarChart3,
  MapPin,
  Shield,
  Zap,
  DollarSign,
  Clock,
  Users,
  Star,
  ArrowRight,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const stats = [
  { label: 'Food Truck Operators', value: '25+', icon: Users },
  { label: 'Avg Yearly Savings', value: '$14K+', icon: DollarSign },
  { label: 'Setup Time', value: '15 min', icon: Clock },
];

const steps = [
  { number: '1', title: 'Upload Photos', description: 'Snap photos of your menu, truck, and setup. Our AI analyzes everything in seconds.', icon: Camera },
  { number: '2', title: 'Get AI Analysis', description: 'Receive detailed revenue leak detection, competitor insights, and optimization recommendations.', icon: Brain },
  { number: '3', title: 'Boost Revenue', description: 'Implement AI-powered suggestions and track your results with real-time dashboards.', icon: TrendingUp },
];

const features = [
  { title: 'Revenue Leak Detection', description: 'AI identifies hidden revenue losses in your menu, pricing, and operations.', icon: DollarSign },
  { title: 'Competitor Intelligence', description: 'Real-time monitoring of competitor pricing and strategies in your zone.', icon: BarChart3 },
  { title: 'Location Optimization', description: 'Data-driven recommendations for the best spots and schedules in Las Vegas.', icon: MapPin },
  { title: 'Menu Engineering', description: 'AI-powered menu analysis to maximize profit margins on every item.', icon: Sparkles },
  { title: 'Instant Insights', description: 'Get actionable recommendations in 15 minutes, not weeks.', icon: Zap },
  { title: 'Compliance Monitoring', description: 'Stay ahead of health department requirements and licensing rules.', icon: Shield },
];

const testimonials = [
  { name: 'Carlos M.', truck: 'Vegas Street Tacos', quote: 'Found $1,200/month in revenue leaks I never knew existed. ON1ON paid for itself in the first week.', rating: 5 },
  { name: 'Sarah K.', truck: 'Desert Bowl Co', quote: 'The competitor pricing intelligence alone is worth the subscription. I finally know what the market looks like.', rating: 5 },
  { name: 'Mike T.', truck: 'Neon BBQ Wagon', quote: 'Moved from the Strip to Arts District on Wednesdays based on their data. Revenue up 30% that day.', rating: 5 },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(251,146,60,0.1),_transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
              <Zap className="w-4 h-4" />
              AI-Powered Revenue Optimization
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              AI-Powered Revenue Optimization for{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">
                Las Vegas Food Trucks
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Stop leaving money on the table. Our AI finds hidden revenue leaks, optimizes your pricing,
              and gives you the competitive edge to thrive on the Vegas streets.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate('/free-scan')}
                className="w-full sm:w-auto px-8 py-4 bg-orange-500 text-white rounded-xl font-semibold text-lg hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2"
              >
                Get Your Free Scan
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/pricing')}
                className="w-full sm:w-auto px-8 py-4 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold text-lg hover:border-orange-300 hover:text-orange-600 transition-all"
              >
                View Plans
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-12 bg-white border-y border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-center gap-4 justify-center">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Step Process */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Three simple steps to optimize your food truck revenue</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={step.title} className="relative">
                <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 text-center h-full">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-orange-500/20">
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {step.number}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 -translate-y-1/2 z-10">
                    <ChevronRight className="w-8 h-8 text-orange-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Everything You Need to Win</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Powerful AI tools designed specifically for Las Vegas food truck operators</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="bg-gray-50 rounded-xl p-6 hover:bg-orange-50 transition-colors group border border-transparent hover:border-orange-100">
                <div className="w-12 h-12 bg-orange-100 group-hover:bg-orange-200 rounded-xl flex items-center justify-center mb-4 transition-colors">
                  <feature.icon className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof / Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Trusted by Vegas Operators</h2>
            <p className="text-lg text-gray-600">Real results from real food truck owners</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4">"{t.quote}"</p>
                <div>
                  <p className="font-semibold text-gray-900">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.truck}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-orange-500 to-amber-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Stop Losing Revenue?</h2>
          <p className="text-lg text-orange-100 mb-8 max-w-2xl mx-auto">
            Get your free AI-powered revenue scan and discover how much money your food truck is leaving on the table.
          </p>
          <button
            onClick={() => navigate('/free-scan')}
            className="px-8 py-4 bg-white text-orange-600 rounded-xl font-semibold text-lg hover:bg-orange-50 transition-all shadow-lg flex items-center gap-2 mx-auto"
          >
            Start Your Free Scan
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-orange-200 text-sm mt-4">No credit card required · 15-minute setup · Cancel anytime</p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
