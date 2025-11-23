import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, UserPurchase } from '../lib/supabase';
import {
  DollarSign,
  Target,
  Clipboard,
  FileBarChart,
  Settings,
  LogOut,
  CheckCircle,
  Flame,
  TrendingUp,
  CreditCard
} from 'lucide-react';

interface NavigationCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText: string;
  owned: boolean;
  onClick?: () => void;
}

function NavigationCard({ icon, title, description, buttonText, owned, onClick }: NavigationCardProps) {
  return (
    <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border border-[#00D9FF]/30 hover:border-[#00FF88]/50 transition-all p-6 relative shadow-[0_0_20px_rgba(0,217,255,0.1)] hover:shadow-[0_0_30px_rgba(0,255,136,0.2)]">
      {owned && (
        <div className="absolute top-4 right-4 bg-[#00FF88]/20 text-[#00FF88] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 border border-[#00FF88]">
          <CheckCircle size={14} />
          OWNED
        </div>
      )}
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400 mb-4">{description}</p>
      <button
        onClick={onClick}
        className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] text-black font-semibold py-3 px-4 rounded-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2"
      >
        {buttonText}
      </button>
    </div>
  );
}

interface DashboardProps {
  onNavigateToRevenueAuditor: () => void;
  onNavigateToPermitPredictor?: () => void;
  onNavigateToEventBlueprint?: () => void;
  onNavigateToMyReports?: () => void;
  onNavigateToAccountSettings?: () => void;
  onNavigateToPricing?: () => void;
}

export default function Dashboard({ onNavigateToRevenueAuditor, onNavigateToPermitPredictor, onNavigateToEventBlueprint, onNavigateToMyReports, onNavigateToAccountSettings, onNavigateToPricing }: DashboardProps) {
  const { profile, signOut } = useAuth();
  const [purchases, setPurchases] = useState<UserPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanCount, setScanCount] = useState(0);
  const [totalSavings, setTotalSavings] = useState(0);

  useEffect(() => {
    loadPurchases();
    loadStats();
  }, []);

  const loadPurchases = async () => {
    try {
      const { data, error } = await supabase
        .from('user_purchases')
        .select('*')
        .order('purchased_at', { ascending: false });

      if (error) throw error;
      console.log('Loaded purchases:', data);
      setPurchases(data || []);
    } catch (error) {
      console.error('Error loading purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const { data: scans, error: scansError } = await supabase
        .from('revenue_scans')
        .select('scan_results')
        .eq('scan_status', 'completed');

      if (scansError) throw scansError;

      setScanCount(scans?.length || 0);

      const total = scans?.reduce((sum, scan) => {
        const results = scan.scan_results as any;
        return sum + (results?.total_annual_loss || 0);
      }, 0) || 0;

      setTotalSavings(total);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const hasPurchased = (productName: string) => {
    return purchases.some(p => p.product_name === productName);
  };

  const handleLogout = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center">
        <div className="text-xl text-gray-300">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        {/* Header Section */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl shadow-[0_0_40px_rgba(0,217,255,0.2)] border border-[#00D9FF]/30 p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Hey {profile?.truck_name}! 👋
              </h1>
              <p className="text-gray-400 text-sm sm:text-base">{profile?.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  console.log('View Pricing clicked!');
                  window.history.pushState({}, '', '/pricing');
                  if (onNavigateToPricing) {
                    onNavigateToPricing();
                  } else {
                    window.location.href = '/pricing';
                  }
                }}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition-all transform hover:scale-105"
              >
                <CreditCard size={20} />
                <span>View Pricing</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 px-4 py-2 text-gray-400 hover:text-[#00FF88] hover:bg-[#00FF88]/10 rounded-lg transition"
              >
                <LogOut size={20} />
                <span className="font-semibold">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Section - Only show if user has scans */}
        {scanCount > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl shadow-[0_0_20px_rgba(0,217,255,0.1)] border border-[#00D9FF]/30 p-6">
              <div className="flex items-center gap-3 mb-2">
                <FileBarChart className="text-[#FF6B35]" size={24} />
                <h3 className="text-sm font-semibold text-gray-400">Scans Completed</h3>
              </div>
              <p className="text-3xl font-bold text-white">{scanCount}</p>
            </div>
            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl shadow-[0_0_20px_rgba(0,217,255,0.1)] border border-[#00D9FF]/30 p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="text-[#00FF88]" size={24} />
                <h3 className="text-sm font-semibold text-gray-400">Potential Savings</h3>
              </div>
              <p className="text-3xl font-bold text-white">${totalSavings.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl shadow-[0_0_20px_rgba(0,217,255,0.1)] border border-[#00D9FF]/30 p-6">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle className="text-[#00D9FF]" size={24} />
                <h3 className="text-sm font-semibold text-gray-400">Products Owned</h3>
              </div>
              <p className="text-3xl font-bold text-white">{purchases.length}</p>
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-6">Your Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <NavigationCard
              icon="💰"
              title="Revenue Leak Auditor"
              description="Find hidden money in 5 minutes"
              buttonText="Start Scan →"
              owned={hasPurchased('Revenue Auditor')}
              onClick={onNavigateToRevenueAuditor}
            />
            <NavigationCard
              icon="🎯"
              title="Permit Predictor"
              description="Check approval odds before applying"
              buttonText="Check Odds →"
              owned={hasPurchased('Permit Predictor')}
              onClick={onNavigateToPermitPredictor}
            />
            <NavigationCard
              icon="📋"
              title="Event Blueprint"
              description="Auto-generate festival applications"
              buttonText="Browse Events →"
              owned={hasPurchased('Event Blueprint')}
              onClick={onNavigateToEventBlueprint}
            />
            <NavigationCard
              icon="📊"
              title="My Reports"
              description="View past scans and predictions"
              buttonText="View Reports →"
              owned={false}
              onClick={onNavigateToMyReports}
            />
            <NavigationCard
              icon="⚙️"
              title="Account Settings"
              description="Update profile and preferences"
              buttonText="Settings →"
              owned={false}
              onClick={onNavigateToAccountSettings}
            />
          </div>
        </div>

        {/* Upsell Section - Show if no purchases */}
        {!loading && purchases.length === 0 && (
          <div className="bg-gradient-to-r from-[#FF6B35] to-[#FF006E] rounded-2xl shadow-[0_0_40px_rgba(255,107,53,0.4)] border-2 border-[#FF6B35] p-8 text-white relative z-10">
            <div className="flex items-start gap-6">
              <Flame size={32} className="text-[#00FF88] flex-shrink-0" />
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-2">Unlock Full Access</h2>
                <p className="text-white/90 mb-6">Get all 3 products for $597 (save $144)</p>
                <button
                  type="button"
                  onClick={() => {
                    console.log('Buy Bundle clicked! Navigating to pricing...');
                    console.log('onNavigateToPricing exists:', !!onNavigateToPricing);
                    window.history.pushState({}, '', '/pricing');
                    if (onNavigateToPricing) {
                      onNavigateToPricing();
                    } else {
                      window.location.href = '/pricing';
                    }
                  }}
                  className="relative z-20 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-8 rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] transition-all transform hover:scale-105 inline-flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  Buy Bundle →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
