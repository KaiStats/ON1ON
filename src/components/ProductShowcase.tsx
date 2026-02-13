import { TrendingUp, Calendar, MessageSquare, BarChart3, Check } from 'lucide-react';
import { LazyImage } from '../lib/lazyLoad';

export default function ProductShowcase() {
  const screenshots = [
    {
      title: 'Real-Time Revenue Dashboard',
      description: 'Track daily sales, food costs, and revenue streams in one unified dashboard built for mobile food operators',
      image: '/dashboard-bookings.svg',
      features: ['Live sales tracking', 'Food cost calculator', 'Menu performance', 'Event profitability']
    },
    {
      title: 'Revenue Analytics Dashboard',
      description: 'Track daily revenue, identify trends, and spot opportunities with AI-powered insights',
      image: '/dashboard-analytics.svg',
      features: ['Real-time metrics', 'Trend predictions', 'Revenue forecasting', 'Performance alerts']
    },
    {
      title: 'Smart Event Calendar',
      description: 'Visualize your schedule, optimize location selection, and plan inventory based on event data',
      image: '/dashboard-calendar.svg',
      features: ['Event tracking', 'Location optimization', 'Inventory planning', 'Weather integration']
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-b from-zinc-900 to-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <BarChart3 className="w-4 h-4" />
            See The Platform In Action
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Professional-Grade Dashboard
            <br />
            <span className="text-emerald-400">Built For Vegas Operators</span>
          </h2>
          <p className="text-xl text-zinc-400 max-w-3xl mx-auto">
            Not a prototype. Not a concept. This is the actual platform Vegas operators use to manage
            $10M+ in annual revenue.
          </p>
        </div>

        {/* Screenshots Grid */}
        <div className="space-y-24">
          {screenshots.map((screenshot, index) => (
            <div
              key={index}
              className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-12 items-center`}
            >
              {/* Screenshot Image */}
              <div className="flex-1 w-full">
                <div className="relative group">
                  {/* Browser Chrome */}
                  <div className="absolute -top-8 left-0 right-0 h-8 bg-zinc-800 rounded-t-lg flex items-center px-4 gap-2">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                    <div className="flex-1 flex justify-center">
                      <div className="bg-zinc-900 px-4 py-1 rounded text-xs text-zinc-400">
                        on1on.live/dashboard
                      </div>
                    </div>
                  </div>

                  {/* Screenshot Container */}
                  <div className="relative bg-zinc-800 rounded-lg shadow-2xl overflow-hidden border border-zinc-700 group-hover:border-emerald-500/50 transition-all duration-300">
                    <LazyImage
                      src={screenshot.image}
                      alt={`${screenshot.title} - Dashboard screenshot`}
                      className="w-full h-auto"
                      loading="lazy"
                    />

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </div>
              </div>

              {/* Feature Description */}
              <div className="flex-1 w-full">
                <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-sm font-medium mb-4">
                  {index === 0 && <Calendar className="w-4 h-4" />}
                  {index === 1 && <TrendingUp className="w-4 h-4" />}
                  {index === 2 && <MessageSquare className="w-4 h-4" />}
                  Feature {index + 1}
                </div>

                <h3 className="text-3xl font-bold text-white mb-4">
                  {screenshot.title}
                </h3>

                <p className="text-lg text-zinc-400 mb-8">
                  {screenshot.description}
                </p>

                <div className="space-y-3">
                  {screenshot.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center mt-0.5">
                        <Check className="w-4 h-4 text-emerald-400" />
                      </div>
                      <span className="text-zinc-300">{feature}</span>
                    </div>
                  ))}
                </div>

                {index === 0 && (
                  <div className="mt-8 p-4 bg-zinc-800/50 border border-zinc-700 rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">💡</div>
                      <div>
                        <div className="font-semibold text-white mb-1">Real Operator Feedback:</div>
                        <div className="text-sm text-zinc-400">
                          "Finally can see what's actually making money. No more guessing at the end of the night."
                        </div>
                        <div className="text-xs text-zinc-500 mt-1">- Owner, Las Vegas Food Truck</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Trust Footer */}
        <div className="mt-20 text-center">
          <div className="inline-flex items-center gap-8 bg-zinc-800/50 px-8 py-6 rounded-xl border border-zinc-700">
            <div>
              <div className="text-3xl font-bold text-white">&lt;60s</div>
              <div className="text-sm text-zinc-400">Go Live Time</div>
            </div>
            <div className="w-px h-12 bg-zinc-700"></div>
            <div>
              <div className="text-3xl font-bold text-white">256-bit</div>
              <div className="text-sm text-zinc-400">Encryption</div>
            </div>
            <div className="w-px h-12 bg-zinc-700"></div>
            <div>
              <div className="text-3xl font-bold text-white">24/7</div>
              <div className="text-sm text-zinc-400">Support</div>
            </div>
            <div className="w-px h-12 bg-zinc-700"></div>
            <div>
              <div className="text-3xl font-bold text-white">SOC 2</div>
              <div className="text-sm text-zinc-400">Compliant</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
