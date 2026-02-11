import { ArrowLeft, FileText, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../lib/routes';

export default function MyReports() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleBack = () => {
    navigate(ROUTES.DASHBOARD);
  };

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-[#00D9FF] hover:text-[#00FF88] transition"
          >
            <ArrowLeft size={20} />
            <span className="font-semibold">Back to Dashboard</span>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl shadow-[0_0_40px_rgba(0,217,255,0.2)] border border-[#00D9FF]/30 p-12">
          <div className="text-center">
            <div className="inline-block p-6 bg-[#00D9FF]/10 rounded-full mb-6">
              <FileText className="text-[#00D9FF]" size={48} />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">My Reports</h1>
            <p className="text-gray-400 text-lg">
              Your reports and analytics will appear here once you start using ON1ON.Live tools.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
