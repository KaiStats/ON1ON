import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { generateDemoAlerts, clearDemoAlerts } from '../../lib/demoAlerts';
import { Sparkles, Trash2, CheckCircle, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';

interface AIAdvisorTestProps {
  onNavigateToAIAdvisor?: () => void;
  onBack?: () => void;
}

export default function AIAdvisorTest({ onNavigateToAIAdvisor, onBack }: AIAdvisorTestProps) {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleGenerateDemo = async () => {
    if (!user) {
      setMessage({ type: 'error', text: 'Please log in first' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      await generateDemoAlerts(user.id, profile?.truck_name || 'Your Truck');
      setMessage({
        type: 'success',
        text: '8 demo alerts generated successfully! Navigate to AI Advisor to see them.',
      });
    } catch (error: any) {
      console.error('Error generating demo alerts:', error);
      setMessage({
        type: 'error',
        text: `Failed to generate demo data: ${error.message || 'Unknown error'}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClearDemo = async () => {
    if (!user) {
      setMessage({ type: 'error', text: 'Please log in first' });
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to clear all AI alerts? This cannot be undone.'
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage(null);

    try {
      await clearDemoAlerts(user.id);
      setMessage({
        type: 'success',
        text: 'All AI alerts cleared successfully!',
      });
    } catch (error: any) {
      console.error('Error clearing demo alerts:', error);
      setMessage({
        type: 'error',
        text: `Failed to clear demo data: ${error.message || 'Unknown error'}`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] text-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
        )}

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl border-2 border-[#00D9FF]/30 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-xl p-3">
              <Sparkles size={32} className="text-black" />
            </div>
            <div>
              <h1 className="text-3xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
                AI Advisor Testing
              </h1>
              <p className="text-gray-400 mt-1">Generate or clear demo alert data</p>
            </div>
          </div>

          {!user && (
            <div className="bg-[#FF006E]/10 border border-[#FF006E]/30 rounded-lg p-4 mb-6 flex items-center gap-3">
              <AlertCircle size={24} className="text-[#FF006E] flex-shrink-0" />
              <div>
                <p className="font-bold text-[#FF006E]">Not Logged In</p>
                <p className="text-sm text-gray-300">Please log in to generate demo data</p>
              </div>
            </div>
          )}

          {user && (
            <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/30 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-400">Logged in as:</p>
              <p className="font-bold text-white">{user.email}</p>
              {profile?.truck_name && (
                <p className="text-sm text-gray-300 mt-1">Truck: {profile.truck_name}</p>
              )}
            </div>
          )}

          {message && (
            <div
              className={`border rounded-lg p-4 mb-6 flex items-start gap-3 ${
                message.type === 'success'
                  ? 'bg-[#00FF88]/10 border-[#00FF88]/30'
                  : 'bg-[#FF006E]/10 border-[#FF006E]/30'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle size={24} className="text-[#00FF88] flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={24} className="text-[#FF006E] flex-shrink-0 mt-0.5" />
              )}
              <p
                className={message.type === 'success' ? 'text-[#00FF88]' : 'text-[#FF006E]'}
              >
                {message.text}
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div className="bg-[#0a0a0a] rounded-xl p-6 border border-[#00FF88]/30">
              <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                <Sparkles size={24} className="text-[#00FF88]" />
                Generate Demo Alerts
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                Creates 8 sample AI revenue alerts for testing:
              </p>
              <ul className="text-sm text-gray-300 space-y-1 mb-4 ml-4">
                <li>• Pricing: Carnitas tacos underpriced (+$8,200/mo)</li>
                <li>• Location: High-traffic spot available (+$9,600/mo)</li>
                <li>• Permit: Health permit renewal due (+$2,500 risk)</li>
                <li>• Event: Festival vendor opportunity (+$17,500)</li>
                <li>• Violation: Parking restriction risk (+$1,150)</li>
                <li>• Weather: Optimal weather window (+$1,800)</li>
                <li>• Menu: Trending birria item (+$11,000/mo)</li>
                <li>• Competition: Breakfast hours gap (+$5,000/mo)</li>
              </ul>
              <button
                onClick={handleGenerateDemo}
                disabled={loading || !user}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    <span>Generate 8 Demo Alerts</span>
                  </>
                )}
              </button>
            </div>

            <div className="bg-[#0a0a0a] rounded-xl p-6 border border-[#FF006E]/30">
              <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                <Trash2 size={24} className="text-[#FF006E]" />
                Clear All Alerts
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                Removes all AI alerts from your account. This action cannot be undone.
              </p>
              <button
                onClick={handleClearDemo}
                disabled={loading || !user}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#FF006E]/20 border-2 border-[#FF006E]/50 text-[#FF006E] font-bold rounded-lg hover:bg-[#FF006E]/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Clearing...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={20} />
                    <span>Clear All Alerts</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {onNavigateToAIAdvisor && (
            <div className="mt-6 pt-6 border-t border-[#00D9FF]/20">
              <button
                onClick={onNavigateToAIAdvisor}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#00D9FF]/20 border border-[#00D9FF]/50 text-[#00D9FF] font-bold rounded-lg hover:bg-[#00D9FF]/30 transition"
              >
                <Sparkles size={20} />
                View AI Advisor Dashboard
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/20">
          <h3 className="font-bold text-white mb-3">Testing Workflow</h3>
          <ol className="text-sm text-gray-300 space-y-2 ml-4">
            <li>1. Click "Generate 8 Demo Alerts" to populate test data</li>
            <li>2. Navigate to AI Advisor dashboard to view alerts</li>
            <li>3. Test filtering by type, status, and sorting</li>
            <li>4. Mark some alerts as complete, dismiss others</li>
            <li>5. Verify changes persist after refresh</li>
            <li>6. Clear alerts when done testing</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
