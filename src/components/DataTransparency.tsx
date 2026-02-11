import { Shield, Lock, Trash2, Award } from 'lucide-react';

export default function DataTransparency() {
  const dataSources = [
    { source: "Your POS System", tracks: "Sales, items, prices, costs", frequency: "Real-time" },
    { source: "Clark County Health Dept", tracks: "Permits, inspections, violations", frequency: "Daily" },
    { source: "Las Vegas Event Calendar", tracks: "Festivals, conventions, concerts", frequency: "Hourly" },
    { source: "National Weather Service", tracks: "Current + 7-day forecasts", frequency: "Every 15 min" },
    { source: "LVCVA Tourism Data", tracks: "Hotel occupancy, visitor trends", frequency: "Daily" },
    { source: "Social Media APIs", tracks: "Trending locations, hashtags, food trends", frequency: "Hourly" },
    { source: "Google Maps API", tracks: "Foot traffic, competitor locations", frequency: "Real-time" },
    { source: "Yelp & Google Reviews", tracks: "Competitor performance, sentiment", frequency: "Daily" },
    { source: "Local News Feeds", tracks: "Construction, closures, policy changes", frequency: "Hourly" },
    { source: "Nevada Business Licensing", tracks: "Permit renewals, fee schedules", frequency: "Weekly" },
    { source: "Las Vegas Strip Calendar", tracks: "Casino events, shows, tournaments", frequency: "Daily" },
    { source: "Industry Benchmarks", tracks: "National pricing data, trends", frequency: "Monthly" }
  ];

  const securityFeatures = [
    { icon: Lock, title: "Bank-Level Encryption", desc: "AES-256 encryption protects all your data. Same standard used by major banks." },
    { icon: Shield, title: "Never Shared", desc: "Your data is NEVER shared with competitors or third parties. Ever." },
    { icon: Trash2, title: "Complete Deletion", desc: "Cancel anytime. All your data deleted within 48 hours. No questions asked." },
    { icon: Award, title: "SOC 2 Compliant", desc: "Regular security audits ensure we meet the highest industry standards." }
  ];

  return (
    <section className="py-20 bg-gray-900">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            Complete Transparency: Our Data Sources
          </h2>
          <p className="text-gray-400 text-lg">
            We believe you should know exactly how our system works. Here's every data source we use:
          </p>
        </div>

        <div className="max-w-4xl mx-auto mb-16 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-4 px-4 text-gray-400 font-semibold">Data Source</th>
                <th className="text-left py-4 px-4 text-gray-400 font-semibold">What We Track</th>
                <th className="text-left py-4 px-4 text-gray-400 font-semibold">Update Frequency</th>
              </tr>
            </thead>
            <tbody>
              {dataSources.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-800 hover:bg-gray-800/50 transition-all duration-300 opacity-0 animate-fade-in-slide"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="py-4 px-4 text-white font-medium">{item.source}</td>
                  <td className="py-4 px-4 text-gray-300">{item.tracks}</td>
                  <td className="py-4 px-4">
                    <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm">
                      {item.frequency}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-white mb-2">Data Privacy & Security</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {securityFeatures.map((feature, index) => (
            <div
              key={index}
              className="bg-gray-800/50 rounded-xl p-6 text-center border border-gray-700 opacity-0 animate-fade-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <feature.icon className="w-10 h-10 text-blue-400 mx-auto mb-4" />
              <h4 className="text-white font-bold mb-2">{feature.title}</h4>
              <p className="text-gray-400 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-500 mt-8">
          Your data, your control. We're transparent about what we collect because we have nothing to hide.
        </p>
      </div>

      <style>{`
        @keyframes fade-in-slide {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-slide {
          animation: fade-in-slide 0.5s ease-out forwards;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.5s ease-out forwards;
        }
      `}</style>
    </section>
  );
}
