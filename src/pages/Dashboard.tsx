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
  TrendingUp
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
    <div className="bg-white rounded-xl border-2 border-gray-200 hover:border-[#FF6B35] transition-all p-6 relative">
      {owned && (
        <div className="absolute top-4 right-4 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
          <CheckCircle size={14} />
          OWNED
        </div>
      )}
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-4">{description}</p>
      <button
        onClick={onClick}
        className="w-full bg-[#FF6B35] hover:bg-[#ff5722] text-white font-semibold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2"
      >
        {buttonText}
      </button>
    </div>
  );
}

interface DashboardProps {
  onNavigateToRevenueAuditor: () => void;
}

export default function Dashboard({ onNavigateToRevenueAuditor }: DashboardProps) {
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
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                Hey {profile?.truck_name}! 👋
              </h1>
              <p className="text-gray-600 text-sm sm:text-base">{profile?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-4 py-2 text-gray-600 hover:text-[#FF6B35] hover:bg-orange-50 rounded-lg transition self-start sm:self-auto"
            >
              <LogOut size={20} />
              <span className="font-semibold">Logout</span>
            </button>
          </div>
        </div>

        {/* Stats Section - Only show if user has scans */}
        {scanCount > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <FileBarChart className="text-[#FF6B35]" size={24} />
                <h3 className="text-sm font-semibold text-gray-600">Scans Completed</h3>
              </div>
              <p className="text-3xl font-bold text-gray-900">{scanCount}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="text-green-500" size={24} />
                <h3 className="text-sm font-semibold text-gray-600">Potential Savings</h3>
              </div>
              <p className="text-3xl font-bold text-gray-900">${totalSavings.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle className="text-blue-500" size={24} />
                <h3 className="text-sm font-semibold text-gray-600">Products Owned</h3>
              </div>
              <p className="text-3xl font-bold text-gray-900">{purchases.length}</p>
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Your Tools</h2>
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
              onClick={() => {
                window.history.pushState({}, '', '/permit-predictor');
                window.location.reload();
              }}
            />
            <NavigationCard
              icon="📋"
              title="Event Blueprint"
              description="Auto-generate festival applications"
              buttonText="Browse Events →"
              owned={hasPurchased('Event Blueprint')}
            />
            <NavigationCard
              icon="📊"
              title="My Reports"
              description="View past scans and predictions"
              buttonText="View Reports →"
              owned={false}
            />
            <NavigationCard
              icon="⚙️"
              title="Account Settings"
              description="Update profile and preferences"
              buttonText="Settings →"
              owned={false}
            />
          </div>
        </div>

        {/* Upsell Section - Show if no purchases */}
        {purchases.length === 0 && (
          <div className="bg-gradient-to-r from-[#FF6B35] to-[#ff5722] rounded-2xl shadow-xl p-8 text-white">
            <div className="flex items-start gap-3 mb-4">
              <Flame size={32} />
              <div>
                <h2 className="text-2xl font-bold mb-2">Unlock Full Access</h2>
                <p className="text-orange-100 mb-6">Get all 3 products for $597 (save $144)</p>
                <button className="bg-white text-[#FF6B35] font-bold py-3 px-8 rounded-lg hover:bg-gray-100 transition inline-flex items-center gap-2">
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
