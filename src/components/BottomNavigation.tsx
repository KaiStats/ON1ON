import { useNavigate, useLocation } from 'react-router-dom';
import { Home, FileText, Settings, TrendingUp, type LucideIcon } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';

interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

const navItems: NavItem[] = [
  {
    path: '/dashboard',
    label: 'Home',
    icon: Home
  },
  {
    path: '/my-reports',
    label: 'Reports',
    icon: FileText
  },
  {
    path: '/ai-advisor',
    label: 'AI Advisor',
    icon: TrendingUp
  },
  {
    path: '/settings',
    label: 'Settings',
    icon: Settings
  }
];

export default function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path: string) => {
    triggerHaptic('light');
    navigate(path);
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <>
      <div className="h-20 md:hidden" />

      <nav className="fixed bottom-0 left-0 right-0 bg-[#0a0a0a] border-t border-[#00D9FF]/20 md:hidden z-40 safe-area-bottom">
        <div className="flex items-center justify-around h-20">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className={`flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 relative ${
                  active ? 'text-[#00FF88]' : 'text-gray-400'
                }`}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
              >
                {active && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-b-full" />
                )}

                <div className="relative">
                  <Icon
                    size={24}
                    className={`transition-transform duration-200 ${active ? 'scale-110' : ''}`}
                    strokeWidth={active ? 2.5 : 2}
                  />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#FF006E] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-[#0a0a0a]">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </div>

                <span className={`text-xs mt-1 font-medium ${active ? 'font-bold' : ''}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
