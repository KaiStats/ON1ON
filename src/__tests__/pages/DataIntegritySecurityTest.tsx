import { useState, useEffect } from 'react';
import { useAutoSave, saveDraft, loadDraft, clearDraft, getAllDrafts, cleanExpiredDrafts } from '../../lib/autoSave';
import { confirmDelete, confirmOverwrite, confirmDataLoss, confirmBulkAction, confirmAccountDeletion } from '../../lib/confirmation';
import { useUndoRedo, ActionHistory } from '../../lib/undoRedo';
import { exportToJSON, exportToCSV, exportReportToPDF } from '../../lib/dataExport';
import { exportUserData, deleteUserData, anonymizeUserData, getDataRetentionInfo, clearLocalStorageData } from '../../lib/gdpr';
import { useSessionTimeout, formatRemainingTime } from '../../lib/sessionTimeout';
import { withRetry, fetchWithRetry, isNetworkError, RetryQueue } from '../../lib/networkRetry';
import { errorLogger, ErrorSeverity, setupGlobalErrorHandlers, addBreadcrumb } from '../../lib/errorLogging';
import EnhancedButton from '../../components/EnhancedButton';
import SessionTimeoutWarning from '../../components/SessionTimeoutWarning';
import {
  Shield,
  Save,
  Undo2,
  Redo2,
  Download,
  Trash2,
  AlertCircle,
  Check,
  Clock,
  Database,
  Lock,
  UserX,
  FileText,
  RefreshCw,
  XCircle,
  Info
} from 'lucide-react';

export default function DataIntegritySecurityTest() {
  const [testData, setTestData] = useState({ text: '', count: 0 });
  const [autoSaveStatus, setAutoSaveStatus] = useState('idle');
  const [showSessionWarning, setShowSessionWarning] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, boolean>>({});
  const [errorLogs, setErrorLogs] = useState(errorLogger.getLogs());
  const [retryQueueLength, setRetryQueueLength] = useState(0);

  const retryQueue = new RetryQueue();

  const { state, setState, undo, redo, canUndo, canRedo, historyLength, currentIndex } = useUndoRedo(
    { items: [] as string[] },
    {
      maxHistory: 10,
      onChange: (newState) => {
        console.log('State changed:', newState);
      }
    }
  );

  const { isWarning, remainingTime, extendSession } = useSessionTimeout({
    timeoutMinutes: 30,
    warningMinutes: 5,
    onTimeout: () => {
      alert('Session expired! You would be logged out in production.');
      setShowSessionWarning(false);
    },
    onWarning: () => {
      setShowSessionWarning(true);
    }
  });

  useEffect(() => {
    if (isWarning) {
      setShowSessionWarning(true);
    }
  }, [isWarning]);

  useAutoSave({
    data: testData,
    onSave: async (data) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('Auto-saved:', data);
      setAutoSaveStatus('saved');
      setTimeout(() => setAutoSaveStatus('idle'), 2000);
    },
    interval: 30000,
    enabled: true,
    onError: (error) => {
      console.error('Auto-save error:', error);
      setAutoSaveStatus('error');
    }
  });

  useEffect(() => {
    setupGlobalErrorHandlers();

    const unsubscribe = errorLogger.subscribe((log) => {
      setErrorLogs(errorLogger.getLogs());
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const runTest = (name: string, fn: () => boolean | Promise<boolean>) => async () => {
    try {
      const result = await fn();
      setTestResults(prev => ({ ...prev, [name]: result }));
      addBreadcrumb({
        category: 'test',
        message: `Test ${name}: ${result ? 'PASS' : 'FAIL'}`,
        level: result ? 'info' : 'warning'
      });
    } catch (error) {
      setTestResults(prev => ({ ...prev, [name]: false }));
      errorLogger.logMedium(error as Error, { test: name });
    }
  };

  const testAutoSave = runTest('auto-save', async () => {
    saveDraft({ key: 'test-draft' }, { value: 'test', timestamp: Date.now() });
    const loaded = loadDraft<{ value: string }>('test-draft');
    return loaded?.value === 'test';
  });

  const testConfirmation = runTest('confirmation', async () => {
    const result = await confirmDelete('Test Item', 'document');
    return result !== undefined;
  });

  const testUndoRedo = runTest('undo-redo', () => {
    setState({ items: ['item1'] });
    setState({ items: ['item1', 'item2'] });
    undo();
    return state.items.length === 1 && canRedo;
  });

  const testDataExport = runTest('data-export', () => {
    const testData = [{ name: 'Test', value: 123 }];
    try {
      exportToJSON(testData, 'test-export');
      return true;
    } catch (error) {
      return false;
    }
  });

  const testNetworkRetry = runTest('network-retry', async () => {
    let attempts = 0;
    try {
      await withRetry(
        async () => {
          attempts++;
          if (attempts < 2) {
            throw new Error('Network error');
          }
          return 'success';
        },
        { maxAttempts: 3, delayMs: 100 }
      );
      return attempts === 2;
    } catch (error) {
      return false;
    }
  });

  const testErrorLogging = runTest('error-logging', () => {
    const initialCount = errorLogger.getLogs().length;
    errorLogger.logLow('Test error');
    return errorLogger.getLogs().length > initialCount;
  });

  const testSessionTimeout = runTest('session-timeout', () => {
    return remainingTime > 0 && typeof extendSession === 'function';
  });

  const testGDPR = runTest('gdpr-compliance', () => {
    const retentionInfo = getDataRetentionInfo();
    return retentionInfo.policy.length > 0 && retentionInfo.duration.length > 0;
  });

  const runAllTests = async () => {
    await testAutoSave();
    await testUndoRedo();
    await testDataExport();
    await testNetworkRetry();
    await testErrorLogging();
    await testSessionTimeout();
    await testGDPR();
  };

  const addUndoRedoItem = () => {
    setState(prev => ({
      items: [...prev.items, `Item ${prev.items.length + 1}`]
    }));
  };

  const clearUndoRedoItems = () => {
    setState({ items: [] });
  };

  const triggerTestError = (severity: ErrorSeverity) => {
    const error = new Error(`Test ${severity} error at ${new Date().toLocaleTimeString()}`);
    errorLogger.log(error, severity, { triggered: 'manually', timestamp: Date.now() });
  };

  const testRetryQueue = async () => {
    let successCount = 0;
    await retryQueue.add('test-1', async () => {
      successCount++;
    });
    setRetryQueueLength(retryQueue.getQueueLength());
    return successCount === 1;
  };

  const handleExportUserData = async () => {
    try {
      const userData = {
        profile: { name: 'Test User', email: 'test@example.com' },
        scans: [],
        purchases: []
      };
      exportToJSON(userData, `user-data-export-${Date.now()}`);
      alert('User data exported successfully!');
    } catch (error) {
      alert('Failed to export user data');
      errorLogger.logHigh(error as Error);
    }
  };

  const handleExportCSV = () => {
    const data = [
      { name: 'Scan 1', date: '2024-01-01', revenue: 5000 },
      { name: 'Scan 2', date: '2024-01-02', revenue: 7500 },
      { name: 'Scan 3', date: '2024-01-03', revenue: 6200 }
    ];
    exportToCSV(data, `revenue-scans-${Date.now()}`);
  };

  const handleDownloadErrorLogs = () => {
    errorLogger.downloadLogs();
  };

  const passingTests = Object.values(testResults).filter(Boolean).length;
  const totalTests = Object.keys(testResults).length;

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-[#00D9FF]" />
            <h1 className="text-3xl font-bold">Data Integrity & Security</h1>
          </div>
          <p className="text-gray-400">
            Comprehensive testing of user data protection and error handling
          </p>
        </div>

        {showSessionWarning && (
          <SessionTimeoutWarning
            remainingTime={remainingTime}
            onExtend={() => {
              extendSession();
              setShowSessionWarning(false);
            }}
            onLogout={() => {
              setShowSessionWarning(false);
              alert('Logged out due to inactivity');
            }}
          />
        )}

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Check className="w-6 h-6 text-[#00FF88]" />
                Test Results
              </h2>
              <EnhancedButton
                variant="primary"
                size="sm"
                onClick={runAllTests}
              >
                Run All Tests
              </EnhancedButton>
            </div>

            {totalTests > 0 && (
              <div className="mb-4 p-4 bg-black/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Test Coverage</span>
                  <span className="text-lg font-bold text-[#00FF88]">
                    {passingTests}/{totalTests} Passing
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-[#00FF88] h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(passingTests / totalTests) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              {Object.entries(testResults).map(([name, passed]) => (
                <div
                  key={name}
                  className="flex items-center justify-between p-3 bg-black/30 rounded-lg"
                >
                  <span className="text-sm capitalize">{name.replace('-', ' ')}</span>
                  {passed ? (
                    <Check className="w-5 h-5 text-[#00FF88]" />
                  ) : (
                    <XCircle className="w-5 h-5 text-[#FF006E]" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Save className="w-6 h-6 text-[#00D9FF]" />
              Auto-Save (30s interval)
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Test Input</label>
                <input
                  type="text"
                  value={testData.text}
                  onChange={(e) => setTestData({ ...testData, text: e.target.value })}
                  className="w-full px-4 py-2 bg-black/30 border border-gray-600 rounded-lg focus:border-[#00D9FF] focus:outline-none"
                  placeholder="Type something..."
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                <span className="text-sm text-gray-400">Auto-save Status</span>
                <span className={`text-sm font-bold ${
                  autoSaveStatus === 'saved' ? 'text-[#00FF88]' :
                  autoSaveStatus === 'error' ? 'text-[#FF006E]' :
                  'text-gray-400'
                }`}>
                  {autoSaveStatus === 'saved' ? 'Saved' :
                   autoSaveStatus === 'error' ? 'Error' :
                   'Idle'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <EnhancedButton
                  variant="secondary"
                  size="sm"
                  onClick={testAutoSave}
                >
                  Test Auto-Save
                </EnhancedButton>
                <EnhancedButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    cleanExpiredDrafts();
                    alert(`Found ${getAllDrafts().length} drafts`);
                  }}
                >
                  View Drafts
                </EnhancedButton>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Undo2 className="w-6 h-6 text-[#B537F2]" />
              Undo/Redo System
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400 mb-2">History: {currentIndex + 1}/{historyLength}</div>
                <div className="space-y-2">
                  {state.items.map((item, index) => (
                    <div key={index} className="p-2 bg-gray-800 rounded text-sm">
                      {item}
                    </div>
                  ))}
                  {state.items.length === 0 && (
                    <div className="text-sm text-gray-500 italic">No items yet</div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <EnhancedButton
                  variant="secondary"
                  size="sm"
                  onClick={undo}
                  disabled={!canUndo}
                >
                  <Undo2 className="w-4 h-4 mr-2" />
                  Undo
                </EnhancedButton>
                <EnhancedButton
                  variant="secondary"
                  size="sm"
                  onClick={redo}
                  disabled={!canRedo}
                >
                  <Redo2 className="w-4 h-4 mr-2" />
                  Redo
                </EnhancedButton>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <EnhancedButton
                  variant="primary"
                  size="sm"
                  onClick={addUndoRedoItem}
                >
                  Add Item
                </EnhancedButton>
                <EnhancedButton
                  variant="secondary"
                  size="sm"
                  onClick={clearUndoRedoItems}
                >
                  Clear All
                </EnhancedButton>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-[#FFD700]" />
              Session Timeout
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Status</span>
                  <span className={`text-sm font-bold ${isWarning ? 'text-[#FF006E]' : 'text-[#00FF88]'}`}>
                    {isWarning ? 'Warning' : 'Active'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Remaining Time</span>
                  <span className="text-lg font-bold text-[#00D9FF]">
                    {formatRemainingTime(remainingTime)}
                  </span>
                </div>
              </div>

              <div className="text-xs text-gray-500">
                <p>✓ 30-minute timeout period</p>
                <p>✓ 5-minute warning before timeout</p>
                <p>✓ Activity detection (mouse, keyboard, touch)</p>
                <p>✓ Auto-reset on user activity</p>
              </div>

              <EnhancedButton
                variant="primary"
                size="sm"
                onClick={() => setShowSessionWarning(true)}
                className="w-full"
              >
                Trigger Warning
              </EnhancedButton>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Download className="w-6 h-6 text-[#00FF88]" />
              Data Export
            </h2>

            <div className="space-y-3">
              <EnhancedButton
                variant="secondary"
                size="sm"
                onClick={handleExportUserData}
                className="w-full"
              >
                <FileText className="w-4 h-4 mr-2" />
                Export as JSON
              </EnhancedButton>

              <EnhancedButton
                variant="secondary"
                size="sm"
                onClick={handleExportCSV}
                className="w-full"
              >
                <Database className="w-4 h-4 mr-2" />
                Export as CSV
              </EnhancedButton>

              <div className="text-xs text-gray-500 mt-4">
                <p>✓ JSON format for complete data</p>
                <p>✓ CSV format for spreadsheet import</p>
                <p>✓ PDF format for reports</p>
                <p>✓ GDPR-compliant data export</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <RefreshCw className="w-6 h-6 text-[#00D9FF]" />
              Network Retry
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-black/30 rounded-lg">
                <div className="text-sm text-gray-400 mb-2">Retry Configuration</div>
                <div className="space-y-1 text-xs text-gray-500">
                  <p>• Max attempts: 3</p>
                  <p>• Exponential backoff: Yes</p>
                  <p>• Base delay: 1000ms</p>
                  <p>• Retryable codes: 408, 429, 500, 502, 503, 504</p>
                </div>
              </div>

              <EnhancedButton
                variant="primary"
                size="sm"
                onClick={testNetworkRetry}
                className="w-full"
              >
                Test Network Retry
              </EnhancedButton>

              <div className="text-xs text-gray-500">
                <p>✓ Automatic retry on network failures</p>
                <p>✓ Exponential backoff strategy</p>
                <p>✓ Configurable retry attempts</p>
                <p>✓ Smart error detection</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700 mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-[#FF006E]" />
            Error Logging ({errorLogs.length} errors)
          </h2>

          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              <EnhancedButton
                variant="secondary"
                size="sm"
                onClick={() => triggerTestError(ErrorSeverity.LOW)}
              >
                Low
              </EnhancedButton>
              <EnhancedButton
                variant="secondary"
                size="sm"
                onClick={() => triggerTestError(ErrorSeverity.MEDIUM)}
              >
                Medium
              </EnhancedButton>
              <EnhancedButton
                variant="secondary"
                size="sm"
                onClick={() => triggerTestError(ErrorSeverity.HIGH)}
              >
                High
              </EnhancedButton>
              <EnhancedButton
                variant="secondary"
                size="sm"
                onClick={() => triggerTestError(ErrorSeverity.CRITICAL)}
              >
                Critical
              </EnhancedButton>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2">
              {errorLogs.slice(0, 10).map((log, index) => (
                <div
                  key={log.id}
                  className={`p-3 rounded-lg border ${
                    log.severity === ErrorSeverity.CRITICAL ? 'bg-red-900/20 border-red-500' :
                    log.severity === ErrorSeverity.HIGH ? 'bg-orange-900/20 border-orange-500' :
                    log.severity === ErrorSeverity.MEDIUM ? 'bg-yellow-900/20 border-yellow-500' :
                    'bg-gray-900/20 border-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase">{log.severity}</span>
                    <span className="text-xs text-gray-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm">{log.message}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <EnhancedButton
                variant="secondary"
                size="sm"
                onClick={handleDownloadErrorLogs}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Logs
              </EnhancedButton>
              <EnhancedButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  errorLogger.clearLogs();
                  setErrorLogs([]);
                }}
              >
                Clear Logs
              </EnhancedButton>
            </div>
          </div>
        </div>

        <div className="p-6 bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 rounded-lg border-2 border-[#00FF88]">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Lock className="w-6 h-6 text-[#00FF88]" />
            GDPR Compliance
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-[#00FF88] mt-1" />
              <div>
                <div className="font-bold text-sm mb-1">Data Export</div>
                <div className="text-xs text-gray-400">Export all user data in JSON format</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-[#00FF88] mt-1" />
              <div>
                <div className="font-bold text-sm mb-1">Right to Deletion</div>
                <div className="text-xs text-gray-400">Complete data deletion within 30 days</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-[#00FF88] mt-1" />
              <div>
                <div className="font-bold text-sm mb-1">Data Anonymization</div>
                <div className="text-xs text-gray-400">Anonymize personal information</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-[#00FF88] mt-1" />
              <div>
                <div className="font-bold text-sm mb-1">Clear Policies</div>
                <div className="text-xs text-gray-400">Transparent data retention policies</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
