import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { ArrowLeft, FileText, Calendar, TrendingUp, Target, Loader2, Eye } from 'lucide-react';

interface MyReportsProps {
  onBack: () => void;
  onViewRevenueScan?: (scanId: string) => void;
  onViewPermitPrediction?: (predictionId: string) => void;
}

interface RevenueScan {
  id: string;
  created_at: string;
  status: string;
  total_revenue_opportunity?: number;
  total_leaks?: number;
}

interface PermitPrediction {
  id: string;
  created_at: string;
  approval_probability?: number;
  venue_type?: string;
}

export default function MyReports({ onBack, onViewRevenueScan, onViewPermitPrediction }: MyReportsProps) {
  const { user } = useAuth();
  const [revenueScans, setRevenueScans] = useState<RevenueScan[]>([]);
  const [permitPredictions, setPermitPredictions] = useState<PermitPrediction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, [user]);

  const loadReports = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const [scansResult, predictionsResult] = await Promise.all([
        supabase
          .from('revenue_scans')
          .select('id, created_at, status, total_revenue_opportunity, total_leaks')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase
          .from('permit_predictions')
          .select('id, created_at, approval_probability, venue_type')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20)
      ]);

      if (!scansResult.error && scansResult.data) {
        setRevenueScans(scansResult.data);
      }

      if (!predictionsResult.error && predictionsResult.data) {
        setPermitPredictions(predictionsResult.data);
      }
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-vegas-gradient flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-vegas-neon-cyan animate-spin mx-auto mb-4" />
          <p className="text-gray-300">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vegas-gradient py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-gray-300 hover:text-vegas-neon-cyan transition"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>

        <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl border border-vegas-neon-cyan/20 p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-gradient-to-br from-vegas-neon-green to-vegas-neon-cyan p-3 rounded-xl">
              <FileText className="w-8 h-8 text-black" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">My Reports</h1>
              <p className="text-gray-400">View your past scans and predictions</p>
            </div>
          </div>

          {/* Revenue Scans Section */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-6 h-6 text-vegas-neon-green" />
              <h2 className="text-2xl font-bold text-white">Revenue Leak Audits</h2>
            </div>
            {revenueScans.length === 0 ? (
              <div className="bg-vegas-dark rounded-lg p-6 border border-gray-600 text-center">
                <p className="text-gray-400">No revenue scans yet. Start your first audit!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {revenueScans.map((scan) => (
                  <div
                    key={scan.id}
                    className="bg-vegas-dark rounded-lg p-6 border border-gray-600 hover:border-vegas-neon-green/50 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-400">{formatDate(scan.created_at)}</span>
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            scan.status === 'completed'
                              ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                              : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                          }`}>
                            {scan.status}
                          </span>
                        </div>
                        {scan.total_revenue_opportunity && (
                          <p className="text-2xl font-bold text-vegas-neon-green mb-1">
                            ${scan.total_revenue_opportunity.toLocaleString()} opportunity
                          </p>
                        )}
                        {scan.total_leaks && (
                          <p className="text-sm text-gray-400">{scan.total_leaks} leaks identified</p>
                        )}
                      </div>
                      {scan.status === 'completed' && onViewRevenueScan && (
                        <button
                          onClick={() => onViewRevenueScan(scan.id)}
                          className="px-4 py-2 bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-semibold rounded-lg hover:shadow-neon-green transition flex items-center gap-2"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Permit Predictions Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-6 h-6 text-vegas-neon-cyan" />
              <h2 className="text-2xl font-bold text-white">Permit Predictions</h2>
            </div>
            {permitPredictions.length === 0 ? (
              <div className="bg-vegas-dark rounded-lg p-6 border border-gray-600 text-center">
                <p className="text-gray-400">No permit predictions yet. Check your odds now!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {permitPredictions.map((prediction) => (
                  <div
                    key={prediction.id}
                    className="bg-vegas-dark rounded-lg p-6 border border-gray-600 hover:border-vegas-neon-cyan/50 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-400">{formatDate(prediction.created_at)}</span>
                        </div>
                        {prediction.approval_probability !== undefined && (
                          <p className="text-2xl font-bold text-vegas-neon-cyan mb-1">
                            {Math.round(prediction.approval_probability)}% approval chance
                          </p>
                        )}
                        {prediction.venue_type && (
                          <p className="text-sm text-gray-400">Venue: {prediction.venue_type}</p>
                        )}
                      </div>
                      {onViewPermitPrediction && (
                        <button
                          onClick={() => onViewPermitPrediction(prediction.id)}
                          className="px-4 py-2 bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-semibold rounded-lg hover:shadow-neon-cyan transition flex items-center gap-2"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
