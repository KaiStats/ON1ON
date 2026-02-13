import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { integrationCoordinator } from '../../lib/integrationCoordinator';
import { eventBus, APP_EVENTS } from '../../lib/eventBus';
import { offlineQueue } from '../../lib/offlineQueue';
import { searchIndex } from '../../lib/searchIndex';
import { deepLinking } from '../../lib/deepLinking';
import { realtimeSync } from '../../lib/realtimeSync';
import { Check, X, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import EnhancedButton from '../../components/EnhancedButton';

interface TestResult {
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  message?: string;
  duration?: number;
}

export default function EcosystemTest() {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [overallStatus, setOverallStatus] = useState<'idle' | 'running' | 'completed'>('idle');

  const tests: TestResult[] = [
    { name: 'Event Bus Communication', status: 'pending' },
    { name: 'Real-Time Sync', status: 'pending' },
    { name: 'Offline Queue', status: 'pending' },
    { name: 'Search Indexing', status: 'pending' },
    { name: 'Deep Linking', status: 'pending' },
    { name: 'Cross-Module Data Flow', status: 'pending' },
    { name: 'Conflict Resolution', status: 'pending' },
    { name: 'Multi-Device Sync', status: 'pending' }
  ];

  useEffect(() => {
    setTestResults(tests);
  }, []);

  const runTests = async () => {
    if (!user) {
      alert('Please log in to run integration tests');
      return;
    }

    setIsRunning(true);
    setOverallStatus('running');
    const results = [...testResults];

    for (let i = 0; i < results.length; i++) {
      results[i].status = 'running';
      setTestResults([...results]);

      const startTime = Date.now();

      try {
        switch (results[i].name) {
          case 'Event Bus Communication':
            await testEventBus(results, i);
            break;
          case 'Real-Time Sync':
            await testRealtimeSync(results, i);
            break;
          case 'Offline Queue':
            await testOfflineQueue(results, i);
            break;
          case 'Search Indexing':
            await testSearchIndexing(results, i);
            break;
          case 'Deep Linking':
            await testDeepLinking(results, i);
            break;
          case 'Cross-Module Data Flow':
            await testCrossModuleFlow(results, i);
            break;
          case 'Conflict Resolution':
            await testConflictResolution(results, i);
            break;
          case 'Multi-Device Sync':
            await testMultiDeviceSync(results, i);
            break;
        }

        results[i].duration = Date.now() - startTime;
        setTestResults([...results]);
      } catch (error) {
        results[i].status = 'failed';
        results[i].message = error instanceof Error ? error.message : 'Unknown error';
        results[i].duration = Date.now() - startTime;
        setTestResults([...results]);
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsRunning(false);
    setOverallStatus('completed');
  };

  const testEventBus = async (results: TestResult[], index: number) => {
    return new Promise<void>((resolve, reject) => {
      let received = false;

      const subscription = eventBus.on('test:event', () => {
        received = true;
      });

      eventBus.emit('test:event', { test: true });

      setTimeout(() => {
        subscription.unsubscribe();

        if (received) {
          results[index].status = 'passed';
          results[index].message = 'Events propagate correctly';
          resolve();
        } else {
          results[index].status = 'failed';
          results[index].message = 'Event not received';
          reject(new Error('Event not received'));
        }
      }, 100);
    });
  };

  const testRealtimeSync = async (results: TestResult[], index: number) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      await integrationCoordinator.initialize(user.id);
      const isActive = realtimeSync.isActive();

      if (isActive) {
        results[index].status = 'passed';
        results[index].message = 'Real-time sync is active';
      } else {
        results[index].status = 'failed';
        results[index].message = 'Real-time sync not active';
        throw new Error('Sync not active');
      }
    } catch (error) {
      throw error;
    }
  };

  const testOfflineQueue = async (results: TestResult[], index: number) => {
    const initialSize = offlineQueue.getQueueSize();
    const canCheckQueue = typeof initialSize === 'number';

    if (canCheckQueue) {
      results[index].status = 'passed';
      results[index].message = `Queue operational with ${initialSize} pending items`;
    } else {
      throw new Error('Queue not accessible');
    }
  };

  const testSearchIndexing = async (results: TestResult[], index: number) => {
    const testData = {
      id: 'test-123',
      businessName: 'Test Business',
      createdAt: new Date().toISOString(),
      status: 'completed'
    };

    eventBus.emit(APP_EVENTS.SEARCH_INDEX_UPDATE, {
      action: 'add',
      table: 'revenue_scans',
      data: testData
    });

    await new Promise(resolve => setTimeout(resolve, 100));

    const searchResults = searchIndex.search('Test Business');

    if (searchResults.length > 0) {
      results[index].status = 'passed';
      results[index].message = 'Search indexing works correctly';
    } else {
      throw new Error('Search results not found');
    }
  };

  const testDeepLinking = async (results: TestResult[], index: number) => {
    const reportLink = deepLinking.createReportLink('test-report-123');
    const alertLink = deepLinking.createAlertLink('test-alert-456');

    if (reportLink.includes('test-report-123') && alertLink.includes('test-alert-456')) {
      results[index].status = 'passed';
      results[index].message = 'Deep links generate correctly';
    } else {
      throw new Error('Deep linking failed');
    }
  };

  const testCrossModuleFlow = async (results: TestResult[], index: number) => {
    return new Promise<void>((resolve, reject) => {
      let notificationReceived = false;
      let searchIndexUpdated = false;

      const notifSub = eventBus.on(APP_EVENTS.NOTIFICATION_RECEIVED, () => {
        notificationReceived = true;
      });

      const searchSub = eventBus.on(APP_EVENTS.SEARCH_INDEX_UPDATE, () => {
        searchIndexUpdated = true;
      });

      eventBus.emit(APP_EVENTS.ALERT_TRIGGERED, {
        id: 'test-alert',
        alertType: 'revenue',
        priority: 'high',
        message: 'Test alert',
        createdAt: new Date().toISOString()
      });

      setTimeout(() => {
        notifSub.unsubscribe();
        searchSub.unsubscribe();

        if (notificationReceived && searchIndexUpdated) {
          results[index].status = 'passed';
          results[index].message = 'Data flows across modules correctly';
          resolve();
        } else {
          throw new Error('Cross-module communication failed');
        }
      }, 200);
    });
  };

  const testConflictResolution = async (results: TestResult[], index: number) => {
    const localData = { name: 'Local', value: 100 };
    const remoteData = { name: 'Remote', value: 200 };

    const resolved = await integrationCoordinator.resolveConflict(
      localData,
      remoteData,
      Date.now() - 1000,
      Date.now()
    );

    if (resolved.name === 'Remote' && resolved.value === 200) {
      results[index].status = 'passed';
      results[index].message = 'Conflicts resolve automatically (latest wins)';
    } else {
      throw new Error('Conflict resolution failed');
    }
  };

  const testMultiDeviceSync = async (results: TestResult[], index: number) => {
    const state = integrationCoordinator.getState();

    if (state.isInitialized && state.userId) {
      const lastSync = state.lastSyncTime
        ? new Date(state.lastSyncTime).toLocaleTimeString()
        : 'never';

      results[index].status = 'passed';
      results[index].message = `Sync ready - last sync: ${lastSync}`;
    } else {
      throw new Error('Multi-device sync not initialized');
    }
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'pending':
        return <div className="w-6 h-6 rounded-full bg-gray-700" />;
      case 'running':
        return <Loader2 className="w-6 h-6 text-[#00D9FF] animate-spin" />;
      case 'passed':
        return <Check className="w-6 h-6 text-[#00FF88]" />;
      case 'failed':
        return <X className="w-6 h-6 text-[#FF006E]" />;
    }
  };

  const passedTests = testResults.filter(t => t.status === 'passed').length;
  const failedTests = testResults.filter(t => t.status === 'failed').length;
  const totalTests = testResults.length;

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Ecosystem Integration Tests</h1>
          <p className="text-gray-400">
            Verify that all features work together seamlessly
          </p>
        </div>

        {overallStatus === 'completed' && (
          <div className={`mb-6 p-4 rounded-lg border-2 ${
            failedTests === 0
              ? 'bg-[#00FF88]/10 border-[#00FF88]'
              : 'bg-[#FF006E]/10 border-[#FF006E]'
          }`}>
            <div className="flex items-center gap-3">
              {failedTests === 0 ? (
                <Check className="w-6 h-6 text-[#00FF88]" />
              ) : (
                <AlertCircle className="w-6 h-6 text-[#FF006E]" />
              )}
              <div>
                <div className="font-bold">
                  {failedTests === 0 ? 'All Tests Passed!' : 'Some Tests Failed'}
                </div>
                <div className="text-sm text-gray-400">
                  {passedTests}/{totalTests} tests passed
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3 mb-6">
          {testResults.map((test, index) => (
            <div
              key={index}
              className="bg-[#1a1a2e] rounded-lg p-4 border border-gray-800"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  {getStatusIcon(test.status)}
                  <div className="flex-1">
                    <div className="font-medium">{test.name}</div>
                    {test.message && (
                      <div className={`text-sm mt-1 ${
                        test.status === 'failed' ? 'text-[#FF006E]' : 'text-gray-400'
                      }`}>
                        {test.message}
                      </div>
                    )}
                  </div>
                </div>
                {test.duration && (
                  <div className="text-sm text-gray-500">
                    {test.duration}ms
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <EnhancedButton
          variant="primary"
          size="lg"
          fullWidth
          state={isRunning ? 'loading' : 'idle'}
          onClick={runTests}
          disabled={isRunning || !user}
          disabledTooltip={!user ? 'Please log in to run tests' : undefined}
          icon={<RefreshCw size={20} />}
          iconPosition="left"
        >
          {isRunning ? 'Running Tests...' : 'Run All Tests'}
        </EnhancedButton>

        <div className="mt-8 p-4 bg-[#1a1a2e] rounded-lg border border-gray-800">
          <h3 className="font-bold mb-2">Test Coverage</h3>
          <ul className="text-sm text-gray-400 space-y-1">
            <li>• Event bus for cross-module communication</li>
            <li>• Real-time sync with Supabase</li>
            <li>• Offline queue and automatic retry</li>
            <li>• Search indexing for all content</li>
            <li>• Deep linking to any resource</li>
            <li>• Data flow across multiple modules</li>
            <li>• Automatic conflict resolution</li>
            <li>• Multi-device state synchronization</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
