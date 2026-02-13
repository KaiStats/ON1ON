import { X, DollarSign, Clock, Users, Award, FileText, MapPin, Truck } from 'lucide-react';

interface VegasLocation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  revenue_level: 'high' | 'medium' | 'moderate' | 'low';
  avg_daily_revenue_min: number;
  avg_daily_revenue_max: number;
  best_times: string[];
  best_days: string[];
  foot_traffic: string;
  competition: string;
  permits: string[];
  parking_notes: string;
  nearby_attractions: string[];
  estimated_events: number;
  zone_type: string;
}

interface VegasLocationModalProps {
  location: VegasLocation | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function VegasLocationModal({ location, isOpen, onClose }: VegasLocationModalProps) {
  if (!isOpen || !location) return null;

  const revenueBadgeColor = {
    high: 'bg-red-100 text-red-800 border-red-300',
    medium: 'bg-orange-100 text-orange-800 border-orange-300',
    moderate: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    low: 'bg-blue-100 text-blue-800 border-blue-300',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-xl z-10">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-bold mb-2 pr-12">{location.name}</h2>
            <div className="flex items-center gap-2 text-blue-100">
              <MapPin className="w-4 h-4" />
              <p className="text-sm">{location.address}</p>
            </div>

            <div className="mt-4 flex gap-2 flex-wrap">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${revenueBadgeColor[location.revenue_level]} bg-white`}>
                {location.revenue_level.toUpperCase()} REVENUE
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur">
                {location.zone_type.toUpperCase()} ZONE
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Revenue Estimate */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-6 border border-green-200 dark:border-green-800">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-600 rounded-lg">
                  <DollarSign className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    Revenue Potential
                  </h3>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                    ${location.avg_daily_revenue_min} - ${location.avg_daily_revenue_max}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Average daily revenue estimate</p>
                </div>
              </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Best Times */}
              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-5 border border-slate-200 dark:border-slate-600">
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Best Operating Times</h3>
                </div>
                <div className="space-y-2">
                  {location.best_times.map((time, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      <span className="text-sm text-slate-700 dark:text-slate-300">{time}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Best Days */}
              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-5 border border-slate-200 dark:border-slate-600">
                <div className="flex items-center gap-3 mb-4">
                  <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Best Days</h3>
                </div>
                <div className="space-y-2">
                  {location.best_days.map((day, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                      <span className="text-sm text-slate-700 dark:text-slate-300">{day}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Foot Traffic */}
              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-5 border border-slate-200 dark:border-slate-600">
                <div className="flex items-center gap-3 mb-4">
                  <Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Foot Traffic Level</h3>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{location.foot_traffic}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  ~{location.estimated_events} events per year
                </p>
              </div>

              {/* Competition */}
              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-5 border border-slate-200 dark:border-slate-600">
                <div className="flex items-center gap-3 mb-4">
                  <Truck className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Competition Density</h3>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{location.competition}</p>
              </div>
            </div>

            {/* Required Permits */}
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-5 border border-amber-200 dark:border-amber-800">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-semibold text-slate-900 dark:text-white">Required Permits</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {location.permits.map((permit, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-white dark:bg-slate-700 border border-amber-300 dark:border-amber-700 rounded-full text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {permit}
                  </span>
                ))}
              </div>
            </div>

            {/* Parking Notes */}
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-5 border border-slate-200 dark:border-slate-600">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Parking & Setup Notes</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{location.parking_notes}</p>
            </div>

            {/* Nearby Attractions */}
            {location.nearby_attractions && location.nearby_attractions.length > 0 && (
              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-5 border border-slate-200 dark:border-slate-600">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Nearby Attractions</h3>
                <div className="flex flex-wrap gap-2">
                  {location.nearby_attractions.map((attraction, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium"
                    >
                      {attraction}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
                Get Directions
              </button>
              <button className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
                Add to Report
              </button>
              <button
                onClick={onClose}
                className="px-6 py-3 border border-slate-300 dark:border-slate-600 rounded-lg font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
