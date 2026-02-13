import React, { useState, useEffect } from 'react';
import {
  StressTestRunner,
  LoadTestConfig,
  LoadTestResult,
  testMaxDataVolume,
  testConcurrentEdits,
  MemoryLeakDetector
} from '../../lib/stressTest';
import {
  validateEmail,
  validatePhone,
  validateFileUpload,
  validateTextInput,
  RateLimiter,
  OfflineDetector,
  detectEmptyState,
  detectMaxState
} from '../../lib/edgeCaseHandlers';
import { AlertCircle, CheckCircle, XCircle, Loader, TrendingUp, TrendingDown } from 'lucide-react';

export default function StressTest() {
  const [loadTestConfig, setLoadTestConfig] = useState<LoadTestConfig>({
    concurrentUsers: 10,
    duration: 10,
    operationsPerUser: 10,
    operationType: 'mixed'
  });

  const [loadTestResult, setLoadTestResult] = useState<LoadTestResult | null>(null);
  const [isRunningLoadTest, setIsRunningLoadTest] = useState(false);

  const [maxDataResult, setMaxDataResult] = useState<any>(null);
  const [concurrentEditResult, setConcurrentEditResult] = useState<any>(null);

  const [memoryDetector] = useState(() => new MemoryLeakDetector());
  const [memoryAnalysis, setMemoryAnalysis] = useState<any>(null);
  const [isMonitoringMemory, setIsMonitoringMemory] = useState(false);

  const [rateLimiter] = useState(() => new RateLimiter());
  const [clickCount, setClickCount] = useState(0);
  const [isRateLimited, setIsRateLimited] = useState(false);

  const [offlineDetector] = useState(() => new OfflineDetector());
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const [testInputs, setTestInputs] = useState({
    email: 'test@example.com',
    phone: '1234567890',
    text: 'Normal text',
    specialChars: '<script>alert("xss")</script>',
    sqlInjection: "'; DROP TABLE users; --",
    longText: 'a'.repeat(2000)
  });

  const [validationResults, setValidationResults] = useState<any>({});

  useEffect(() => {
    const unsubscribe = offlineDetector.subscribe(setIsOnline);
    return unsubscribe;
  }, [offlineDetector]);

  async function runLoadTest() {
    setIsRunningLoadTest(true);
    setLoadTestResult(null);

    try {
      const runner = new StressTestRunner();
      const result = await runner.runLoadTest(loadTestConfig);
      setLoadTestResult(result);
    } catch (error) {
      console.error('Load test error:', error);
    } finally {
      setIsRunningLoadTest(false);
    }
  }

  async function runMaxDataTest() {
    const result = await testMaxDataVolume();
    setMaxDataResult(result);
  }

  async function runConcurrentEditTest() {
    const result = await testConcurrentEdits();
    setConcurrentEditResult(result);
  }

  function startMemoryMonitoring() {
    setIsMonitoringMemory(true);
    memoryDetector.start(2000);
  }

  function stopMemoryMonitoring() {
    setIsMonitoringMemory(false);
    memoryDetector.stop();
    const analysis = memoryDetector.analyze();
    setMemoryAnalysis(analysis);
  }

  function handleRateLimitedClick() {
    const allowed = rateLimiter.isAllowed('test-button', 5, 10000);

    if (allowed) {
      setClickCount(prev => prev + 1);
      setIsRateLimited(false);
    } else {
      setIsRateLimited(true);
      setTimeout(() => setIsRateLimited(false), 1000);
    }
  }

  function runValidationTests() {
    const results: any = {};

    results.email = validateEmail(testInputs.email);
    results.phone = validatePhone(testInputs.phone);
    results.text = validateTextInput(testInputs.text, { maxLength: 100 });
    results.specialChars = validateTextInput(testInputs.specialChars, { allowSpecialChars: false });
    results.sqlInjection = validateTextInput(testInputs.sqlInjection);
    results.longText = validateTextInput(testInputs.longText, { maxLength: 1000 });

    setValidationResults(results);
  }

  const emptyArrayTest = detectEmptyState([]);
  const loadingTest = detectEmptyState(null);
  const maxStateTest = detectMaxState(85, 100);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Stress Testing Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive load testing, edge case validation, and performance monitoring
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Load Testing
            </h2>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Concurrent Users: {loadTestConfig.concurrentUsers}
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={loadTestConfig.concurrentUsers}
                  onChange={(e) =>
                    setLoadTestConfig({ ...loadTestConfig, concurrentUsers: parseInt(e.target.value) })
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Duration (seconds): {loadTestConfig.duration}
                </label>
                <input
                  type="range"
                  min="5"
                  max="60"
                  value={loadTestConfig.duration}
                  onChange={(e) =>
                    setLoadTestConfig({ ...loadTestConfig, duration: parseInt(e.target.value) })
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Operations per User: {loadTestConfig.operationsPerUser}
                </label>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={loadTestConfig.operationsPerUser}
                  onChange={(e) =>
                    setLoadTestConfig({ ...loadTestConfig, operationsPerUser: parseInt(e.target.value) })
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Operation Type
                </label>
                <select
                  value={loadTestConfig.operationType}
                  onChange={(e) =>
                    setLoadTestConfig({ ...loadTestConfig, operationType: e.target.value as any })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="read">Read Only</option>
                  <option value="write">Write Only</option>
                  <option value="mixed">Mixed (50/50)</option>
                </select>
              </div>
            </div>

            <button
              onClick={runLoadTest}
              disabled={isRunningLoadTest}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isRunningLoadTest ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Running Test...</span>
                </>
              ) : (
                <span>Run Load Test</span>
              )}
            </button>

            {loadTestResult && (
              <div className="mt-6 space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">Results:</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 bg-gray-50 dark:bg-gray-750 rounded">
                    <div className="text-gray-600 dark:text-gray-400">Total Requests</div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {loadTestResult.totalRequests}
                    </div>
                  </div>
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                    <div className="text-gray-600 dark:text-gray-400">Successful</div>
                    <div className="text-xl font-bold text-green-600 dark:text-green-400">
                      {loadTestResult.successfulRequests}
                    </div>
                  </div>
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded">
                    <div className="text-gray-600 dark:text-gray-400">Failed</div>
                    <div className="text-xl font-bold text-red-600 dark:text-red-400">
                      {loadTestResult.failedRequests}
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-750 rounded">
                    <div className="text-gray-600 dark:text-gray-400">Avg Response</div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {Math.round(loadTestResult.averageResponseTime)}ms
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-750 rounded">
                    <div className="text-gray-600 dark:text-gray-400">Min Response</div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {Math.round(loadTestResult.minResponseTime)}ms
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-750 rounded">
                    <div className="text-gray-600 dark:text-gray-400">Max Response</div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {Math.round(loadTestResult.maxResponseTime)}ms
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded col-span-2">
                    <div className="text-gray-600 dark:text-gray-400">Requests/Second</div>
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {loadTestResult.requestsPerSecond.toFixed(2)}
                    </div>
                  </div>
                </div>

                {loadTestResult.errors.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Errors:</h4>
                    <div className="space-y-2">
                      {loadTestResult.errors.map((error, i) => (
                        <div key={i} className="text-sm text-red-600 dark:text-red-400">
                          {error.error} ({error.count}x)
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Data Volume & Concurrency
            </h2>

            <div className="space-y-4">
              <button
                onClick={runMaxDataTest}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
              >
                Test Maximum Data Volume
              </button>

              {maxDataResult && (
                <div className="p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {maxDataResult.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {maxDataResult.success ? 'Success' : 'Failed'}
                    </span>
                  </div>
                  <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                    <div>Records Created: {maxDataResult.recordsCreated}</div>
                    <div>Time Elapsed: {maxDataResult.timeElapsed}ms</div>
                    {maxDataResult.errors.length > 0 && (
                      <div className="text-red-600 dark:text-red-400">
                        Errors: {maxDataResult.errors.join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={runConcurrentEditTest}
                className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700"
              >
                Test Concurrent Edits
              </button>

              {concurrentEditResult && (
                <div className="p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {concurrentEditResult.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-600" />
                    )}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {concurrentEditResult.success ? 'No Conflicts' : 'Conflicts Detected'}
                    </span>
                  </div>
                  <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                    <div>Conflicts: {concurrentEditResult.conflicts}</div>
                    <div>Resolved: {concurrentEditResult.resolved}</div>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Memory Leak Detection
            </h2>

            <div className="space-y-4">
              {!isMonitoringMemory ? (
                <button
                  onClick={startMemoryMonitoring}
                  className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700"
                >
                  Start Memory Monitoring
                </button>
              ) : (
                <button
                  onClick={stopMemoryMonitoring}
                  className="w-full px-4 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
                >
                  Stop & Analyze
                </button>
              )}

              {memoryAnalysis && (
                <div className="p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
                  <div className="flex items-center space-x-2 mb-3">
                    {memoryAnalysis.hasLeak ? (
                      <XCircle className="w-5 h-5 text-red-600" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {memoryAnalysis.hasLeak ? 'Memory Leak Detected' : 'No Memory Leak'}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-2">
                      <span>Trend:</span>
                      {memoryAnalysis.trend === 'increasing' && (
                        <TrendingUp className="w-4 h-4 text-red-600" />
                      )}
                      {memoryAnalysis.trend === 'decreasing' && (
                        <TrendingDown className="w-4 h-4 text-green-600" />
                      )}
                      <span className="font-medium">{memoryAnalysis.trend}</span>
                    </div>
                    <div>
                      Growth Rate: {Math.round(memoryAnalysis.averageGrowthRate / 1024)} KB/s
                    </div>
                    <div>Measurements: {memoryAnalysis.measurements.length}</div>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Input Validation Tests
            </h2>

            <div className="space-y-4">
              <button
                onClick={runValidationTests}
                className="w-full px-4 py-3 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700"
              >
                Run Validation Tests
              </button>

              {Object.keys(validationResults).length > 0 && (
                <div className="space-y-3">
                  {Object.entries(validationResults).map(([key, result]: [string, any]) => (
                    <div key={key} className="p-3 bg-gray-50 dark:bg-gray-750 rounded-lg">
                      <div className="flex items-start space-x-2">
                        {result.valid ? (
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 dark:text-white capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </div>
                          {result.error && (
                            <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                              {result.error}
                            </div>
                          )}
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                            {testInputs[key as keyof typeof testInputs]}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Rate Limiting
            </h2>

            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Click the button rapidly. Rate limited to 5 clicks per 10 seconds.
              </p>

              <button
                onClick={handleRateLimitedClick}
                className={`w-full px-4 py-3 rounded-lg font-medium transition-colors ${
                  isRateLimited
                    ? 'bg-red-600 text-white'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {isRateLimited ? 'Rate Limited!' : `Click Me (${clickCount})`}
              </button>

              <div className="text-sm text-gray-600 dark:text-gray-400">
                Remaining: {rateLimiter.getRemainingAttempts('test-button', 5, 10000)}
              </div>
            </div>
          </section>

          <section className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Edge Cases
            </h2>

            <div className="space-y-4 text-sm">
              <div className="p-3 bg-gray-50 dark:bg-gray-750 rounded-lg">
                <div className="font-medium text-gray-900 dark:text-white mb-2">
                  Connection Status
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-gray-600 dark:text-gray-400">
                    {isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-gray-750 rounded-lg">
                <div className="font-medium text-gray-900 dark:text-white mb-2">
                  Empty State Detection
                </div>
                <div className="space-y-1 text-gray-600 dark:text-gray-400">
                  <div>Empty Array: {emptyArrayTest.isEmpty ? 'Empty' : 'Has Data'}</div>
                  <div>Loading: {loadingTest.isLoading ? 'Yes' : 'No'}</div>
                </div>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-gray-750 rounded-lg">
                <div className="font-medium text-gray-900 dark:text-white mb-2">
                  Max State Detection
                </div>
                <div className="space-y-1 text-gray-600 dark:text-gray-400">
                  <div>At Limit: {maxStateTest.isAtLimit ? 'Yes' : 'No'}</div>
                  <div>Remaining: {maxStateTest.remaining}</div>
                  <div>Used: {maxStateTest.percentUsed.toFixed(1)}%</div>
                </div>
                <div className="mt-2 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{ width: `${maxStateTest.percentUsed}%` }}
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}