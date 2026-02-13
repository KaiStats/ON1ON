import { useState, useEffect, memo } from 'react';
import { Users, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

function LiveCounter() {
  const [scans, setScans] = useState<number | null>(null);
  const [users, setUsers] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRealData() {
      try {
        // Get total revenue scans count
        const { count: scanCount } = await supabase
          .from('revenue_scans')
          .select('*', { count: 'exact', head: true });

        // Get total user profiles count
        const { count: userCount } = await supabase
          .from('user_profiles')
          .select('*', { count: 'exact', head: true });

        setScans(scanCount || 0);
        setUsers(userCount || 0);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching stats:', error);
        setLoading(false);
      }
    }

    fetchRealData();

    // Refresh every 30 seconds
    const interval = setInterval(fetchRealData, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-xl p-6 animate-pulse">
        <div className="h-32"></div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-xl p-6">
      <div className="flex items-center justify-center gap-2 mb-4">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span className="text-[#00FF88] font-bold text-sm uppercase tracking-wide">
          Live Beta Stats
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-[#00D9FF]" />
            <span className="text-gray-400 text-sm">Revenue Scans</span>
          </div>
          <div className="text-4xl font-black text-white mb-1">
            {scans !== null ? scans.toLocaleString() : '---'}
          </div>
          <div className="text-xs text-gray-500">Total analyses completed</div>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Users className="w-5 h-5 text-[#00FF88]" />
            <span className="text-gray-400 text-sm">Beta Testers</span>
          </div>
          <div className="text-4xl font-black text-[#00FF88] mb-1">
            {users !== null ? users.toLocaleString() : '---'}
          </div>
          <div className="text-xs text-gray-500">Signed up operators</div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-700/50 text-center">
        <p className="text-xs text-gray-500">
          Real-time data. Join the beta to help us build the future of food truck revenue optimization.
        </p>
      </div>
    </div>
  );
}

// Memoize to prevent parent re-renders from affecting this component
export default memo(LiveCounter);
