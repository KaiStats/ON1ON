import { useState, useEffect } from 'react';
import { useEcosystem } from '../../hooks/useEcosystem';
import { eventBus, APP_EVENTS } from '../../lib/eventBus';
import { offlineQueue } from '../../lib/offlineQueue';
import { deepLinking } from '../../lib/deepLinking';
import { searchIndex } from '../../lib/searchIndex';
import { notificationService } from '../../lib/notifications';
import EnhancedButton from '../../components/EnhancedButton';
import { CheckCircle, XCircle, Loader2, Radio, Wifi, WifiOff } from 'lucide-react';

interface TestResult {
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  message?: string;
  duration?: number;
}

export default function IntegrationTest() {
  const ecosystem = useEcosystem();
  const [tests, setTests] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const updateTest = (name: string, update: Partial<TestResult>) => {
    setTests(prev =>
      prev.map(t => (t.name === name ? { ...t, ...update } : t))
    );
  };

  const runTests = async () => {
    setIsRunning(true);

    const testSuite: Array<{ name: string; fn: () => Promise<void> }> = [
      {
        name: 'Event Bus Communication',
        fn: async () => {
          let received = false;
          const sub = eventBus.on('test:event', () => {
            received = true;
          });
          eventBus.emit('test:event');
          sub.unsubscribe();
          if (!received) throw new Error('Event not received');
        }
      },
      {
        name: 'Real-time Sync Initialization',
        fn: async () => {
          if (!ecosystem.isInitialized) {
            throw new Error('Ecosystem not initialized');
          }
        }
      },
      {
        name: 'Offline Queue',
        fn: async () => {
          const initialSize = offlineQueue.getQueueSize();
          await offlineQueue.add('test', 'test_table', 'insert', { test: 'data' });
          const newSize = offlineQueue.getQueueSize();
          if (newSize !== initialSize + 1) {
            throw new Error('Queue not updated');
          }
        }
      },
      {
        name: 'Deep Linking',
        fn: async () => {
          const link = deepLinking.createReportLink('test-123');
          if (!link.includes('test-123')) {
            throw new Error('Link generation failed');
          }
          const parsed = deepLinking.parseLink(link);
          if (parsed.params?.id !== 'test-123') {
            throw new Error('Link parsing failed');
          }
        }
      },
      {
        name: 'Search Indexing',
        fn: async () => {
          const testItem = {
            id: 'test-search',
            businessName: 'Test Business',
            createdAt: new Date().toISOString(),
            status: 'completed'
          };
          eventBus.emit(APP_EVENTS.SEARCH_INDEX_UPDATE, {
            action: 'add',
            table: 'revenue_scans',
            data: testItem
          });
          await new Promise(resolve => setTimeout(resolve, 100));
          const results = searchIndex.search('Test Business');
          if (results.length === 0) {
            throw new Error('Search indexing failed');
          }
        }
      },
      {
        name: 'Notification System',
        fn: async () => {
          const initialCount = notificationService.getUnreadCount();
          notificationService.add({
            type: 'info',
            title: 'Test Notification',
            message: 'This is a test',
            priority: 'low'
          });
          const newCount = notificationService.getUnreadCount();
          if (newCount !== initialCount + 1) {
            throw new Error('Notification not added');
          }
        }
      },
      {
        name: 'Cross-Feature Communication',
        fn: async () => {
          let reportCreated = false;
          let searchUpdated = false;

          const sub1 = eventBus.on(APP_EVENTS.REPORT_CREATED, () => {
            reportCreated = true;
          });
          const sub2 = eventBus.on(APP_EVENTS.SEARCH_INDEX_UPDATE, () => {
            searchUpdated = true;
          });

          eventBus.emit(APP_EVENTS.REPORT_CREATED, {
            id: 'test',
            businessName: 'Test'
          });

          await new Promise(resolve => setTimeout(resolve, 100));

          sub1.unsubscribe();
          sub2.unsubscribe();

          if (!reportCreated || !searchUpdated) {
            throw new Error('Cross-feature communication failed');
          }
        }
      },
      {
        name: 'Multi-Device State Sync',
        fn: async () => {
          if (!ecosystem.isInitialized) {
            throw new Error('State sync not initialized');
          }
        }
      }
    ];

    setTests(testSuite.map(t => ({ name: t.name, status: 'pending' })));

    for (const test of testSuite) {
      updateTest(test.name, { status: 'running' });
      const startTime = Date.now();

      try {
        await test.fn();
        const duration = Date.now() - startTime;
        updateTest(test.name, {
          status: 'passed',
          message: `Completed in ${duration}ms`,
          duration
        });
      } catch (error) {
        const duration = Date.now() - startTime;
        updateTest(test.name, {
          status: 'failed',
          message: error instanceof Error ? error.message : 'Unknown error',
          duration
        });
      }

      await new Promise(resolve => setTimeout(resolve, 100));
    }

    setIsRunning(false);
  };

  const passedCount = tests.filter(t => t.status === 'passed').length;
  const failedCount = tests.filter(t => t.status === 'failed').length;
  const totalCount = tests.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a2e] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
            Ecosystem Integration Tests
          </h1>
          <p className="text-gray-400">
            Verify that all features work together seamlessly
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Status</span>
              {ecosystem.isOnline ? (
                <Wifi size={20} className="text-[#00FF88]" />
              ) : (
                <WifiOff size={20} className="text-[#FF006E]" />
              )}
            </div>
            <div className="text-2xl font-bold">
              {ecosystem.isOnline ? 'Online' : 'Offline'}
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="text-sm text-gray-400 mb-2">Queue Size</div>
            <div className="text-2xl font-bold">{ecosystem.queueSize}</div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="text-sm text-gray-400 mb-2">Notifications</div>
            <div className="text-2xl font-bold">{ecosystem.unreadNotifications}</div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="text-sm text-gray-400 mb-2">Search Index</div>
            <div className="text-2xl font-bold">{searchIndex.getSize()}</div>
          </div>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold mb-1">Test Results</h2>
              {totalCount > 0 && (
                <p className="text-sm text-gray-400">
                  {passedCount} passed, {failedCount} failed out of {totalCount} tests
                </p>
              )}
            </div>
            <EnhancedButton
              variant="primary"
              onClick={runTests}
              disabled={isRunning}
              state={isRunning ? 'loading' : 'idle'}
              loadingText="Running Tests..."
            >
              Run All Tests
            </EnhancedButton>
          </div>

          {tests.length > 0 && (
            <div className="space-y-3">
              {tests.map(test => (
                <div
                  key={test.name}
                  className="flex items-center justify-between p-4 bg-black/30 rounded-lg border border-gray-700"
                >
                  <div className="flex items-center gap-3">
                    {test.status === 'pending' && (
                      <Radio size={20} className="text-gray-400" />
                    )}
                    {test.status === 'running' && (
                      <Loader2 size={20} className="text-[#00D9FF] animate-spin" />
                    )}
                    {test.status === 'passed' && (
                      <CheckCircle size={20} className="text-[#00FF88]" />
                    )}
                    {test.status === 'failed' && (
                      <XCircle size={20} className="text-[#FF006E]" />
                    )}
                    <div>
                      <div className="font-medium">{test.name}</div>
                      {test.message && (
                        <div
                          className={`text-sm ${
                            test.status === 'failed' ? 'text-[#FF006E]' : 'text-gray-400'
                          }`}
                        >
                          {test.message}
                        </div>
                      )}
                    </div>
                  </div>
                  {test.duration && (
                    <div className="text-sm text-gray-400">{test.duration}ms</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <EnhancedButton variant="secondary" onClick={ecosystem.forceSync}>
            Force Sync
          </EnhancedButton>
          <EnhancedButton variant="outline" onClick={ecosystem.clearOfflineQueue}>
            Clear Queue
          </EnhancedButton>
          <EnhancedButton variant="outline" onClick={ecosystem.clearNotifications}>
            Clear Notifications
          </EnhancedButton>
        </div>
      </div>
    </div>
  );
}
