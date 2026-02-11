import { useState } from 'react';
import { Home, User, Settings, DollarSign, TrendingUp, Brain, Gift, Database, AlertTriangle, FileText } from 'lucide-react';

export default function TestPage() {
  const [selectedPage, setSelectedPage] = useState<'landing' | 'pricing' | 'signup' | 'login' | 'why' | 'privacy' | 'terms'>('landing');

  const pages = [
    { id: 'landing', name: 'Landing Page', icon: Home, path: '/' },
    { id: 'pricing', name: 'Pricing', icon: DollarSign, path: '/pricing' },
    { id: 'signup', name: 'Sign Up', icon: User, path: '/signup' },
    { id: 'login', name: 'Login', icon: User, path: '/login' },
    { id: 'why', name: 'Why ON1ON', icon: Brain, path: '/why-on1on' },
    { id: 'privacy', name: 'Privacy Policy', icon: FileText, path: '/privacy' },
    { id: 'terms', name: 'Terms of Service', icon: FileText, path: '/terms' },
  ];

  const handleNavigate = (pageId: string, path: string) => {
    window.location.href = path;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            Site <span className="text-[#00FF88]">Navigation Test</span>
          </h1>
          <p className="text-xl text-gray-400">
            Click any page to navigate and test the site
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pages.map((page) => {
            const Icon = page.icon;
            return (
              <button
                key={page.id}
                onClick={() => handleNavigate(page.id, page.path)}
                className="group relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#00D9FF]/30 hover:border-[#00FF88] transition-all duration-300 hover:scale-105 text-left"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 flex items-center justify-center group-hover:shadow-[0_0_20px_rgba(0,255,136,0.4)] transition-all duration-300">
                    <Icon className="text-[#00FF88]" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-[#00FF88] transition-colors">
                      {page.name}
                    </h3>
                  </div>
                </div>
                <p className="text-gray-400 text-sm">{page.path}</p>
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-2 h-2 bg-[#00FF88] rounded-full animate-pulse"></div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-12 bg-gradient-to-r from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#00FF88]/30">
          <h2 className="text-2xl font-bold mb-4 text-center">
            Development & Testing
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <a
              href="/diagnostic"
              className="flex items-center gap-3 bg-[#0a0a0a] rounded-lg p-4 border border-[#00D9FF]/30 hover:border-[#00D9FF] transition-all"
            >
              <AlertTriangle className="text-[#00D9FF]" size={20} />
              <span className="font-semibold">Diagnostic Test</span>
            </a>
            <a
              href="/button-test"
              className="flex items-center gap-3 bg-[#0a0a0a] rounded-lg p-4 border border-[#00D9FF]/30 hover:border-[#00D9FF] transition-all"
            >
              <Settings className="text-[#00D9FF]" size={20} />
              <span className="font-semibold">Button Test</span>
            </a>
            <a
              href="/integration-test"
              className="flex items-center gap-3 bg-[#0a0a0a] rounded-lg p-4 border border-[#00D9FF]/30 hover:border-[#00D9FF] transition-all"
            >
              <Database className="text-[#00D9FF]" size={20} />
              <span className="font-semibold">Integration Test</span>
            </a>
            <a
              href="/performance"
              className="flex items-center gap-3 bg-[#0a0a0a] rounded-lg p-4 border border-[#00D9FF]/30 hover:border-[#00D9FF] transition-all"
            >
              <TrendingUp className="text-[#00D9FF]" size={20} />
              <span className="font-semibold">Performance Test</span>
            </a>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">
            This test page is only available in development mode
          </p>
        </div>
      </div>
    </div>
  );
}
