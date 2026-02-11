import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, FileText, Settings, TrendingUp, Gift, Menu, X } from 'lucide-react';
import { useIsMobile } from '../hooks/useResponsive';
import { useAuth } from '../contexts/AuthContext';

export default function MobileNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  const isMobile = useIsMobile();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Determine current view from location
  const getCurrentView = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'dashboard';
    if (path === '/my-reports') return 'my-reports';
    if (path === '/analytics') return 'analytics';
    if (path === '/referrals') return 'referrals';
    if (path === '/settings') return 'settings';
    return 'dashboard';
  };

  const currentView = getCurrentView();

  if (!isMobile) return null;

  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'my-reports', icon: FileText, label: 'Reports' },
    { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
    { id: 'referrals', icon: Gift, label: 'Referrals' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-[#1a1a2e] border-t-2 border-[#00D9FF]/20 z-50 safe-area-inset-bottom">
        <div className="flex items-center justify-around px-2 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => navigate(`/${item.id}`)}
                className={`flex flex-col items-center justify-center min-w-[60px] min-h-[44px] px-3 py-2 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 text-[#00FF88]'
                    : 'text-gray-400 hover:text-white'
                }`}
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  touchAction: 'manipulation'
                }}
              >
                <Icon size={20} className={isActive ? 'text-[#00FF88]' : ''} />
                <span className="text-xs mt-1 font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="fixed top-4 right-4 z-50 bg-[#1a1a2e] border-2 border-[#00D9FF]/20 rounded-lg p-3 min-w-[44px] min-h-[44px] flex items-center justify-center"
        style={{
          WebkitTapHighlightColor: 'transparent',
          touchAction: 'manipulation'
        }}
      >
        {isMenuOpen ? (
          <X size={24} className="text-white" />
        ) : (
          <Menu size={24} className="text-white" />
        )}
      </button>

      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40" onClick={() => setIsMenuOpen(false)}>
          <div
            className="absolute top-16 right-4 bg-[#1a1a2e] border-2 border-[#00D9FF]/20 rounded-xl p-4 min-w-[200px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <button
                onClick={() => {
                  navigate('/pricing');
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 rounded-lg hover:bg-[#00D9FF]/10 text-white min-h-[44px] flex items-center"
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  touchAction: 'manipulation'
                }}
              >
                Pricing
              </button>
              <button
                onClick={() => {
                  navigate('/ai-advisor');
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 rounded-lg hover:bg-[#00D9FF]/10 text-white min-h-[44px] flex items-center"
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  touchAction: 'manipulation'
                }}
              >
                AI Advisor
              </button>
              <button
                onClick={async () => {
                  await signOut();
                  navigate('/');
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 rounded-lg hover:bg-red-500/10 text-red-400 min-h-[44px] flex items-center"
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  touchAction: 'manipulation'
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
