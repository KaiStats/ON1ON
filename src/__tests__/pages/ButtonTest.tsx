import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

interface ButtonTestResult {
  id: string;
  label: string;
  location: string;
  tested: boolean;
  works: boolean;
  notes?: string;
}

export default function ButtonTest() {
  const [results, setResults] = useState<ButtonTestResult[]>([
    // Landing Page
    { id: 'landing-signup', label: 'Sign Up (Top Right)', location: 'Landing Page', tested: false, works: false },
    { id: 'landing-login', label: 'Login (Top Right)', location: 'Landing Page', tested: false, works: false },
    { id: 'landing-test', label: 'Test (Top Right)', location: 'Landing Page', tested: false, works: false },
    { id: 'hero-get-started', label: 'Get Started Free', location: 'Hero Section', tested: false, works: false },
    { id: 'hero-see-pricing', label: 'See Pricing', location: 'Hero Section', tested: false, works: false },

    // Product Cards
    { id: 'product-revenue', label: 'Try Revenue Auditor', location: 'Product Cards', tested: false, works: false },
    { id: 'product-permit', label: 'Try Permit Predictor', location: 'Product Cards', tested: false, works: false },
    { id: 'product-event', label: 'Get Event Blueprint', location: 'Product Cards', tested: false, works: false },

    // Pricing Page
    { id: 'pricing-revenue', label: 'Get Started (Revenue)', location: 'Pricing Page', tested: false, works: false },
    { id: 'pricing-permit', label: 'Get Started (Permit)', location: 'Pricing Page', tested: false, works: false },
    { id: 'pricing-event', label: 'Get Started (Event)', location: 'Pricing Page', tested: false, works: false },
    { id: 'pricing-bundle', label: 'Get Bundle', location: 'Pricing Page', tested: false, works: false },

    // Authentication
    { id: 'signup-form', label: 'Sign Up Form Submit', location: 'Sign Up Page', tested: false, works: false },
    { id: 'signup-google', label: 'Sign Up with Google', location: 'Sign Up Page', tested: false, works: false },
    { id: 'login-form', label: 'Login Form Submit', location: 'Login Page', tested: false, works: false },
    { id: 'login-google', label: 'Login with Google', location: 'Login Page', tested: false, works: false },

    // Dashboard
    { id: 'dashboard-revenue', label: 'Start Revenue Analysis', location: 'Dashboard', tested: false, works: false },
    { id: 'dashboard-permit', label: 'Check Permit Status', location: 'Dashboard', tested: false, works: false },
    { id: 'dashboard-event', label: 'Plan Event', location: 'Dashboard', tested: false, works: false },
    { id: 'dashboard-logout', label: 'Logout', location: 'Dashboard', tested: false, works: false },

    // Revenue Auditor
    { id: 'revenue-upload-menu', label: 'Upload Menu Photo', location: 'Revenue Auditor', tested: false, works: false },
    { id: 'revenue-upload-interior', label: 'Upload Interior Photo', location: 'Revenue Auditor', tested: false, works: false },
    { id: 'revenue-upload-exterior', label: 'Upload Exterior Photo', location: 'Revenue Auditor', tested: false, works: false },
    { id: 'revenue-start', label: 'Start Analysis', location: 'Revenue Auditor', tested: false, works: false },
    { id: 'revenue-back', label: 'Back to Dashboard', location: 'Revenue Auditor', tested: false, works: false },

    // Results Page
    { id: 'results-download', label: 'Download Report', location: 'Results Page', tested: false, works: false },
    { id: 'results-email', label: 'Email Report', location: 'Results Page', tested: false, works: false },
    { id: 'results-payment', label: 'Get Full Report (Payment)', location: 'Results Page', tested: false, works: false },

    // Permit Predictor
    { id: 'permit-upload', label: 'Upload Venue Photos', location: 'Permit Predictor', tested: false, works: false },
    { id: 'permit-submit', label: 'Analyze My Venue', location: 'Permit Predictor', tested: false, works: false },
    { id: 'permit-back', label: 'Back to Dashboard', location: 'Permit Predictor', tested: false, works: false },

    // Footer Links
    { id: 'footer-about', label: 'About', location: 'Footer', tested: false, works: false },
    { id: 'footer-terms', label: 'Terms of Service', location: 'Footer', tested: false, works: false },
    { id: 'footer-privacy', label: 'Privacy Policy', location: 'Footer', tested: false, works: false },
  ]);

  const markTested = (id: string, works: boolean, notes?: string) => {
    setResults(prev => prev.map(result =>
      result.id === id ? { ...result, tested: true, works, notes } : result
    ));
  };

  const resetAll = () => {
    setResults(prev => prev.map(result => ({ ...result, tested: false, works: false, notes: undefined })));
  };

  const testedCount = results.filter(r => r.tested).length;
  const workingCount = results.filter(r => r.tested && r.works).length;
  const brokenCount = results.filter(r => r.tested && !r.works).length;

  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.location]) {
      acc[result.location] = [];
    }
    acc[result.location].push(result);
    return acc;
  }, {} as Record<string, ButtonTestResult[]>);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Button & Interaction Testing</h1>
          <p className="text-gray-600 mb-6">
            Comprehensive checklist for testing all interactive elements
          </p>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-700">{results.length}</div>
              <div className="text-sm text-blue-600">Total Buttons</div>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-700">{testedCount}</div>
              <div className="text-sm text-gray-600">Tested</div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-700">{workingCount}</div>
              <div className="text-sm text-green-600">Working</div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-700">{brokenCount}</div>
              <div className="text-sm text-red-600">Broken</div>
            </div>
          </div>

          <button
            onClick={resetAll}
            className="mb-6 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Reset All Tests
          </button>

          <div className="space-y-6">
            {Object.entries(groupedResults).map(([location, buttons]) => (
              <div key={location} className="border border-gray-200 rounded-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">{location}</h2>
                <div className="space-y-3">
                  {buttons.map((button) => (
                    <div
                      key={button.id}
                      className={`flex items-center gap-4 p-3 rounded-lg border transition-colors ${
                        button.tested
                          ? button.works
                            ? 'bg-green-50 border-green-200'
                            : 'bg-red-50 border-red-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{button.label}</div>
                        {button.notes && (
                          <div className="text-sm text-gray-600 mt-1">{button.notes}</div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {button.tested ? (
                          <>
                            {button.works ? (
                              <CheckCircle2 className="w-5 h-5 text-green-500" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-500" />
                            )}
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => markTested(button.id, true)}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                            >
                              Works
                            </button>
                            <button
                              onClick={() => {
                                const notes = prompt('What issue did you find?');
                                markTested(button.id, false, notes || undefined);
                              }}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                            >
                              Broken
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {testedCount === results.length && (
            <div className="mt-8">
              {brokenCount === 0 ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 text-green-800 mb-2">
                    <CheckCircle2 className="w-6 h-6" />
                    <span className="font-bold text-lg">All Buttons Working!</span>
                  </div>
                  <p className="text-green-700">
                    Excellent! All {workingCount} interactive elements have been tested and are working correctly.
                  </p>
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                  <div className="font-bold text-yellow-800 mb-2">Testing Complete</div>
                  <p className="text-yellow-700">
                    Found {brokenCount} issue{brokenCount !== 1 ? 's' : ''} out of {results.length} buttons tested.
                    Review the broken buttons above for details.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Testing Instructions</h2>
          <div className="space-y-4 text-gray-700">
            <div>
              <h3 className="font-semibold mb-2">How to Test:</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Navigate to each section listed above</li>
                <li>Find and click each button</li>
                <li>Verify the button performs its expected action</li>
                <li>Mark as "Works" if successful, "Broken" if it fails</li>
                <li>For broken buttons, add notes about what went wrong</li>
              </ol>
            </div>
            <div>
              <h3 className="font-semibold mb-2">What to Check:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Button clicks and registers the action</li>
                <li>Navigates to correct page or section</li>
                <li>Opens modals or forms properly</li>
                <li>Submits data successfully</li>
                <li>Shows appropriate loading states</li>
                <li>Displays error messages when expected</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
