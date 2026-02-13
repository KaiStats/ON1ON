import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface EnvCheck {
  name: string;
  value: string | undefined;
  required: boolean;
  category: 'Supabase' | 'Stripe' | 'App Config' | 'Optional';
}

export function EnvCheck() {
  const envChecks: EnvCheck[] = [
    { name: 'VITE_SUPABASE_URL', value: import.meta.env.VITE_SUPABASE_URL, required: true, category: 'Supabase' },
    { name: 'VITE_SUPABASE_ANON_KEY', value: import.meta.env.VITE_SUPABASE_ANON_KEY, required: true, category: 'Supabase' },

    { name: 'VITE_STRIPE_PUBLISHABLE_KEY', value: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY, required: true, category: 'Stripe' },
    { name: 'VITE_STRIPE_PRICE_STARTER_MONTHLY', value: import.meta.env.VITE_STRIPE_PRICE_STARTER_MONTHLY, required: true, category: 'Stripe' },
    { name: 'VITE_STRIPE_PRICE_STARTER_ANNUAL', value: import.meta.env.VITE_STRIPE_PRICE_STARTER_ANNUAL, required: true, category: 'Stripe' },
    { name: 'VITE_STRIPE_PRICE_PRO_MONTHLY', value: import.meta.env.VITE_STRIPE_PRICE_PRO_MONTHLY, required: true, category: 'Stripe' },
    { name: 'VITE_STRIPE_PRICE_PRO_ANNUAL', value: import.meta.env.VITE_STRIPE_PRICE_PRO_ANNUAL, required: true, category: 'Stripe' },
    { name: 'VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY', value: import.meta.env.VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY, required: true, category: 'Stripe' },
    { name: 'VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL', value: import.meta.env.VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL, required: true, category: 'Stripe' },

    { name: 'VITE_APP_DOMAIN', value: import.meta.env.VITE_APP_DOMAIN, required: true, category: 'App Config' },
    { name: 'VITE_APP_URL', value: import.meta.env.VITE_APP_URL, required: true, category: 'App Config' },
    { name: 'VITE_APP_VERSION', value: import.meta.env.VITE_APP_VERSION, required: true, category: 'App Config' },
    { name: 'VITE_CALENDLY_URL', value: import.meta.env.VITE_CALENDLY_URL, required: true, category: 'App Config' },

    { name: 'VITE_SENTRY_DSN', value: import.meta.env.VITE_SENTRY_DSN, required: false, category: 'Optional' },
    { name: 'VITE_FORMSPREE_URL', value: import.meta.env.VITE_FORMSPREE_URL, required: false, category: 'Optional' },
    { name: 'VITE_SUPPORT_PHONE', value: import.meta.env.VITE_SUPPORT_PHONE, required: false, category: 'Optional' },
    { name: 'VITE_SUPPORT_EMAIL', value: import.meta.env.VITE_SUPPORT_EMAIL, required: false, category: 'Optional' },
  ];

  const getStatus = (check: EnvCheck) => {
    if (!check.value || check.value === 'undefined' || check.value === '') {
      return check.required ? 'missing' : 'not-set';
    }
    return 'set';
  };

  const groupedChecks = envChecks.reduce((acc, check) => {
    if (!acc[check.category]) acc[check.category] = [];
    acc[check.category].push(check);
    return acc;
  }, {} as Record<string, EnvCheck[]>);

  const totalRequired = envChecks.filter(c => c.required).length;
  const setRequired = envChecks.filter(c => c.required && getStatus(c) === 'set').length;
  const missingRequired = envChecks.filter(c => c.required && getStatus(c) === 'missing');

  const allRequiredSet = missingRequired.length === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Environment Variables Verification
            </h1>
            <p className="text-slate-600">
              Check if all required environment variables are configured
            </p>
          </div>

          <div className={`p-6 rounded-xl mb-8 ${
            allRequiredSet
              ? 'bg-green-50 border-2 border-green-200'
              : 'bg-red-50 border-2 border-red-200'
          }`}>
            <div className="flex items-center gap-3 mb-2">
              {allRequiredSet ? (
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              ) : (
                <XCircle className="w-8 h-8 text-red-600" />
              )}
              <div>
                <h2 className="text-xl font-bold">
                  {allRequiredSet ? 'All Required Variables Set!' : 'Missing Required Variables'}
                </h2>
                <p className="text-sm">
                  {setRequired} of {totalRequired} required variables configured
                </p>
              </div>
            </div>
            {!allRequiredSet && (
              <div className="mt-4 p-4 bg-white rounded-lg">
                <p className="font-semibold text-red-900 mb-2">Missing Variables:</p>
                <ul className="list-disc list-inside space-y-1">
                  {missingRequired.map((check) => (
                    <li key={check.name} className="text-red-700 font-mono text-sm">
                      {check.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {Object.entries(groupedChecks).map(([category, checks]) => (
            <div key={category} className="mb-8">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                {category}
                <span className="text-sm font-normal text-slate-500">
                  ({checks.filter(c => getStatus(c) === 'set').length}/{checks.length})
                </span>
              </h3>

              <div className="space-y-3">
                {checks.map((check) => {
                  const status = getStatus(check);
                  return (
                    <div
                      key={check.name}
                      className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                        status === 'set'
                          ? 'bg-green-50 border-green-200'
                          : status === 'missing'
                          ? 'bg-red-50 border-red-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        {status === 'set' ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                        ) : status === 'missing' ? (
                          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-slate-400 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <code className="text-sm font-mono text-slate-900 block truncate">
                            {check.name}
                          </code>
                          {check.required && (
                            <span className="text-xs text-slate-500">Required</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          status === 'set'
                            ? 'bg-green-100 text-green-700'
                            : status === 'missing'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {status === 'set' ? 'SET' : status === 'missing' ? 'MISSING' : 'NOT SET'}
                        </span>

                        {check.value && status === 'set' && (
                          <code className="text-xs text-slate-500 max-w-xs truncate hidden sm:block">
                            {check.value.substring(0, 30)}...
                          </code>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mt-8 p-6 bg-blue-50 rounded-xl border-2 border-blue-200">
            <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Need Help?
            </h3>
            <div className="space-y-2 text-sm text-blue-800">
              <p>
                <strong>For GitHub Secrets:</strong> Add VITE_* variables to{' '}
                <code className="bg-blue-100 px-2 py-1 rounded">
                  GitHub → Settings → Secrets → Actions
                </code>
              </p>
              <p>
                <strong>For Supabase Secrets:</strong> Add server-side keys (ANTHROPIC_API_KEY, OPENAI_API_KEY, TAVILY_API_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET) to{' '}
                <code className="bg-blue-100 px-2 py-1 rounded">
                  Supabase Dashboard → Edge Functions → Secrets
                </code>
              </p>
              <p>
                <strong>Documentation:</strong> See{' '}
                <code className="bg-blue-100 px-2 py-1 rounded">
                  GITHUB_SECRETS_CHECKLIST.md
                </code>{' '}
                in the project root
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
