import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';

interface BreadcrumbItem {
  label: string;
  path: string;
}

const routeLabels: Record<string, string> = {
  '/': 'Home',
  '/dashboard': 'Dashboard',
  '/my-reports': 'My Reports',
  '/ai-advisor': 'AI Advisor',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
  '/settings/account': 'Account',
  '/settings/billing': 'Billing',
  '/pricing': 'Pricing',
  '/referrals': 'Referrals'
};

export default function Breadcrumbs() {
  const navigate = useNavigate();
  const location = useLocation();

  const pathnames = location.pathname.split('/').filter(x => x);

  if (pathnames.length === 0) {
    return null;
  }

  const breadcrumbs: BreadcrumbItem[] = pathnames.map((_, index) => {
    const path = `/${pathnames.slice(0, index + 1).join('/')}`;
    const label = routeLabels[path] || pathnames[index].charAt(0).toUpperCase() + pathnames[index].slice(1);

    return { label, path };
  });

  const handleNavigation = (path: string) => {
    triggerHaptic('light');
    navigate(path);
  };

  return (
    <nav aria-label="Breadcrumb" className="hidden md:flex items-center space-x-2 text-sm mb-6 bg-black/20 px-4 py-2 rounded-lg backdrop-blur-sm">
      <ol className="flex items-center space-x-2">
        <li>
          <button
            onClick={() => handleNavigation('/dashboard')}
            className="flex items-center text-gray-400 hover:text-[#00D9FF] transition-all duration-150 active:scale-95 transform focus:outline-none focus:ring-2 focus:ring-[#00D9FF]/50 rounded p-1"
            aria-label="Go to dashboard"
          >
            <Home size={16} />
          </button>
        </li>

        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;

          return (
            <li key={crumb.path} className="flex items-center space-x-2">
              <ChevronRight size={14} className="text-gray-600" aria-hidden="true" />
              {isLast ? (
                <span className="text-white font-medium px-2 py-1" aria-current="page">
                  {crumb.label}
                </span>
              ) : (
                <button
                  onClick={() => handleNavigation(crumb.path)}
                  className="text-gray-400 hover:text-[#00D9FF] transition-all duration-150 active:scale-95 transform focus:outline-none focus:ring-2 focus:ring-[#00D9FF]/50 rounded px-2 py-1 hover:bg-white/5"
                >
                  {crumb.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
