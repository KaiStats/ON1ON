import { useState } from 'react';
import {
  simulateConcurrentUsers,
  testMaximumDataVolume,
  testConcurrentEdits,
  detectMemoryLeaks,
  testRapidClicking,
  testNetworkConditions,
  generateStressTestReport,
  LoadTestResult,
  ConcurrentEditTest
} from '../../lib/loadTesting';
import {
  sanitizeInput,
  validateFileUpload,
  validateTextInput,
  RateLimiter,
  OfflineDetector,
  detectEmptyState,
  detectMaxState,
  preventRapidClicks,
  escapeHTML
} from '../../lib/edgeCaseHandlers';
import EnhancedButton from '../../components/EnhancedButton';
import {
  Activity,
  Zap,
  Database,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
  Clock,
  Wifi,
  WifiOff,
  FileWarning,
  Shield,
  Target
} from 'lucide-react';

export default function StressTestDashboard() {
  const [loadTestResult, setLoadTestResult] = useState<LoadTestResult | null>(null);
  const [concurrentEditResult, setConcurrentEditResult] = useState<ConcurrentEditTest | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTest, setCurrentTest] = useState<string>('');
  const [testLog, setTestLog] = useState<string[]>([]);

  const addLog = (message: string) => {
    setTestLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const runLoadTest = async (users: number) => {
    setIsRunning(true);
    setCurrentTest(`Load Test: ${users} users`);
    addLog(`Starting load test with ${users} concurrent users...`);

    try {
      const result = await simulateConcurrentUsers({
        concurrentUsers: users,
        requestsPerUser: 10,
        rampUpTime: 1000,
        testDuration: 30000,
        networkCondition: 'fast'
      });

      setLoadTestResult(result);
      addLog(`Load test completed: ${result.successfulRequests}/${result.totalRequests} successful`);
      addLog(`Average response time: ${result.averageResponseTime.toFixed(2)}ms`);
    } catch (error) {
      addLog(`Load test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
      setCurrentTest('');
    }
  };

  const runDataVolumeTest = async (recordCount: number) => {
    setIsRunning(true);
    setCurrentTest(`Data Volume Test: ${recordCount} records`);
    addLog(`Testing with ${recordCount} records...`);

    try {
      const result = await testMaximumDataVolume(recordCount);
      addLog(`Load time: ${result.loadTime.toFixed(2)}ms`);
      addLog(`Render time: ${result.renderTime.toFixed(2)}ms`);
      addLog(`Memory used: ${result.memoryUsed.toFixed(2)}MB`);
      addLog(`Result: ${result.success ? 'PASSED' : 'FAILED'}`);
    } catch (error) {
      addLog(`Data volume test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
      setCurrentTest('');
    }
  };

  const runConcurrentEditsTest = async () => {
    setIsRunning(true);
    setCurrentTest('Concurrent Edits Test');
    addLog('Testing concurrent edits...');

    try {
      const result = await testConcurrentEdits('test-resource-1', 20, 10);
      setConcurrentEditResult(result);
      addLog(`Concurrent edits completed:`);
      addLog(`  - Operations: ${result.operations}`);
      addLog(`  - Conflicts: ${result.conflicts}`);
      addLog(`  - Resolved: ${result.resolved}`);
    } catch (error) {
      addLog(`Concurrent edits test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
      setCurrentTest('');
    }
  };

  const runMemoryLeakTest = async () => {
    setIsRunning(true);
    setCurrentTest('Memory Leak Detection');
    addLog('Running memory leak detection...');

    try {
      const result = await detectMemoryLeaks(
        async () => {
          const data = new Array(1000).fill(0).map(() => ({ value: Math.random() }));
          await new Promise(resolve => setTimeout(resolve, 10));
        },
        100,
        50
      );

      addLog(`Memory leak test completed:`);
      addLog(`  - Initial: ${result.initialMemory.toFixed(2)}MB`);
      addLog(`  - Final: ${result.finalMemory.toFixed(2)}MB`);
      addLog(`  - Peak: ${result.peakMemory.toFixed(2)}MB`);
      addLog(`  - Leak rate: ${result.leakRate.toFixed(4)}MB/iteration`);
      addLog(`  - Result: ${result.leaked ? 'LEAKED' : 'PASSED'}`);
    } catch (error) {
      addLog(`Memory leak test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
      setCurrentTest('');
    }
  };

  const runRapidClickTest = async () => {
    setIsRunning(true);
    setCurrentTest('Rapid Click Test');
    addLog('Testing rapid clicking...');

    let clickCount = 0;
    try {
      const result = await testRapidClicking(() => {
        clickCount++;
      }, 100, 10);

      addLog(`Rapid click test completed:`);
      addLog(`  - Clicks processed: ${clickCount}`);
      addLog(`  - Errors: ${result.errors}`);
      addLog(`  - Result: ${result.success ? 'PASSED' : 'FAILED'}`);
    } catch (error) {
      addLog(`Rapid click test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
      setCurrentTest('');
    }
  };

  const runNetworkTest = async () => {
    setIsRunning(true);
    setCurrentTest('Network Conditions Test');
    addLog('Testing various network conditions...');

    const conditions: Array<'fast' | '3g' | 'slow-3g'> = ['fast', '3g', 'slow-3g'];

    for (const condition of conditions) {
      try {
        const result = await testNetworkConditions(
          async () => {
            await new Promise(resolve => setTimeout(resolve, 100));
          },
          condition
        );

        addLog(`${condition.toUpperCase()}: ${result.duration.toFixed(2)}ms - ${result.success ? 'PASSED' : 'FAILED'}`);
      } catch (error) {
        addLog(`${condition} test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    setIsRunning(false);
    setCurrentTest('');
  };

  const runEdgeCaseTests = () => {
    setIsRunning(true);
    setCurrentTest('Edge Case Tests');
    addLog('Running edge case tests...');

    const xssInput = '<script>alert("xss")</script>';
    const sanitized = sanitizeInput(xssInput);
    addLog(`XSS sanitization: ${sanitized.length < xssInput.length ? 'PASSED' : 'FAILED'} - Sanitized to: "${sanitized}"`);

    const textValidation = validateTextInput('', { required: true, minLength: 5 });
    addLog(`Text validation (empty required): ${!textValidation.valid ? 'PASSED' : 'FAILED'}`);

    const emptyTest = detectEmptyState([]);
    addLog(`Empty state: ${emptyTest.isEmpty ? 'PASSED' : 'FAILED'}`);

    const maxTest = detectMaxState(95, 100);
    addLog(`Maximum state: ${maxTest.remaining} remaining - ${maxTest.isAtLimit ? 'AT LIMIT' : 'OK'}`);

    const offlineDetector = new OfflineDetector();
    addLog(`Offline detection: ${offlineDetector.isOnline() ? 'ONLINE' : 'OFFLINE'}`);

    const htmlTest = escapeHTML('<div>Test & "quotes"</div>');
    addLog(`HTML escape: ${htmlTest.includes('&lt;') ? 'PASSED' : 'FAILED'}`);

    const rateLimiter = new RateLimiter();
    const attempt1 = rateLimiter.isAllowed('test-key', 3, 1000);
    const attempt2 = rateLimiter.isAllowed('test-key', 3, 1000);
    const attempt3 = rateLimiter.isAllowed('test-key', 3, 1000);
    const attempt4 = rateLimiter.isAllowed('test-key', 3, 1000);
    addLog(`Rate limiting: ${attempt1 && attempt2 && attempt3 && !attempt4 ? 'PASSED' : 'FAILED'} (3 allowed, 4th blocked)`);

    setIsRunning(false);
    setCurrentTest('');
    addLog('Edge case tests completed');
  };

  const runAllTests = async () => {
    addLog('========================================');
    addLog('STARTING COMPREHENSIVE STRESS TEST');
    addLog('========================================');

    await runLoadTest(100);
    await new Promise(resolve => setTimeout(resolve, 1000));

    await runDataVolumeTest(1000);
    await new Promise(resolve => setTimeout(resolve, 1000));

    await runConcurrentEditsTest();
    await new Promise(resolve => setTimeout(resolve, 1000));

    await runMemoryLeakTest();
    await new Promise(resolve => setTimeout(resolve, 1000));

    await runRapidClickTest();
    await new Promise(resolve => setTimeout(resolve, 1000));

    await runNetworkTest();
    await new Promise(resolve => setTimeout(resolve, 1000));

    runEdgeCaseTests();

    addLog('========================================');
    addLog('COMPREHENSIVE STRESS TEST COMPLETED');
    addLog('========================================');
  };

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-8 h-8 text-[#00D9FF]" />
            <h1 className="text-3xl font-bold">Stress Testing Dashboard</h1>
          </div>
          <p className="text-gray-400">
            Comprehensive testing suite for load, performance, and edge cases
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3 mb-6">
          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-6 h-6 text-[#00FF88]" />
              <h2 className="text-xl font-bold">Load Testing</h2>
            </div>
            <div className="space-y-3">
              <EnhancedButton
                variant="primary"
                onClick={() => runLoadTest(100)}
                disabled={isRunning}
                className="w-full"
              >
                100 Users
              </EnhancedButton>
              <EnhancedButton
                variant="primary"
                onClick={() => runLoadTest(1000)}
                disabled={isRunning}
                className="w-full"
              >
                1,000 Users
              </EnhancedButton>
              <EnhancedButton
                variant="primary"
                onClick={() => runLoadTest(10000)}
                disabled={isRunning}
                className="w-full"
              >
                10,000 Users
              </EnhancedButton>
            </div>
          </div>

          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <Database className="w-6 h-6 text-[#00D9FF]" />
              <h2 className="text-xl font-bold">Data Volume</h2>
            </div>
            <div className="space-y-3">
              <EnhancedButton
                variant="primary"
                onClick={() => runDataVolumeTest(1000)}
                disabled={isRunning}
                className="w-full"
              >
                1K Records
              </EnhancedButton>
              <EnhancedButton
                variant="primary"
                onClick={() => runDataVolumeTest(10000)}
                disabled={isRunning}
                className="w-full"
              >
                10K Records
              </EnhancedButton>
              <EnhancedButton
                variant="primary"
                onClick={() => runDataVolumeTest(100000)}
                disabled={isRunning}
                className="w-full"
              >
                100K Records
              </EnhancedButton>
            </div>
          </div>

          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-[#B537F2]" />
              <h2 className="text-xl font-bold">Specialized Tests</h2>
            </div>
            <div className="space-y-3">
              <EnhancedButton
                variant="secondary"
                onClick={runConcurrentEditsTest}
                disabled={isRunning}
                className="w-full"
              >
                <Target className="w-4 h-4 mr-2" />
                Concurrent Edits
              </EnhancedButton>
              <EnhancedButton
                variant="secondary"
                onClick={runMemoryLeakTest}
                disabled={isRunning}
                className="w-full"
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Memory Leaks
              </EnhancedButton>
              <EnhancedButton
                variant="secondary"
                onClick={runRapidClickTest}
                disabled={isRunning}
                className="w-full"
              >
                <Zap className="w-4 h-4 mr-2" />
                Rapid Clicking
              </EnhancedButton>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <Wifi className="w-6 h-6 text-[#FFD700]" />
              <h2 className="text-xl font-bold">Network Tests</h2>
            </div>
            <EnhancedButton
              variant="primary"
              onClick={runNetworkTest}
              disabled={isRunning}
              className="w-full"
            >
              Test Network Conditions
            </EnhancedButton>
            <p className="text-sm text-gray-400 mt-3">
              Tests Fast, 3G, and Slow-3G network conditions
            </p>
          </div>

          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <FileWarning className="w-6 h-6 text-[#FF6B6B]" />
              <h2 className="text-xl font-bold">Edge Cases</h2>
            </div>
            <EnhancedButton
              variant="primary"
              onClick={runEdgeCaseTests}
              disabled={isRunning}
              className="w-full"
            >
              Run Edge Case Tests
            </EnhancedButton>
            <p className="text-sm text-gray-400 mt-3">
              Tests special characters, limits, offline, and more
            </p>
          </div>
        </div>

        <div className="mb-6 p-6 bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 rounded-lg border border-[#00FF88]/30">
          <EnhancedButton
            variant="primary"
            onClick={runAllTests}
            disabled={isRunning}
            className="w-full py-4 text-lg"
          >
            <Activity className="w-6 h-6 mr-2" />
            Run All Tests
          </EnhancedButton>
        </div>

        {isRunning && (
          <div className="mb-6 p-6 bg-[#1a1a2e] rounded-lg border border-[#00D9FF]">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 border-4 border-[#00D9FF] border-t-transparent rounded-full animate-spin" />
              <div>
                <div className="font-bold">Running: {currentTest}</div>
                <div className="text-sm text-gray-400">Please wait...</div>
              </div>
            </div>
          </div>
        )}

        {loadTestResult && (
          <div className="mb-6 p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-[#00FF88]" />
              Load Test Results
            </h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Total Requests</div>
                <div className="text-2xl font-bold">{loadTestResult.totalRequests}</div>
              </div>
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Avg Response Time</div>
                <div className="text-2xl font-bold">{loadTestResult.averageResponseTime.toFixed(2)}ms</div>
              </div>
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Success Rate</div>
                <div className="text-2xl font-bold">
                  {((loadTestResult.successfulRequests / loadTestResult.totalRequests) * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">95th Percentile</div>
                <div className="text-2xl font-bold">{loadTestResult.percentile95.toFixed(2)}ms</div>
              </div>
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Requests/sec</div>
                <div className="text-2xl font-bold">{loadTestResult.requestsPerSecond.toFixed(2)}</div>
              </div>
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Memory Leaked</div>
                <div className="text-2xl font-bold">{loadTestResult.memoryUsage.leaked.toFixed(2)}MB</div>
              </div>
            </div>
          </div>
        )}

        {concurrentEditResult && (
          <div className="mb-6 p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Target className="w-6 h-6 text-[#B537F2]" />
              Concurrent Edits Results
            </h3>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Users</div>
                <div className="text-2xl font-bold">{concurrentEditResult.users}</div>
              </div>
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Operations</div>
                <div className="text-2xl font-bold">{concurrentEditResult.operations}</div>
              </div>
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Conflicts</div>
                <div className="text-2xl font-bold text-[#FFD700]">{concurrentEditResult.conflicts}</div>
              </div>
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400">Resolved</div>
                <div className="text-2xl font-bold text-[#00FF88]">{concurrentEditResult.resolved}</div>
              </div>
            </div>
          </div>
        )}

        <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6 text-[#00D9FF]" />
            Test Log
          </h3>
          <div className="bg-black p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
            {testLog.length === 0 ? (
              <div className="text-gray-500">No tests run yet. Click a button above to start.</div>
            ) : (
              testLog.map((log, i) => (
                <div key={i} className="mb-1 text-gray-300">
                  {log}
                </div>
              ))
            )}
          </div>
          {testLog.length > 0 && (
            <EnhancedButton
              variant="secondary"
              onClick={() => setTestLog([])}
              className="mt-4"
            >
              Clear Log
            </EnhancedButton>
          )}
        </div>
      </div>
    </div>
  );
}
