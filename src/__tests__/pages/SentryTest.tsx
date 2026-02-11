import * as Sentry from '@sentry/react';
import { useState } from 'react';
import { AlertTriangle, Bug, CheckCircle2, Radio } from 'lucide-react';

export default function SentryTest() {
  const [testResults, setTestResults] = useState<string[]>([]);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testThrowError = () => {
    addResult('Throwing uncaught error...');
    throw new Error('This is your first error!');
  };

  const testCaughtError = () => {
    try {
      addResult('Testing caught error reporting...');
      throw new Error('This is a caught error');
    } catch (error) {
      Sentry.captureException(error);
      addResult('✓ Caught error reported to Sentry');
    }
  };

  const testCustomMessage = () => {
    addResult('Sending custom message to Sentry...');
    Sentry.captureMessage('Custom test message from Sentry Test Page', 'info');
    addResult('✓ Custom message sent');
  };

  const testWithContext = () => {
    addResult('Sending error with custom context...');
    Sentry.withScope((scope) => {
      scope.setTag('test-type', 'manual');
      scope.setLevel('warning');
      scope.setContext('test-data', {
        timestamp: new Date().toISOString(),
        testPage: 'SentryTest',
        customField: 'test-value'
      });
      Sentry.captureMessage('Test message with custom context');
    });
    addResult('✓ Error with context sent');
  };

  const testBreadcrumbs = () => {
    addResult('Adding breadcrumbs...');
    Sentry.addBreadcrumb({
      category: 'test',
      message: 'User clicked test breadcrumbs button',
      level: 'info',
    });
    Sentry.addBreadcrumb({
      category: 'navigation',
      message: 'Navigated to Sentry test page',
      level: 'info',
    });
    Sentry.captureMessage('Test with breadcrumbs');
    addResult('✓ Breadcrumbs added and message sent');
  };

  const testPerformance = async () => {
    addResult('Testing performance tracking...');

    await Sentry.startSpan(
      {
        name: 'Test Transaction',
        op: 'test',
      },
      async (span) => {
        await Sentry.startSpan(
          {
            name: 'First test operation',
            op: 'test-operation-1',
            parentSpan: span,
          },
          async () => {
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        );

        await Sentry.startSpan(
          {
            name: 'Second test operation',
            op: 'test-operation-2',
            parentSpan: span,
          },
          async () => {
            await new Promise(resolve => setTimeout(resolve, 200));
          }
        );
      }
    );

    addResult('✓ Performance transaction sent');
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Bug className="w-8 h-8 text-purple-400" />
            <h1 className="text-3xl font-bold">Sentry Error Tracking Test</h1>
          </div>
          <p className="text-gray-400">
            Test Sentry integration by triggering different types of errors and events.
            Check your Sentry dashboard to see the results.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {/* Uncaught Error */}
          <button
            onClick={testThrowError}
            className="p-6 bg-red-500/10 border-2 border-red-500 rounded-lg hover:bg-red-500/20 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="w-6 h-6 text-red-500" />
              <span className="text-xs text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Will crash
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Throw Uncaught Error</h3>
            <p className="text-sm text-gray-400">
              Throws an unhandled error that will be caught by Sentry
            </p>
          </button>

          {/* Caught Error */}
          <button
            onClick={testCaughtError}
            className="p-6 bg-orange-500/10 border-2 border-orange-500 rounded-lg hover:bg-orange-500/20 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-2">
              <CheckCircle2 className="w-6 h-6 text-orange-500" />
              <span className="text-xs text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Safe
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Caught Error</h3>
            <p className="text-sm text-gray-400">
              Throws and catches an error, then reports it to Sentry
            </p>
          </button>

          {/* Custom Message */}
          <button
            onClick={testCustomMessage}
            className="p-6 bg-blue-500/10 border-2 border-blue-500 rounded-lg hover:bg-blue-500/20 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-2">
              <Radio className="w-6 h-6 text-blue-500" />
              <span className="text-xs text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Safe
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Custom Message</h3>
            <p className="text-sm text-gray-400">
              Sends a custom info message to Sentry
            </p>
          </button>

          {/* Context & Tags */}
          <button
            onClick={testWithContext}
            className="p-6 bg-purple-500/10 border-2 border-purple-500 rounded-lg hover:bg-purple-500/20 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-2">
              <Bug className="w-6 h-6 text-purple-500" />
              <span className="text-xs text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Safe
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Error with Context</h3>
            <p className="text-sm text-gray-400">
              Sends an error with custom tags and context data
            </p>
          </button>

          {/* Breadcrumbs */}
          <button
            onClick={testBreadcrumbs}
            className="p-6 bg-green-500/10 border-2 border-green-500 rounded-lg hover:bg-green-500/20 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-2">
              <CheckCircle2 className="w-6 h-6 text-green-500" />
              <span className="text-xs text-green-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Safe
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Test Breadcrumbs</h3>
            <p className="text-sm text-gray-400">
              Adds breadcrumbs to track user actions before error
            </p>
          </button>

          {/* Performance */}
          <button
            onClick={testPerformance}
            className="p-6 bg-cyan-500/10 border-2 border-cyan-500 rounded-lg hover:bg-cyan-500/20 transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-2">
              <Radio className="w-6 h-6 text-cyan-500" />
              <span className="text-xs text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Safe
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Performance Test</h3>
            <p className="text-sm text-gray-400">
              Creates a transaction with multiple spans for performance tracking
            </p>
          </button>
        </div>

        {/* Test Results */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Test Results</h2>
            {testResults.length > 0 && (
              <button
                onClick={clearResults}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-sm transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {testResults.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No tests run yet. Click any button above to test Sentry integration.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className="text-sm font-mono bg-slate-900/50 p-3 rounded border border-slate-700"
                >
                  {result}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-500/10 border border-blue-500/30 rounded-lg p-6">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <Radio className="w-5 h-5 text-blue-400" />
            How to Verify
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-300">
            <li>Open your Sentry dashboard at https://sentry.io</li>
            <li>Navigate to your project: on1on-live</li>
            <li>Click any test button above</li>
            <li>Check the "Issues" tab in Sentry to see the reported errors</li>
            <li>Check "Performance" tab to see transaction traces</li>
          </ol>
        </div>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <a
            href="/"
            className="text-gray-400 hover:text-white transition-colors"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}
