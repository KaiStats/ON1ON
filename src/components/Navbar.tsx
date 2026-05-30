import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Menu, X, User, Settings, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Prevent body scroll when mobile menu is open (iOS fix)
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [mobileMenuOpen]);

  // Focus trap for mobile menu
  useEffect(() => {
    if (!mobileMenuOpen || !mobileMenuRef.current) return;

    // Focus the close button when menu opens
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const focusableElements = mobileMenuRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      if (!focusableElements || focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLogin = () => {
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const handleSignUp = () => {
    setMobileMenuOpen(false);
    navigate('/signup');
  };

  const handleDashboard = () => {
    setMobileMenuOpen(false);
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/dashboard');
  };

  const scrollToDemo = () => {
    setMobileMenuOpen(false);
    const demoSection = document.getElementById('demo');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    await signOut();
    navigate('/');
  };

  const handleSettings = () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('/settings');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuOpen]);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[60] bg-black/90 backdrop-blur-md border-b border-[#00FF88]/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <a href="/" className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-[#00FF88] to-[#00D9FF] rounded-lg flex items-center justify-center">
                  <span className="text-black font-bold text-sm">ON</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-white font-bold text-xl leading-tight">ON1ON.Live</span>
                  <span className="text-gray-400 text-xs leading-tight hidden lg:block">Stop Losing $14K/Year</span>
                </div>
              </a>
            </div>

            <div className="hidden lg:flex items-center space-x-6">
              <button onClick={() => navigate(ROUTES.FREE_SCAN)} className="text-gray-300 hover:text-[#00FF88] text-sm font-medium transition-colors">Free Scan</button>
              <button onClick={() => navigate(ROUTES.PRICING)} className="text-gray-300 hover:text-[#00FF88] text-sm font-medium transition-colors">Pricing</button>
              <button onClick={() => navigate(ROUTES.DEFAULT_PREDICTOR)} className="text-gray-300 hover:text-[#00FF88] text-sm font-medium transition-colors">Default Predictor</button>
              <button onClick={() => navigate(ROUTES.PERMIT_PREDICTION)} className="text-gray-300 hover:text-[#00FF88] text-sm font-medium transition-colors">Permit Predictor</button>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-3">
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-4 sm:px-6 py-3 min-h-[48px] bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-lg hover:shadow-[#00FF88]/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-black active:scale-95"
                    aria-expanded={userMenuOpen}
                    aria-haspopup="true"
                  >
                    <User size={20} />
                    <span className="hidden sm:inline">Account</span>
                    <ChevronDown size={16} className={`transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50">
                      <button
                        onClick={handleDashboard}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:bg-gray-50"
                      >
                        <LayoutDashboard size={18} />
                        <span className="font-medium">Dashboard</span>
                      </button>
                      <button
                        onClick={handleSettings}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:bg-gray-50"
                      >
                        <Settings size={18} />
                        <span className="font-medium">Settings</span>
                      </button>
                      <div className="border-t border-gray-200 my-1"></div>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left text-red-600 hover:bg-red-50 transition-colors focus:outline-none focus:bg-red-50"
                      >
                        <LogOut size={18} />
                        <span className="font-medium">Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <button
                    onClick={scrollToDemo}
                    className="hidden sm:flex items-center gap-2 px-4 sm:px-6 py-3 min-h-[48px] bg-gradient-to-r from-[#FF006E] to-[#FF6B35] text-white font-bold rounded-lg hover:shadow-lg hover:shadow-[#FF006E]/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#FF006E] focus:ring-offset-2 focus:ring-offset-black active:scale-95"
                    aria-label="Book a demo"
                  >
                    <Calendar size={16} />
                    <span>Book Demo</span>
                  </button>
                  <button
                    onClick={handleLogin}
                    className="hidden md:flex items-center px-4 py-3 min-h-[48px] text-white hover:text-[#00D9FF] font-semibold transition-colors duration-300 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-[#00D9FF] focus:ring-offset-2 focus:ring-offset-black active:scale-95"
                    aria-label="Login to your account"
                  >
                    Login
                  </button>
                  <button
                    onClick={handleSignUp}
                    className="hidden sm:block px-4 sm:px-6 py-3 min-h-[48px] bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-black font-bold rounded-lg hover:shadow-lg hover:shadow-[#FFD700]/50 transition-all duration-300 text-sm sm:text-base whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:ring-offset-2 focus:ring-offset-black active:scale-95"
                    aria-label="Get a quote"
                  >
                    Get Quote
                  </button>
                </>
              )}

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden hamburger-menu text-white p-2 min-w-[48px] min-h-[48px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-black active:scale-95"
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {mobileMenuOpen && (
        <>
          <div
            className="mobile-nav-overlay"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            ref={mobileMenuRef}
            className={`mobile-nav-menu ${mobileMenuOpen ? 'open' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            <button
              ref={closeButtonRef}
              onClick={() => setMobileMenuOpen(false)}
              className="mobile-menu-close min-w-[48px] min-h-[48px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 active:scale-95"
              aria-label="Close navigation menu"
            >
              <X size={24} className="text-gray-700" />
            </button>

            <div className="pt-16 pb-6">
              <div className="px-6 mb-8">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#00FF88] to-[#00D9FF] rounded-lg flex items-center justify-center">
                    <span className="text-black font-bold text-lg">ON</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-900 font-bold text-2xl leading-tight">ON1ON.Live</span>
                    <span className="text-gray-600 text-sm leading-tight">Stop Losing $14K/Year</span>
                  </div>
                </div>
              </div>

              <nav className="space-y-1">
                <button
                  onClick={scrollToDemo}
                  className="w-full text-left px-6 py-4 text-gray-900 font-semibold hover:bg-gray-50 transition-colors border-b border-gray-100 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-inset active:scale-[0.98]"
                  aria-label="Book a demo"
                >
                  <Calendar size={20} aria-hidden="true" />
                  <span>Book Demo</span>
                </button>
                <div className="px-6 py-4 text-gray-600 text-sm border-b border-gray-100">
                  <div className="font-semibold text-gray-900 mb-1">Join the Vegas Beta Program</div>
                  <div>Looking for first 25 founding members</div>
                </div>
              </nav>

              <div className="px-6 mt-8 space-y-3">
                {user ? (
                  <>
                    <button
                      onClick={handleDashboard}
                      className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-lg hover:shadow-[#00FF88]/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 active:scale-95"
                      aria-label="Go to dashboard"
                    >
                      <LayoutDashboard size={20} />
                      Dashboard
                    </button>
                    <button
                      onClick={handleSettings}
                      className="w-full flex items-center justify-center gap-2 px-6 py-4 border-2 border-gray-900 text-gray-900 font-bold rounded-lg hover:bg-gray-900 hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 active:scale-95"
                      aria-label="Go to settings"
                    >
                      <Settings size={20} />
                      Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 px-6 py-4 border-2 border-red-600 text-red-600 font-bold rounded-lg hover:bg-red-600 hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 active:scale-95"
                      aria-label="Logout"
                    >
                      <LogOut size={20} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleLogin}
                      className="w-full px-6 py-4 border-2 border-gray-900 text-gray-900 font-bold rounded-lg hover:bg-gray-900 hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 active:scale-95"
                      aria-label="Login to your account"
                    >
                      Login
                    </button>
                    <button
                      onClick={handleSignUp}
                      className="w-full primary-cta px-6 py-4 bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-black font-bold rounded-lg hover:shadow-lg hover:shadow-[#FFD700]/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:ring-offset-2 active:scale-95"
                      aria-label="Get a quote"
                    >
                      Get Quote
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
