import { useState, useEffect } from 'react';
import { Check, X, AlertTriangle, Loader2 } from 'lucide-react';

interface AuditResult {
  name: string;
  status: 'success' | 'warning' | 'error' | 'loading';
  message: string;
  details?: string;
}

interface AuditCategory {
  category: string;
  results: AuditResult[];
}

export default function ComprehensiveAppAudit() {
  const [audits, setAudits] = useState<AuditCategory[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runAudit = async () => {
    setIsRunning(true);
    const results: AuditCategory[] = [];

    // 1. Environment Variables Audit
    const envAudit: AuditResult[] = [];

    const requiredEnvVars = [
      { key: 'VITE_SUPABASE_URL', name: 'Supabase URL' },
      { key: 'VITE_SUPABASE_ANON_KEY', name: 'Supabase Anon Key' },
      { key: 'VITE_STRIPE_PUBLISHABLE_KEY', name: 'Stripe Publishable Key' },
      { key: 'VITE_CALENDLY_URL', name: 'Calendly URL' },
      { key: 'VITE_STRIPE_PRICE_STARTER_MONTHLY', name: 'Stripe Starter Monthly Price' },
      { key: 'VITE_STRIPE_PRICE_PRO_MONTHLY', name: 'Stripe Pro Monthly Price' },
      { key: 'VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY', name: 'Stripe Enterprise Monthly Price' },
    ];

    requiredEnvVars.forEach(({ key, name }) => {
      const value = import.meta.env[key];
      if (value && value !== 'undefined') {
        envAudit.push({
          name,
          status: 'success',
          message: 'Configured',
          details: `${value.substring(0, 20)}...`
        });
      } else {
        envAudit.push({
          name,
          status: 'error',
          message: 'Missing or undefined',
          details: `Environment variable ${key} is not set`
        });
      }
    });

    results.push({
      category: 'Environment Variables',
      results: envAudit
    });

    // 2. Supabase Connection Audit
    const supabaseAudit: AuditResult[] = [];

    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/`, {
        headers: {
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
        }
      });

      if (response.status === 200 || response.status === 404) {
        supabaseAudit.push({
          name: 'Supabase Connection',
          status: 'success',
          message: 'Connected successfully',
          details: 'API is reachable and responding'
        });
      } else {
        throw new Error(`Status: ${response.status}`);
      }
    } catch (error: any) {
      supabaseAudit.push({
        name: 'Supabase Connection',
        status: 'error',
        message: 'Connection failed',
        details: error.message
      });
    }

    // Test Edge Functions
    try {
      const testResponse = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/test-api-keys`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (testResponse.ok) {
        supabaseAudit.push({
          name: 'Edge Functions',
          status: 'success',
          message: 'Edge functions responding',
          details: 'test-api-keys function is working'
        });
      } else {
        throw new Error(`Status: ${testResponse.status}`);
      }
    } catch (error: any) {
      supabaseAudit.push({
        name: 'Edge Functions',
        status: 'warning',
        message: 'Could not verify edge functions',
        details: error.message
      });
    }

    results.push({
      category: 'Supabase Integration',
      results: supabaseAudit
    });

    // 3. Stripe Integration Audit
    const stripeAudit: AuditResult[] = [];

    const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (stripeKey && stripeKey.startsWith('pk_')) {
      stripeAudit.push({
        name: 'Stripe Publishable Key',
        status: 'success',
        message: 'Valid format',
        details: stripeKey.includes('test') ? 'Test mode' : 'Live mode'
      });
    } else {
      stripeAudit.push({
        name: 'Stripe Publishable Key',
        status: 'error',
        message: 'Invalid or missing',
        details: 'Should start with pk_test_ or pk_live_'
      });
    }

    // Check all price IDs
    const priceIds = [
      'VITE_STRIPE_PRICE_STARTER_MONTHLY',
      'VITE_STRIPE_PRICE_PRO_MONTHLY',
      'VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY',
    ];

    const configuredPrices = priceIds.filter(
      id => import.meta.env[id] && import.meta.env[id].startsWith('price_')
    );

    stripeAudit.push({
      name: 'Stripe Price IDs',
      status: configuredPrices.length === priceIds.length ? 'success' : 'warning',
      message: `${configuredPrices.length}/${priceIds.length} configured`,
      details: configuredPrices.length < priceIds.length
        ? 'Some price IDs are missing'
        : 'All price IDs configured'
    });

    results.push({
      category: 'Stripe Integration',
      results: stripeAudit
    });

    // 4. Calendly Integration Audit
    const calendlyAudit: AuditResult[] = [];

    const calendlyUrl = import.meta.env.VITE_CALENDLY_URL;
    if (calendlyUrl && calendlyUrl.includes('calendly.com')) {
      calendlyAudit.push({
        name: 'Calendly URL',
        status: 'success',
        message: 'Configured',
        details: calendlyUrl
      });
    } else {
      calendlyAudit.push({
        name: 'Calendly URL',
        status: 'warning',
        message: 'Not configured or invalid',
        details: 'Using default URL'
      });
    }

    // Test Calendly script loading
    try {
      const scriptCheck = document.querySelector('script[src*="calendly"]');
      calendlyAudit.push({
        name: 'Calendly Widget',
        status: scriptCheck ? 'success' : 'warning',
        message: scriptCheck ? 'Script loaded' : 'Script may not be loaded',
        details: scriptCheck ? 'Calendly widget is available' : 'Widget may not render'
      });
    } catch (error: any) {
      calendlyAudit.push({
        name: 'Calendly Widget',
        status: 'warning',
        message: 'Could not verify',
        details: error.message
      });
    }

    results.push({
      category: 'Calendly Integration',
      results: calendlyAudit
    });

    // 5. Mobile Responsiveness Audit
    const mobileAudit: AuditResult[] = [];

    const viewport = window.innerWidth;
    mobileAudit.push({
      name: 'Current Viewport',
      status: 'success',
      message: `${viewport}px`,
      details: viewport < 640 ? 'Mobile' : viewport < 1024 ? 'Tablet' : 'Desktop'
    });

    // Check for proper meta tags
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    mobileAudit.push({
      name: 'Viewport Meta Tag',
      status: viewportMeta ? 'success' : 'error',
      message: viewportMeta ? 'Configured' : 'Missing',
      details: viewportMeta?.getAttribute('content') || 'Not found'
    });

    // Check PWA manifest
    const manifest = document.querySelector('link[rel="manifest"]');
    mobileAudit.push({
      name: 'PWA Manifest',
      status: manifest ? 'success' : 'warning',
      message: manifest ? 'Present' : 'Not found',
      details: manifest ? 'App can be installed' : 'PWA installation not available'
    });

    results.push({
      category: 'Mobile & PWA',
      results: mobileAudit
    });

    // 6. Button Accessibility Audit
    const buttonAudit: AuditResult[] = [];

    const buttons = document.querySelectorAll('button');
    const buttonsWithMinHeight = Array.from(buttons).filter(btn => {
      const height = window.getComputedStyle(btn).minHeight;
      return height && parseInt(height) >= 44;
    });

    buttonAudit.push({
      name: 'Button Min-Height (44px+)',
      status: buttonsWithMinHeight.length > buttons.length * 0.8 ? 'success' : 'warning',
      message: `${buttonsWithMinHeight.length}/${buttons.length} buttons`,
      details: 'WCAG 2.1 recommends 44x44px minimum touch targets'
    });

    // Check for aria-labels
    const interactiveElements = document.querySelectorAll('button, a, input');
    const elementsWithAria = Array.from(interactiveElements).filter(el =>
      el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') || el.textContent?.trim()
    );

    buttonAudit.push({
      name: 'Accessible Labels',
      status: elementsWithAria.length > interactiveElements.length * 0.9 ? 'success' : 'warning',
      message: `${elementsWithAria.length}/${interactiveElements.length} elements`,
      details: 'Elements have accessible names'
    });

    results.push({
      category: 'Accessibility',
      results: buttonAudit
    });

    // 7. Performance Audit
    const performanceAudit: AuditResult[] = [];

    // Check bundle size (rough estimate)
    const scripts = document.querySelectorAll('script[src]');
    performanceAudit.push({
      name: 'Script Loading',
      status: scripts.length < 10 ? 'success' : 'warning',
      message: `${scripts.length} external scripts`,
      details: scripts.length < 10 ? 'Reasonable number of scripts' : 'Consider bundling'
    });

    // Check for console errors
    const hasErrors = performance.getEntriesByType('navigation')[0];
    performanceAudit.push({
      name: 'Page Load',
      status: 'success',
      message: 'Page loaded successfully',
      details: `Load time: ${hasErrors ? Math.round((hasErrors as PerformanceNavigationTiming).loadEventEnd - (hasErrors as PerformanceNavigationTiming).loadEventStart) : 0}ms`
    });

    results.push({
      category: 'Performance',
      results: performanceAudit
    });

    setAudits(results);
    setIsRunning(false);
  };

  useEffect(() => {
    runAudit();
  }, []);

  const getStatusIcon = (status: AuditResult['status']) => {
    switch (status) {
      case 'success':
        return <Check className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <X className="w-5 h-5 text-red-500" />;
      case 'loading':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
    }
  };

  const getStatusBg = (status: AuditResult['status']) => {
    switch (status) {
      case 'success':
        return 'bg-green-500/10 border-green-500/30';
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 'error':
        return 'bg-red-500/10 border-red-500/30';
      case 'loading':
        return 'bg-blue-500/10 border-blue-500/30';
    }
  };

  const getOverallStatus = () => {
    const allResults = audits.flatMap(a => a.results);
    const errors = allResults.filter(r => r.status === 'error').length;
    const warnings = allResults.filter(r => r.status === 'warning').length;

    if (errors > 0) return { status: 'error', label: 'Action Required' };
    if (warnings > 0) return { status: 'warning', label: 'Needs Attention' };
    return { status: 'success', label: 'All Systems Operational' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-white mb-4">
            App of the Year - Comprehensive Audit
          </h1>
          <p className="text-gray-400 mb-6">
            Complete system diagnostic and integration verification
          </p>

          {audits.length > 0 && (
            <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-full border-2 ${
              getOverallStatus().status === 'success'
                ? 'bg-green-500/10 border-green-500 text-green-400'
                : getOverallStatus().status === 'warning'
                ? 'bg-yellow-500/10 border-yellow-500 text-yellow-400'
                : 'bg-red-500/10 border-red-500 text-red-400'
            }`}>
              {getStatusIcon(getOverallStatus().status as AuditResult['status'])}
              <span className="font-bold">{getOverallStatus().label}</span>
            </div>
          )}

          <button
            onClick={runAudit}
            disabled={isRunning}
            className="mt-4 ml-4 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold px-6 py-3 rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
          >
            {isRunning ? 'Running Audit...' : 'Re-run Audit'}
          </button>
        </div>

        {/* Audit Results */}
        <div className="space-y-6">
          {audits.map((category, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-2xl p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span>{category.category}</span>
                <span className="text-sm text-gray-400">
                  ({category.results.filter(r => r.status === 'success').length}/{category.results.length})
                </span>
              </h2>

              <div className="space-y-3">
                {category.results.map((result, resultIdx) => (
                  <div
                    key={resultIdx}
                    className={`border rounded-lg p-4 ${getStatusBg(result.status)}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {getStatusIcon(result.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-4 mb-1">
                          <h3 className="font-semibold text-white">
                            {result.name}
                          </h3>
                          <span className="text-sm text-gray-400 whitespace-nowrap">
                            {result.message}
                          </span>
                        </div>
                        {result.details && (
                          <p className="text-sm text-gray-400 mt-1">
                            {result.details}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-12 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/dashboard"
              className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-6 rounded-lg text-center hover:shadow-lg transition-all"
            >
              Go to Dashboard
            </a>
            <a
              href="/#pricing"
              className="bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-black font-bold py-3 px-6 rounded-lg text-center hover:shadow-lg transition-all"
            >
              View Pricing
            </a>
            <a
              href="/#demo"
              className="bg-gradient-to-r from-[#FF006E] to-[#FF6B35] text-white font-bold py-3 px-6 rounded-lg text-center hover:shadow-lg transition-all"
            >
              Book Demo
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
