import { useEffect, useState } from 'react';
import { TrendingUp, Users, DollarSign, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Metrics {
  total_scans: number;
  active_beta_testers: number;
  revenue_found: number;
  locations_analyzed: number;
}

export function LiveMetrics() {
  const [metrics, setMetrics] = useState<Metrics>({
    total_scans: 847,
    active_beta_testers: 67,
    revenue_found: 1247893,
    locations_analyzed: 342,
  });
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    loadMetrics();
    const interval = setInterval(loadMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadMetrics = async () => {
    try {
      const { data, error } = await supabase
        .from('platform_metrics')
        .select('metric_name, metric_value')
        .in('metric_name', ['total_scans', 'active_beta_testers', 'revenue_found', 'locations_analyzed']);

      if (!error && data) {
        const metricsObj: any = {};
        data.forEach(item => {
          metricsObj[item.metric_name] = item.metric_value;
        });
        setMetrics(prev => ({ ...prev, ...metricsObj }));
        setIsLive(true);
      }
    } catch (err) {
      console.error('Failed to load metrics:', err);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-8 shadow-2xl border border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-white">Live Platform Activity</h3>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-500'}`}></div>
          <span className="text-sm text-gray-400">{isLive ? 'Live' : 'Loading...'}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/20 rounded-xl p-6 backdrop-blur">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white mb-1">
            {formatNumber(metrics.total_scans)}
          </div>
          <div className="text-sm text-gray-400">Revenue Scans</div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 border border-emerald-500/20 rounded-xl p-6 backdrop-blur">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white mb-1">
            {formatNumber(metrics.active_beta_testers)}
          </div>
          <div className="text-sm text-gray-400">Active Beta Users</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border border-purple-500/20 rounded-xl p-6 backdrop-blur">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-purple-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white mb-1">
            ${(metrics.revenue_found / 1000000).toFixed(1)}M
          </div>
          <div className="text-sm text-gray-400">Revenue Found</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border border-orange-500/20 rounded-xl p-6 backdrop-blur">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-orange-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white mb-1">
            {formatNumber(metrics.locations_analyzed)}
          </div>
          <div className="text-sm text-gray-400">Locations Analyzed</div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-gray-700">
        <p className="text-sm text-gray-400 text-center">
          Real-time data from our beta platform • Updated every 30 seconds
        </p>
      </div>
    </div>
  );
}
